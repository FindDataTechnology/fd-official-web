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
