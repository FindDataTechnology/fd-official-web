// Card field declaration for the official site's domain list card.
//
// openspec/changes/domain-card-field-parity: the three faces that render the
// same domain payload (official /domains, Platform /domains, Facet #/domains)
// must agree on WHICH card fields they show. Each face exports a CARD_FIELDS
// declaration next to its card component; the parity gate imports the three
// declarations and compares them against the payload's data presence, so a
// field rendered on one face but not another goes red instead of quietly
// producing "official site shows a screenshot, product face shows one line".
//
// This file is deliberately a plain object literal (no TS-only runtime syntax)
// so a plain Node script can import it too.
//
// Field → where it lands in src/components/DomainGrid.astro:
//   tagline    .tagline row, above .desc      (payload: tagline / tagline_en)
//   screenshot .thumb-wrap > img.thumb        (payload: demo.screens[0]; no
//              image keeps the same 16:9 footprint via .thumb-empty)
//   agent      .agent mono row                (payload: demo.agent.name)
//   outcome    .desc line                     (payload: dossier.outcomes[0],
//              falls back to intro when a domain ships no outcome)

export const CARD_FIELDS = {
  tagline: true,
  screenshot: true,
  agent: true,
  outcome: true,
};
