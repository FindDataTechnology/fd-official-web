import type { APIRoute } from 'astro';
import { getCollection } from 'astro:content';
import { slugOf } from '../lib/xingyan';
import domainsData from '../data/domains.json';
import solutionCatalog from '../data/solution-catalog.json';

// sitemap.xml — built from the same collections the pages render from, so a new
// entry appears here in the same build it appears on the site. The Xingyan three
// zones are covered in both languages (the spec requires every zone's pages in
// both locales); the remaining static routes are listed once per locale.
const SITE = 'https://www.finddatatech.cloud';

const STATIC = [
  '',
  'products',
  'domains',
  'research',
  'updates',
  'demo',
  'data',
  'indicators',
  'showcase',
  'repos',
  'docs',
  'roadmap',
  'releases',
  'crm',
];

// Pages that exist in one language only. /solution/ is Chinese-only;
// there is no /zh/solution/.
const SINGLE_LOCALE = ['solution'];

const ZONES: Record<string, string> = {
  briefings: 'briefings',
  academy: 'academy',
  research: 'articles',
};

export const GET: APIRoute = async () => {
  const urls: { loc: string; lastmod?: string }[] = [];

  for (const p of STATIC) {
    urls.push({ loc: `${SITE}/${p}`.replace(/\/$/, '/') });
    if (p) urls.push({ loc: `${SITE}/zh/${p}` });
    else urls.push({ loc: `${SITE}/zh/` });
  }
  for (const p of SINGLE_LOCALE) {
    urls.push({ loc: `${SITE}/${p}/` });
  }
  // Domain dossiers exist in both locales (src/pages/domains/[id].astro + zh).
  // Internal domains carry noindex in their page head; keeping them out of the
  // sitemap too avoids a contradictory "indexable" signal.
  for (const d of domainsData.domains) {
    if (d.visibility === 'internal') continue;
    urls.push({ loc: `${SITE}/domains/${d.id}/` });
    urls.push({ loc: `${SITE}/zh/domains/${d.id}/` });
  }

  // Per-solution landing pages (zh-only template from solution-catalog/1).
  // Internal solutions render noindex and stay out of the sitemap.
  for (const sol of (solutionCatalog as any).solutions ?? []) {
    if (sol.status === 'internal') continue;
    urls.push({ loc: `${SITE}/zh/lp/${sol.id}/` });
  }

  const collections = ['briefings', 'academy', 'research'] as const;
  for (const collection of collections) {
    const entries = await getCollection(collection);
    for (const entry of entries) {
      const [locale, ...rest] = entry.id.split('/');
      const slug = rest.join('/').replace(/\.md$/, '') || slugOf(entry);
      const zone = ZONES[collection];
      const prefix = locale === 'zh' ? '/zh' : '';
      const lastmod = (entry.data as Record<string, unknown>).updated ?? (entry.data as Record<string, unknown>).date;
      urls.push({
        loc: `${SITE}${prefix}/research/${zone}/${slug}`,
        lastmod: typeof lastmod === 'string' ? lastmod : undefined,
      });
    }
  }

  const body =
    '<?xml version="1.0" encoding="UTF-8"?>\n' +
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
    urls
      .map(
        ({ loc, lastmod }) =>
          `  <url><loc>${loc}</loc>${lastmod ? `<lastmod>${lastmod}</lastmod>` : ''}</url>`,
      )
      .join('\n') +
    '\n</urlset>\n';

  return new Response(body, { headers: { 'Content-Type': 'application/xml' } });
};
