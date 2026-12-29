// Gate: every solution detail page renders the eight-section public template.
import { readFileSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const template = readFileSync(resolve(ROOT, 'src/components/DomainDetail.astro'), 'utf8');
const catalog = JSON.parse(readFileSync(resolve(ROOT, 'src/data/solution-catalog.json'), 'utf8'));
const REQUIRED = ['value', 'problem', 'approach', 'entries', 'evidence', 'open-source', 'boundaries', 'related'];
const issues = [];
for (const name of REQUIRED) {
  if (!template.includes(`data-solution-section="${name}"`)) issues.push(`DomainDetail missing section: ${name}`);
}
if (!template.includes('solution-catalog.json')) issues.push('DomainDetail must render from unified solution-catalog.json');
if (!template.includes('related?.repos')) issues.push('DomainDetail must render related.repos as open-source links');
if (!template.includes('data-solution-id')) issues.push('DomainDetail must expose data-solution-id for attribution');
if (!template.includes("querySelectorAll('a.dd-open[href]')")) issues.push('DomainDetail must propagate UTM params to entry links');
const solutionPage = readFileSync(resolve(ROOT, 'src/pages/solution.astro'), 'utf8');
if (!solutionPage.includes('../data/solution-catalog.json')) issues.push('solution overview must render from unified solution-catalog.json');
if (!solutionPage.includes('id="catalog"')) issues.push('solution page missing unified catalog section');
if (!solutionPage.includes('data-solution-id={s.id}') || !solutionPage.includes('catalog.solutions')) issues.push('solution page must list every catalog solution');
if (!solutionPage.includes('catalog.architecture')) issues.push('solution page must render the five-layer architecture');
if (!solutionPage.includes("querySelectorAll('a.sol-card[href]')") || !solutionPage.includes('utm_campaign')) issues.push('solution page must propagate UTM params to solution cards');
if (!template.includes('domain.abilities') && !template.includes('sol?.abilities')) issues.push('DomainDetail must render catalog abilities');
if (!template.includes('data-solution-section="architecture"')) issues.push('DomainDetail missing architecture layer section');
if (!template.includes('data-solution-section="abilities"')) issues.push('DomainDetail missing capabilities/abilities section');
for (const s of catalog.solutions) {
  if (!s.related?.repos?.length) issues.push(`${s.id}: open-source repos missing`);
  if (!s.evidence?.some((e) => e.kind === 'probe')) issues.push(`${s.id}: probe evidence missing`);
}
// Landing pages + covers must be reachable from every catalog surface.
const grid = readFileSync(resolve(ROOT, 'src/components/DomainGrid.astro'), 'utf8');
const lpTemplate = readFileSync(resolve(ROOT, 'src/pages/zh/lp/[id].astro'), 'utf8');
if (!grid.includes('domain-covers/')) issues.push('DomainGrid cards must render /domain-covers/<id>.svg thumbnails');
if (!grid.includes('href={d.lp}') || !grid.includes('data-lp-link')) issues.push('DomainGrid cards must link their landing page');
if (!solutionPage.includes('domain-covers/')) issues.push('solution catalog cards must render cover thumbnails');
if (!solutionPage.includes('`lp/${s.id}`')) issues.push('solution catalog cards must link /zh/lp/<id>/');
if (!lpTemplate.includes('domain-covers/${solution.id}.svg')) issues.push('landing page hero must render the solution cover');
for (const s of catalog.solutions) {
  if (!existsSync(resolve(ROOT, 'public/domain-covers', `${s.id}.svg`))) issues.push(`${s.id}: missing public/domain-covers/${s.id}.svg`);
}
if (issues.length) {
  console.error('[solution-sections] FAIL:\n  ' + issues.join('\n  '));
  process.exit(1);
}
console.log(`[solution-sections] ok — 8 sections × ${catalog.solutions.length} solutions`);
