/**
 * Official site evidence-filter mirror of domainsRender.ts::cardEvidenceState.
 * Imported by DomainGrid.astro frontmatter and check_domain_render_parity.mjs.
 * Same semantics: status.kind=internal ∨ visibility=internal → internal;
 * available ∧ stale → stale; fresh → access-based.
 */
export const FRESH_HOURS = 24;

export function evidenceState(checked_at: string | null | undefined, nowMs = Date.now()): "fresh" | "stale" | "none" {
  if (!checked_at) return "none";
  const t = Date.parse(checked_at);
  if (Number.isNaN(t)) return "none";
  return nowMs - t <= FRESH_HOURS * 3600_000 ? "fresh" : "stale";
}

export type CardClassification = "available" | "stale" | "login" | "tool" | "internal" | "web" | "none" | "unknown";

export function cardEvidenceState(d: {
  status?: { kind?: string; last_verified?: string | null; time_to_try_sec?: number | null } | null;
  access?: string;
  visibility?: string;
  evidence?: { present?: boolean; checked_at?: string | null; fresh?: boolean } | null;
}, nowMs = Date.now()): CardClassification {
  const status = d.status ?? { kind: "internal" };
  const vis = d.visibility ?? "";
  if (status.kind === "internal" || vis === "internal") return "internal";
  const ev = evidenceState(d.evidence?.checked_at, nowMs);
  if (status.kind !== "available") {
    if (status.kind === "stale") return "stale";
    return _accessFallback(d.access);
  }
  if (ev === "stale") return "stale";
  if (ev === "none") return _accessFallback(d.access);
  return _accessFallback(d.access);
}

function _accessFallback(access?: string): Exclude<CardClassification, "stale"> {
  if (access === "public") return "available";
  if (access === "tool") return "tool";
  if (access === "internal") return "internal";
  if (access === "web") return "web";
  if (access === "none") return "none";
  if (access === "login" || access === "auth") return "login";
  return "unknown";
}

/** Mirror of domainsRender.ts::backingKind — pack/recipe with real bindings counts. */
export function backingKind(b: { kind?: string; packs?: string[]; recipe?: unknown } | null | undefined): "pack" | "recipe" | "none" {
  if (!b) return "none";
  if (b.kind === "pack" && (b.packs?.length ?? 0) > 0) return "pack";
  if (b.kind === "recipe" && b.recipe) return "recipe";
  return "none";
}

export type CoverageCount = { covered: number; total: number };
export type CoverageStats = {
  total: number;
  dossier: CoverageCount;
  realRun: CoverageCount;
  demo: CoverageCount;
  evidencePresent: CoverageCount;
  evidenceFresh: CoverageCount;
  backing: CoverageCount;
};

/** Mirror of domainsRender.ts::coverageStats. evidenceFresh recomputes at the
 *  caller's clock; realRun needs example_exchange with source + as_of. */
export function coverageStats(
  domains: Array<{
    dossier?: { example_exchange?: { source?: string; as_of?: string } } | null;
    demo?: unknown;
    evidence?: { present?: boolean; checked_at?: string | null } | null;
    backing?: { kind?: string; packs?: string[]; recipe?: unknown } | null;
  }>,
  nowMs = Date.now(),
): CoverageStats {
  const total = domains.length;
  let dossier = 0, realRun = 0, demo = 0, evidencePresent = 0, evidenceFresh = 0, backing = 0;
  for (const d of domains) {
    if (d.dossier) dossier++;
    const ex = d.dossier?.example_exchange;
    if (ex && ex.source && ex.as_of) realRun++;
    if (d.demo) demo++;
    if (d.evidence?.present) evidencePresent++;
    if (evidenceState(d.evidence?.checked_at, nowMs) === "fresh") evidenceFresh++;
    const k = backingKind(d.backing);
    if (k === "pack" || k === "recipe") backing++;
  }
  const c = (n: number): CoverageCount => ({ covered: n, total });
  return { total, dossier: c(dossier), realRun: c(realRun), demo: c(demo), evidencePresent: c(evidencePresent), evidenceFresh: c(evidenceFresh), backing: c(backing) };
}