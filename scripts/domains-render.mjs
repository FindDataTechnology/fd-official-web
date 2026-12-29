// Pure domain-payload shaping for the official site. The Astro components call
// these; scripts/test-domains-render.mjs runs under `node --test`, and the
// workspace parity gate imports this module to prove the rendered id set equals
// the payload's visible set.
export const FRESH_HOURS = 24;
const OTHER_LINE = { id: "__other", label: "Other", label_en: "Other", note: "", note_en: "" };

/** Group by product line in payload order. A domain whose line is undeclared is
 *  kept in an `__other` group instead of being silently dropped. */
export function groupDomains(payload) {
  const groups = payload.lines.map((line) => ({ line, items: [] }));
  const orphans = [];
  for (const d of payload.domains) {
    const g = groups.find((x) => x.line.id === d.line);
    if (g) g.items.push(d);
    else orphans.push(d);
  }
  if (orphans.length) groups.push({ line: OTHER_LINE, items: orphans });
  return groups.filter((g) => g.items.length > 0);
}

export function domainById(payload, id) {
  return payload.domains.find((d) => d.id === id) ?? null;
}

/** Group solutions by the user-facing business families in solution-families.json.
 *  Keeps any unmatched domains in a fallback group instead of dropping them. */
export function groupBySolutionFamily(payload, families) {
  const groups = (families.groups ?? []).map((group) => ({
    id: group.id,
    name: group.name,
    items: [],
  }));
  const byId = new Map(payload.domains.map((d) => [d.id, d]));
  const seen = new Set();
  for (const group of families.groups ?? []) {
    const g = groups.find((x) => x.id === group.id);
    for (const id of group.domainIds ?? []) {
      const d = byId.get(id);
      if (d && !seen.has(id)) {
        seen.add(id);
        g.items.push(d);
      }
    }
  }
  const orphans = payload.domains.filter((d) => !seen.has(d.id));
  if (orphans.length) {
    groups.push({ id: "__other", name: families.fallback ?? { zh: "其他领域方案", en: "Other solutions" }, items: orphans });
  }
  return groups.filter((g) => g.items.length > 0);
}

/** Freshness at render time: a page opened a day later must not stay green. */
export function evidenceState(e, nowMs = Date.now()) {
  if (!e || !e.present || !e.checked_at) return "none";
  const t = Date.parse(e.checked_at);
  if (Number.isNaN(t)) return "none";
  return nowMs - t <= FRESH_HOURS * 3600_000 ? "fresh" : "stale";
}

export function backingKind(b) {
  if (!b) return "none";
  if (b.kind === "pack" && b.packs && b.packs.length > 0) return "pack";
  if (b.kind === "recipe" && b.recipe) return "recipe";
  return "none";
}

/** Coverage stats computed at render time from the payload.
 *  Returns an object with `total` (denominator = payload.domains.length) and
 *  six metrics each as `{covered, total}`. Pure function — no side effects. */
export function coverageStats(payload, nowMs = Date.now()) {
  const domains = payload.domains ?? [];
  const total = domains.length;
  const stats = {
    total,
    dossier: { covered: 0, total },
    realRun: { covered: 0, total },
    demo: { covered: 0, total },
    evidencePresent: { covered: 0, total },
    evidenceFresh: { covered: 0, total },
    backing: { covered: 0, total },
  };
  for (const d of domains) {
    if (d.dossier) stats.dossier.covered++;
    const ex = d.dossier?.example_exchange;
    if (ex && ex.source && ex.as_of) stats.realRun.covered++;
    if (d.demo && (d.demo.agent || (d.demo.screens && d.demo.screens.length))) stats.demo.covered++;
    if (d.evidence?.present) stats.evidencePresent.covered++;
    if (evidenceState(d.evidence, nowMs) === "fresh") stats.evidenceFresh.covered++;
    if (backingKind(d.backing) !== "none") stats.backing.covered++;
  }
  return stats;
}
