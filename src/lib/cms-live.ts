// CMS-live reader for the four editorial collections (updates, courses,
// briefings, research-articles). Used by the on-demand (prerender=false) pages
// so publishing in Strapi is live on refresh — no full-site rebuild.
//
// Shape compatibility is the point: every reader returns the SAME shape the
// page already consumed from `getCollection` (`{ id, data, body }` where
// `id` is the locale-prefixed slug and `data` matches the zod schema in
// content.config.ts). Page templates therefore change one line (the loader)
// plus `prerender = false`, not their rendering.
//
// Failure posture: a CMS outage must not blank the site. Each reader returns
// null on transport/HTTP failure and the page falls back to its build-time
// snapshot (getCollection) — the same fallback the /updates client refresh uses.
import { marked } from 'marked';
import { normalizePublicNames } from '../../scripts/public-names.mjs';

const BASE = (import.meta.env.STRAPI_URL ?? process.env.STRAPI_URL ?? '').replace(/\/+$/, '');

// Public pages must use the current names even when a CMS entry still carries
// a retired spelling; normalize every string in a row before it reaches the
// renderer or the machine-readable feeds.
const normalizeValue = (v: unknown): unknown => {
  if (typeof v === 'string') return normalizePublicNames(v);
  if (Array.isArray(v)) return v.map(normalizeValue);
  if (v && typeof v === 'object') {
    return Object.fromEntries(Object.entries(v as Record<string, unknown>).map(([k, val]) => [k, normalizeValue(val)]));
  }
  return v;
};

// Strapi v5 can return `{ id, documentId, attributes: {...} }` or a flat row
// depending on the endpoint/serializer. Normalize once here so every reader
// maps the same fields (and the browser /content path can accept both too).
const fieldsOf = (row: Record<string, unknown>): Record<string, unknown> => {
  const attrs = row?.attributes;
  return attrs && typeof attrs === 'object' ? (attrs as Record<string, unknown>) : row;
};

/** Strapi REST path → rows, or null when the CMS is unreachable/not configured. */
async function api(path: string): Promise<Array<Record<string, unknown>> | null> {
  if (!BASE) return null;
  try {
    const res = await fetch(`${BASE}/api/${path}`, {
      headers: { accept: 'application/json' },
      signal: AbortSignal.timeout(4000),
    });
    if (!res.ok) return null;
    const j = (await res.json()) as { data?: Array<Record<string, unknown>> };
    return Array.isArray(j?.data)
      ? (j.data.map(fieldsOf).map(normalizeValue) as Array<Record<string, unknown>>)
      : null;
  } catch {
    return null;
  }
}

const md = (s: unknown) => marked.parse(String(s ?? ''), { async: false }) as string;

export interface CmsEntry {
  id: string;
  data: Record<string, any>;
  body: string;
}

// ── updates — field-paired (one record, both languages), no locale split ──
export async function liveUpdates(): Promise<CmsEntry[] | null> {
  const rows = await api('updates?sort[0]=date:desc&pagination[pageSize]=100');
  if (!rows) return null;
  return rows.map((r) => ({
    id: String(r.slug),
    data: {
      date: r.date, line: r.line, kind: r.kind,
      title_zh: r.title_zh, title_en: r.title_en,
      summary_zh: r.summary_zh, summary_en: r.summary_en,
      version: r.version ?? '', url: r.url ?? '',
    },
    body: '',
  }));
}

// ── locale-paired feeds: briefings / research-articles / courses ──
// Strapi i18n returns ONLY the default locale unless asked; so fetch each
// locale explicitly and merge. `id` is locale-prefixed so slugOf() and the
// twins gate keep working on the merged set.
async function paired(apiPath: string, map: (r: Record<string, unknown>) => Record<string, any>): Promise<CmsEntry[] | null> {
  const [en, zh] = await Promise.all([
    api(`${apiPath}?locale=en&pagination[pageSize]=200`),
    api(`${apiPath}?locale=zh&pagination[pageSize]=200`),
  ]);
  if (!en && !zh) return null;
  return [...(en ?? []), ...(zh ?? [])].map((r) => {
    const loc = String(r.locale ?? 'en');
    return { id: `${loc}/${r.slug}`, data: map(r), body: md(r.body) };
  });
}

export const liveBriefings = () =>
  paired('briefings', (r) => ({
    date: r.date, title: r.title, summary: r.summary,
    tags: r.tags ?? [], sources: r.sources ?? [], claims: r.claims ?? [],
  }));

export const liveArticles = () =>
  paired('research-articles', (r) => ({
    date: r.date, title: r.title, summary: r.summary, kind: r.kind,
    tags: r.tags ?? [], sources: r.sources ?? [], claims: r.claims ?? [],
  }));

export const liveCourses = () =>
  paired('courses', (r) => ({
    title: r.title, summary: r.summary, order: r.order ?? 10,
    level: r.level ?? undefined, track: r.track ?? '',
    updated: r.updated ?? undefined, source_material: r.source_material,
    pack_url: r.pack_url ?? '', claims: r.claims ?? [],
  }));

// Flat list for one collection, gated: live only when it survives the caller's
// bilingual-twins check, else the committed snapshot. Index pages split and
// re-check themselves; a half-published live set would 500 them, so they pass
// their own twins predicate in and we only hand back live when it holds.
export async function liveGatedList(
  collection: 'briefings' | 'academy' | 'research',
  getCollection: (c: any) => Promise<unknown[]>,
  twinsOk: (rows: unknown[]) => boolean,
): Promise<unknown[]> {
  const live = await (collection === 'briefings'
    ? liveBriefings()
    : collection === 'academy'
      ? liveCourses()
      : liveArticles());
  if (live && live.length && twinsOk(live)) return live;
  return getCollection(collection);
}
