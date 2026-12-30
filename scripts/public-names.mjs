// Normalize retired product names in public-facing generated content.
// Repo READMEs are fetched verbatim from GitHub; some older repositories still
// contain the retired spellings. Public pages must only use the current names
// (千面 FACET / 万星 Constellation), so normalize at build time instead of
// depending on every source repo being edited first.
const RETIRED_PUBLIC_NAMES = [
  [/謙面/g, '千面'],
  [/谦面/g, '千面'],
  [/萬星/g, '万星'],
];

export function normalizePublicNames(text) {
  if (typeof text !== 'string' || !text) return text ?? '';
  let out = text;
  for (const [pattern, replacement] of RETIRED_PUBLIC_NAMES) {
    out = out.replace(pattern, replacement);
  }
  return out;
}
