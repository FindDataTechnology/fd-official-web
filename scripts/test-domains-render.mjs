// node --test scripts/test-domains-render.mjs
//
// 除数据渲染断言外，本文件还守一条结构契约
// （openspec change: fix-official-domain-card-links）：
// 官网领域卡里的每个 <a> 必须同级、不嵌套，指向同一 facet 频道的链接不得重复。
// 手工核对：
//   node scripts/test-domains-render.mjs --check            # 查真实源码，rc 0/1
//   node scripts/test-domains-render.mjs --check <file>     # 查任意 astro 文件
//   node scripts/test-domains-render.mjs --self-test        # 夹具自证
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { groupDomains, domainById, evidenceState, backingKind } from './domains-render.mjs';

const payload = {
  lines: [{ id: 'wire', label: 'Wire' }, { id: 'erp', label: 'ERP' }],
  domains: [
    { id: 'a', line: 'wire' }, { id: 'b', line: 'erp' }, { id: 'c', line: 'wire' },
  ],
};
const ids = (groups) => groups.flatMap((g) => g.items.map((d) => d.id)).sort();

// ---------------------------------------------------------------------------
// 卡片链接结构检查
//
// 判据（只判「链接合法性与唯一性」，不判「某个功能链接在不在」）：
//   1. 任一 <a> 内不得再出现 <a>（HTML 禁止 interactive content 嵌套；
//      浏览器会隐式闭合，导致点击目标与 Tab 顺序不可靠）。
//   2. 同一张卡内不得出现两个 href 完全相同的链接（重复 facet 链接）。
// 数量判据只在显式给出预期时才生效（expectedAnchors）：真实组件要求每卡恰好
// 2 个 <a>（本地方案详情 + facet 频道），夹具则可以只放 1 个链接来表达「功能
// 尚未落地」的形态而不被判红。这样「缺功能」和「链接非法」是两件事，不会互相
// 冒充。
// ---------------------------------------------------------------------------

const FACET_HREF = /facet\.finddatatech\.cloud|#\/domains\//;

const lineAt = (text, index) => text.slice(0, index).split('\n').length;

/** 取 <ul class="domain-grid"> 到配对 </ul> 之间的模板区。 */
function gridRegion(source) {
  const open = source.search(/<ul\b[^>]*class="[^"]*domain-grid/);
  if (open < 0) return null;
  let depth = 0;
  let start = -1;
  const re = /<ul\b|<\/ul>/g;
  re.lastIndex = open;
  let m;
  while ((m = re.exec(source))) {
    if (m[0] === '<ul') {
      if (depth === 0) start = m.index;
      depth += 1;
    } else {
      depth -= 1;
      if (depth === 0) return { start, end: m.index + '</ul>'.length };
    }
  }
  return null;
}

/** 把网格区切成每张卡（<li …> … </li>）。 */
function cardBlocks(source) {
  const region = gridRegion(source);
  if (!region) return null;
  const out = [];
  const re = /<li\b/g;
  re.lastIndex = region.start;
  let m;
  while ((m = re.exec(source)) && m.index < region.end) {
    const close = source.indexOf('</li>', m.index);
    if (close < 0) break;
    out.push({ start: m.index, end: close + '</li>'.length, text: source.slice(m.index, close) });
  }
  return out;
}

/**
 * @returns {{problems: string[], cards: {line: number, anchors: number, facetLinks: number}[]}}
 */
export function cardLinkProblems(source, { file = '<inline>', expectedAnchors = null } = {}) {
  const problems = [];
  const blocks = cardBlocks(source);
  if (!blocks) {
    problems.push(`${file}: 找不到 <ul class="domain-grid"> 区域，结构断言无法判定`);
    return { problems, cards: [] };
  }

  const cards = [];
  for (const block of blocks) {
    const cardLine = lineAt(source, block.start);
    const anchors = [];
    let depth = 0;
    const re = /<a\b[^>]*>|<\/a>/g;
    let m;
    while ((m = re.exec(block.text))) {
      const idx = block.start + m.index;
      if (m[0].startsWith('</a')) {
        depth = Math.max(0, depth - 1);
        continue;
      }
      const href = (m[0].match(/href=(?:"([^"]*)"|'([^']*)'|\{([^}]*)\})/) || []).slice(1).find((v) => v !== undefined) ?? '';
      if (depth > 0) {
        problems.push(
          `${file}:${lineAt(source, idx)} 嵌套 <a>：第 ${cardLine} 行的卡内已有一个未闭合的 <a>，这里又开了 <a href=${href.trim() || '(空)'}>`,
        );
      }
      depth += 1;
      anchors.push({ href: href.trim(), line: lineAt(source, idx) });
    }

    const facet = anchors.filter((a) => FACET_HREF.test(a.href));
    const byHref = new Map();
    for (const a of anchors) {
      if (!a.href) continue;
      const prev = byHref.get(a.href);
      if (prev !== undefined) {
        problems.push(`${file}:${a.line} 重复链接：与第 ${prev} 行的 href 完全相同（${a.href}）`);
      } else {
        byHref.set(a.href, a.line);
      }
    }
    if (facet.length > 1) {
      problems.push(
        `${file}:${facet.map((a) => a.line).join('/')} facet 频道链接重复 ${facet.length} 次（同一张卡内应至多一次）`,
      );
    }
    if (expectedAnchors !== null && anchors.length !== expectedAnchors) {
      problems.push(
        `${file}:${cardLine} 卡片链接数不对：应恰好 ${expectedAnchors} 个 <a>（本地方案详情 + facet 频道），实际 ${anchors.length} 个`,
      );
    }
    cards.push({ line: cardLine, anchors: anchors.length, facetLinks: facet.length });
  }
  return { problems, cards };
}

const SOURCE = fileURLToPath(new URL('../src/components/DomainGrid.astro', import.meta.url));

function checkFile(file = SOURCE) {
  const { problems, cards } = cardLinkProblems(readFileSync(file, 'utf8'), {
    file: file === SOURCE ? 'src/components/DomainGrid.astro' : file,
    expectedAnchors: 2,
  });
  for (const p of problems) console.log('✗', p);
  const withFacet = cards.filter((c) => c.facetLinks > 0).length;
  console.log(
    `\n卡片 ${cards.length} 张 · 带 facet 链接 ${withFacet} 张 · 每卡 <a> 数 ${[...new Set(cards.map((c) => c.anchors))].join('/') || '-'} · 问题 ${problems.length}`,
  );
  return problems;
}

// --check / --self-test 走命令行；node --test 时下面是断言。
if (process.argv.includes('--self-test')) {
  const nested = `<ul class="domain-grid">
  <li class="domain-card">
    <a class="card-inner" href={d.href}>
      <span class="name">x</span>
      <a class="grid-facet-cta" href={\`https://facet.finddatatech.cloud/#/domains/\${encodeURIComponent(d.id)}\`}>facet</a>
      <span class="facet-cta">
        <a href={\`https://facet.finddatatech.cloud/#/domains/\${encodeURIComponent(d.id)}\`}>facet again</a>
      </span>
      <span class="meta">m</span>
    </a>
  </li>
</ul>`;
  const dupe = `<ul class="domain-grid">
  <li class="domain-card">
    <div class="card-inner"><span class="name">x</span></div>
    <a class="facet-cta" href="https://facet.finddatatech.cloud/#/domains/x">a</a>
    <a class="facet-cta" href="https://facet.finddatatech.cloud/#/domains/x">b</a>
  </li>
</ul>`;
  const sibling = `<ul class="domain-grid">
  <li class="domain-card">
    <div class="card-inner">
      <span class="name">x</span>
      <span class="meta">m</span>
    </div>
    <a class="facet-cta" href={\`https://facet.finddatatech.cloud/#/domains/\${encodeURIComponent(d.id)}\`}>facet</a>
  </li>
</ul>`;
  const single = `<ul class="domain-grid">
  <li class="domain-card">
    <a class="card-inner" href={d.href}>
      <span class="name">x</span>
    </a>
  </li>
</ul>`;
  const arms = [
    ['嵌套 + 重复 facet 夹具报红', cardLinkProblems(nested).problems.some((p) => p.includes('嵌套 <a>')) &&
      cardLinkProblems(nested).problems.some((p) => p.includes('重复链接'))],
    ['嵌套夹具点名行号', cardLinkProblems(nested).problems.some((p) => /:<number>|:\d+/.test(p))],
    ['同级两链接夹具通过', cardLinkProblems(sibling).problems.length === 0],
    ['单链接夹具（功能未落地形态）通过', cardLinkProblems(single).problems.length === 0],
    ['同 href 重复夹具报红', cardLinkProblems(dupe).problems.some((p) => p.includes('重复链接'))],
    ['要求每卡 2 个链接时单链接夹具报红', cardLinkProblems(single, { expectedAnchors: 2 }).problems.some((p) => p.includes('链接数不对'))],
    ['无网格区判「无法判定」而非静默通过', cardLinkProblems('<div>nothing</div>').problems.length === 1],
  ];
  const bad = arms.filter(([, ok]) => !ok);
  for (const [name, ok] of arms) console.log(ok ? '✓' : '✗', name);
  console.log(`\n${arms.length - bad.length}/${arms.length} 通过`);
  process.exit(bad.length ? 1 : 0);
}

if (process.argv.includes('--check')) {
  const target = process.argv[process.argv.indexOf('--check') + 1];
  const problems = checkFile(target && !target.startsWith('--') ? target : SOURCE);
  process.exit(problems.length ? 1 : 0);
}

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

test('签入的 DomainGrid.astro 卡片链接同级且不重复', () => {
  const { problems, cards } = cardLinkProblems(readFileSync(SOURCE, 'utf8'), {
    file: 'src/components/DomainGrid.astro',
    expectedAnchors: 2,
  });
  assert.ok(cards.length > 0, '网格区没有解析出任何卡片，判据失效');
  assert.deepEqual(problems, []);
});
