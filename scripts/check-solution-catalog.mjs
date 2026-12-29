// Gate: the unified solution catalog must stay aligned with the official
// domains + business-family data it is generated from.
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const read = (name) => JSON.parse(readFileSync(resolve(ROOT, 'src/data', name), 'utf8'));
const catalog = read('solution-catalog.json');
const domains = read('domains.json');
const families = read('solution-families.json');
const issues = [];

if (catalog.schema !== 'solution-catalog/1') issues.push('schema must be solution-catalog/1');
const domainIds = domains.domains.map((d) => d.id);
const catalogIds = catalog.solutions.map((s) => s.id);
if (catalogIds.length !== domainIds.length) issues.push(`solution count ${catalogIds.length} != domains ${domainIds.length}`);
for (const id of domainIds) if (!catalogIds.includes(id)) issues.push(`missing solution: ${id}`);
for (const id of catalogIds) if (!domainIds.includes(id)) issues.push(`unknown solution: ${id}`);
const familyIds = new Set(families.groups.map((g) => g.id));
for (const s of catalog.solutions) {
  if (!familyIds.has(s.family)) issues.push(`${s.id}: unknown family ${s.family}`);
  if (!s.entries?.length) issues.push(`${s.id}: no entries`);
  if (!s.evidence?.length) issues.push(`${s.id}: no evidence`);
  if (!s.boundaries?.length) issues.push(`${s.id}: no boundaries`);
  if (!s.related?.repos?.length) issues.push(`${s.id}: no related.repos`);
  if (!s.evidence?.some((e) => e.kind === 'probe')) issues.push(`${s.id}: no live probe evidence`);
  const counts = s.counts ?? {};
  if (counts.abilities !== (s.abilities ?? []).length) issues.push(`${s.id}: counts.abilities mismatch`);
  if (counts.capabilities !== (s.capabilities ?? []).length) issues.push(`${s.id}: counts.capabilities mismatch`);
  if (counts.evidence !== (s.evidence ?? []).length) issues.push(`${s.id}: counts.evidence mismatch`);
  if ((s.layers ?? []).length !== 5) issues.push(`${s.id}: expected 5 architecture layers`);
}
const summary = catalog.summary ?? {};
if (summary.solutions !== catalog.solutions.length) issues.push('summary.solutions mismatch');
if (summary.families !== catalog.families.length) issues.push('summary.families mismatch');
const totalAbilities = catalog.solutions.reduce((n, s) => n + (s.counts?.abilities ?? 0), 0);
if (summary.abilities !== totalAbilities) issues.push(`summary.abilities ${summary.abilities} != ${totalAbilities}`);
if ((catalog.architecture ?? []).length !== 5) issues.push('catalog.architecture must define 5 layers');
if (!catalog.architecture?.every((l) => l.label?.zh && l.label?.en && l.summary?.zh)) issues.push('architecture layers need zh/en labels and summaries');
const text = JSON.stringify(catalog);
for (const bad of ['谦面', '萬星', '萬星词元', 'Base / Platform', 'Base/Platform']) {
  if (text.includes(bad)) issues.push(`retired term present: ${bad}`);
}
if (issues.length) {
  console.error('[solution-catalog] FAIL:\n  ' + issues.join('\n  '));
  process.exit(1);
}
console.log(`[solution-catalog] ok — ${catalog.solutions.length} solutions in ${catalog.families.length} families`);
