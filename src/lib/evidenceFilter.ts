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

export type CardClassification = "available" | "stale" | "login" | "tool" | "internal" | "web" | "none";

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

function _accessFallback(access?: string): "available" | "login" | "tool" | "internal" | "web" | "none" {
  if (access === "public") return "available";
  if (access === "tool") return "tool";
  if (access === "internal") return "internal";
  if (access === "web") return "web";
  if (access === "none") return "none";
  if (access === "login" || access === "auth") return "login";
  return "login";
}