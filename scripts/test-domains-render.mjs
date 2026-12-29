// node --test scripts/test-domains-render.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';
import { groupDomains, groupBySolutionFamily, domainById, evidenceState, backingKind } from './domains-render.mjs';

const payload = {
  lines: [{ id: 'wire', label: 'Wire' }, { id: 'erp', label: 'ERP' }],
  domains: [
    { id: 'a', line: 'wire' }, { id: 'b', line: 'erp' }, { id: 'c', line: 'wire' },
  ],
};
const ids = (groups) => groups.flatMap((g) => g.items.map((d) => d.id)).sort();

test('groupDomains keeps every domain and groups by line', () => {
  const groups = groupDomains(payload);
  assert.deepEqual(ids(groups), ['a', 'b', 'c']);
  assert.deepEqual(groups.map((g) => g.line.id), ['wire', 'erp']);
});

test('an undeclared line is surfaced, never dropped', () => {
  const p = structuredClone(payload);
  p.domains[0].line = 'ghost';
  const groups = groupDomains(p);
  assert.deepEqual(ids(groups), ['a', 'b', 'c']);
  assert.ok(groups.some((g) => g.line.id === '__other'));
});

test('groupBySolutionFamily groups by business family, preserves order and surfaces orphans', () => {
  const families = { groups: [
    { id: 'platform', name: { zh: '平台', en: 'Platform' }, domainIds: ['a'] },
    { id: 'trading', name: { zh: '交易', en: 'Trading' }, domainIds: ['c'] },
  ], fallback: { zh: '其他', en: 'Other' } };
  const groups = groupBySolutionFamily(payload, families);
  assert.deepEqual(ids(groups), ['a', 'b', 'c']);
  assert.deepEqual(groups.map((g) => g.id), ['platform', 'trading', '__other']);
  assert.deepEqual(groups.at(-1).items.map((d) => d.id), ['b']);
});

test('domainById finds or returns null', () => {
  assert.equal(domainById(payload, 'b')?.id, 'b');
  assert.equal(domainById(payload, 'nope'), null);
});

test('evidenceState recomputes freshness at render time', () => {
  const now = Date.parse('2026-11-29T12:00:00Z');
  const base = { present: true, checked_at: '2026-11-29T00:00:00Z', public_ok: true, click_ok: true, reset_ok: true, fresh: true };
  assert.equal(evidenceState(base, now), 'fresh');
  assert.equal(evidenceState({ ...base, checked_at: '2026-11-27T00:00:00Z' }, now), 'stale');
  assert.equal(evidenceState({ present: false, checked_at: null }, now), 'none');
});

test('backingKind never invents a bundle', () => {
  assert.equal(backingKind({ kind: 'pack', packs: ['x'], recipe: null }), 'pack');
  assert.equal(backingKind({ kind: 'none', packs: [], recipe: null }), 'none');
  assert.equal(backingKind(null), 'none');
});

// --- DomainGrid card link structure -----------------------------------------
// The Astro template has one <li> inside the map, so this is a template check,
// not a 17-card DOM count. It catches the real failure mode: an <a> inside the
// card's <a>, a missing Landing Page entry, or the same href rendered twice.
export function extractCardBlock(source) {
  const match = source.match(/<li\b[^>]*domain-card[\s\S]*?<\/li>/);
  if (!match) throw new Error('DomainGrid.astro: card <li> block not found');
  return match[0];
}

export function auditCardBlock(block, { requireFacet = true } = {}) {
  const tags = [...block.matchAll(/<\/?a\b[^>]*>/gi)].map((m) => m[0]);
  const issues = [];
  let depth = 0;
  for (const tag of tags) {
    if (/^<\/a/i.test(tag)) {
      if (depth === 0) issues.push('unbalanced </a>');
      else depth -= 1;
    } else {
      if (depth > 0) issues.push('nested <a>: an anchor is already open');
      depth += 1;
    }
  }
  if (depth !== 0) issues.push(`unclosed <a> (depth ${depth})`);

  const anchors = tags.filter((tag) => !/^<\/a/i.test(tag));
  const hrefs = anchors.map((tag) => {
    const m = tag.match(/href=(?:"([^"]*)"|\{([^}]*)\})/);
    return m ? (m[1] ?? m[2] ?? '') : '';
  });
  const facetHrefs = hrefs.filter((href) => href.includes('facet.finddatatech.cloud/#/domains/'));
  const localHrefs = hrefs.filter((href) => !href.includes('facet.finddatatech.cloud/#/domains/'));
  const lpAnchor = anchors.find((tag) => /href=\{[^}]*\.lp\}/.test(tag)) ?? '';
  const seen = new Set();
  for (const href of hrefs) {
    if (!href) continue;
    if (seen.has(href)) issues.push(`duplicate href: ${href}`);
    seen.add(href);
  }
  if (requireFacet) {
    if (anchors.length !== 3) issues.push(`expected 3 anchors (landing page + detail + facet), found ${anchors.length}`);
    if (facetHrefs.length !== 1) issues.push(`expected 1 facet anchor, found ${facetHrefs.length}`);
    if (localHrefs.length !== 2) issues.push(`expected 2 local anchors (landing page + detail), found ${localHrefs.length}`);
    if (!lpAnchor) issues.push('landing page anchor (href={d.lp}) missing');
    if (lpAnchor && !/data-lp-link/.test(lpAnchor)) issues.push('landing page anchor missing data-lp-link');
  }
  return { anchors: anchors.length, facetHrefs: facetHrefs.length, localHrefs: localHrefs.length, issues };
}

const SELF_TEST = {
  nested: '<li class="domain-card"><a href="lp"><a href="https://facet.finddatatech.cloud/#/domains/a">facet</a></a></li>',
  sibling: '<li class="domain-card"><div><a href="lp" data-lp-link>lp</a></div><div><a href="detail">detail</a><a href="https://facet.finddatatech.cloud/#/domains/a">facet</a></div></li>',
  template: '<li class="domain-card"><a href={d.lp} data-lp-link>lp</a><a href={d.href}>detail</a><a href="https://facet.finddatatech.cloud/#/domains/a">facet</a></li>',
  single: '<li class="domain-card"><div><a href="local">local</a></div></li>',
};

test('card link audit rejects nested anchors and duplicate facet links', () => {
  const nested = auditCardBlock(SELF_TEST.nested);
  assert.ok(nested.issues.some((x) => x.includes('nested <a>')));
  const sibling = auditCardBlock(SELF_TEST.template);
  assert.deepEqual(sibling.issues, []);
});

test('card link audit requires landing page + detail + one facet link', () => {
  const single = auditCardBlock(SELF_TEST.single);
  assert.ok(single.issues.some((x) => x.includes('expected 3 anchors')));
  assert.equal(single.facetHrefs, 0);
  const two = auditCardBlock('<li class="domain-card"><a href={d.lp} data-lp-link>lp</a><a href="https://facet.finddatatech.cloud/#/domains/a">facet</a></li>');
  assert.ok(two.issues.some((x) => x.includes('expected 2 local anchors')));
});

function runSelfTest() {
  const cases = [
    ['nested + duplicate facet', SELF_TEST.nested, false],
    ['landing page + detail + facet', SELF_TEST.template, true],
    ['single local (missing landing page)', SELF_TEST.single, false],
  ];
  let failed = 0;
  for (const [name, block, wantGreen] of cases) {
    const { issues } = auditCardBlock(block);
    const green = issues.length === 0;
    const ok = green === wantGreen;
    console.log(`${ok ? '✓' : '✗'} ${name}: ${green ? 'green' : 'red'}${issues.length ? ` (${issues.join('; ')})` : ''}`);
    if (!ok) failed += 1;
  }
  if (failed) {
    console.error(`self-test 失败 ${failed}/${cases.length}`);
    return 1;
  }
  console.log(`self-test 绿 (${cases.length}/${cases.length})`);
  return 0;
}

function runCheck() {
  const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
  const source = readFileSync(resolve(root, 'src/components/DomainGrid.astro'), 'utf8');
  const block = extractCardBlock(source);
  const result = auditCardBlock(block);
  console.log(`card template: ${result.anchors} anchors · facet ${result.facetHrefs} · local ${result.localHrefs}`);
  if (result.issues.length) {
    for (const issue of result.issues) console.error(`✗ ${issue}`);
    return 1;
  }
  console.log('✓ card links legal: landing page + detail + one facet link, no nesting');
  const demo = runDemoCheck(root);
  return demo;
}

// DomainDemo.astro must fetch its prompt from one locale-aware constant so the
// displayed request, the copy button and the sandbox link never disagree.
function runDemoCheck(root) {
  const source = readFileSync(resolve(root, 'src/components/DomainDemo.astro'), 'utf8');
  const issues = [];
  if (/data-copy=\{demo\.prompt\}/.test(source)) issues.push('data-copy still reads demo.prompt raw');
  const declared = /const demoPrompt = isEn \?/.test(source);
  if (!declared) issues.push('demoPrompt constant not declared');
  // The constant must feed the sandbox link, the copy button and the channel href.
  const uses = [
    [/prompt=\$\{encodeURIComponent\(demoPrompt/.test(source), 'sandboxHref does not use demoPrompt'],
    [/data-copy=\{demoPrompt\}/.test(source), 'copy button does not use demoPrompt'],
    [/href=\{c === 'sandbox' \? sandboxHref : demo\.entry\.url\}/.test(source), 'channel href not wired to demoPrompt'],
  ];
  for (const [ok, msg] of uses) if (!ok) issues.push(msg);
  if (issues.length) {
    for (const issue of issues) console.error(`✗ DomainDemo: ${issue}`);
    return 1;
  }
  console.log('✓ DomainDemo prompt single-sourced: copy/sandbox/channel share demoPrompt');
  return 0;
}

if (process.argv.includes('--self-test')) process.exit(runSelfTest());
if (process.argv.includes('--check')) process.exit(runCheck());
