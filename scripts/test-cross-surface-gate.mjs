// node --test scripts/test-cross-surface-gate.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { resolveFacetRepo, checkCrossSurface, scanRetiredNames } from './cross-surface-gate.mjs';

const write = (root, rel, content) => {
  const file = path.join(root, rel);
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, content);
  return file;
};

const websiteCatalog = {
  summary: { solutions: 2, families: 2, abilities: 3, solutionsWithAbilities: 1, capabilityDomains: 1, usedCapabilityDomains: 1 },
  families: [
    { id: 'fam-a', name: { zh: '甲族', en: 'Family A' } },
    { id: 'fam-b', name: { zh: '乙族', en: 'Family B' } },
  ],
  solutions: [
    { id: 'alpha', names: { zh: '阿尔法', en: 'Alpha' }, family: 'fam-a' },
    { id: 'beta', names: { zh: '贝塔', en: 'Beta' }, family: 'fam-b' },
  ],
};

const DOMAINS_VIEW = `export function DomainsView() {
  fetch("/api/abilities", { cache: "no-store" });
  return (
    <section data-testid="domains-summary">
      <span>已发布 Ability（实时）</span>
      <span>个能力域</span>
      <span>项领域能力清单</span>
    </section>
  );
}
<span data-testid="domain-card-counts">项能力清单</span>
`;

const localePayload = (locale) => {
  const zh = locale === 'zh-CN';
  return {
    assistant: { brand: zh ? '壹座 Base' : 'Base' },
    facetIntro: { title: zh ? '千面 FACET — 测试标题' : 'FACET — fixture title' },
    facetDomains: {
      title: zh ? '领域方案' : 'Domain solutions',
      subtitle: zh
        ? '按业务族组织的 AI-native 领域解决方案。已发布、可挂载的版本化 Ability 从注册表实时统计；下方卡片列出的是领域能力清单。'
        : 'AI-native domain solutions.',
    },
    facetFooter: {
      lines: zh
        ? { base: '壹座 Base', facet: '千面 FACET', tide: '潮汐 Tide', constellation: '万星 Constellation' }
        : { base: 'Base', facet: 'FACET', tide: 'Tide', constellation: 'Constellation' },
      copyright: zh ? '© 2026 寻数（FindData）· 千面 FACET' : '© 2026 FindData · FACET',
    },
  };
};

const domainsJson = () => ({
  schema: 'domains-site/v1',
  lines: [
    { id: 'facet', label: '千面 FACET', label_en: 'FACET' },
    { id: 'constellation', label: '万星 Constellation', label_en: 'Constellation' },
    { id: 'base', label: '壹座 Base', label_en: 'Base' },
  ],
  domains: [
    { id: 'alpha', label: '阿尔法', label_en: 'Alpha' },
    { id: 'beta', label: '贝塔', label_en: 'Beta' },
  ],
  capabilities: [{ id: 'cap-1' }],
});

const catalogJson = () => ({
  summary: { solutions: 2, families: 2, abilities: 3, solutionsWithAbilities: 1, capabilityDomains: 1, usedCapabilityDomains: 1 },
  families: [
    { id: 'fam-a', name: { zh: '甲族', en: 'Family A' } },
    { id: 'fam-b', name: { zh: '乙族', en: 'Family B' } },
  ],
  solutions: [
    { id: 'alpha', names: { zh: '阿尔法', en: 'Alpha' } },
    { id: 'beta', names: { zh: '贝塔', en: 'Beta' } },
  ],
});

const familiesJson = () => ({
  schema: 'solution-families/v1',
  groups: [
    { id: 'fam-a', name: { zh: '甲族', en: 'Family A' }, domainIds: ['alpha'] },
    { id: 'fam-b', name: { zh: '乙族', en: 'Family B' }, domainIds: ['beta'] },
  ],
});

function makeFixture() {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'facet-cross-surface-'));
  write(root, 'facet/web/src/DomainsView.tsx', DOMAINS_VIEW);
  for (const locale of ['zh-CN', 'en', 'es', 'fr', 'ja']) {
    write(root, `web/src/locales/${locale}/common.json`, JSON.stringify(localePayload(locale), null, 2));
  }
  write(root, 'facet/web/public/domains.json', JSON.stringify(domainsJson(), null, 2));
  write(root, 'facet/web/public/solution-catalog.json', JSON.stringify(catalogJson(), null, 2));
  write(root, 'facet/web/public/solution-families.json', JSON.stringify(familiesJson(), null, 2));
  for (const id of ['alpha', 'beta']) {
    write(root, `facet/web/public/domain-covers/${id}.svg`, '<svg></svg>');
    write(root, `web/public/domain-covers/${id}.svg`, '<svg></svg>');
  }
  write(root, 'web/index.html', '<!doctype html>\n<title>Platform</title>\n<!-- 萬星 只在注释里，不算对外文案 -->\n');
  return root;
}

const withFixture = (fn) => {
  const root = makeFixture();
  try {
    return fn(root);
  } finally {
    fs.rmSync(root, { recursive: true, force: true });
  }
};

const run = (root, catalog = websiteCatalog) => checkCrossSurface({ facetRepo: root, websiteCatalog: catalog });

test('resolveFacetRepo skips when FACET_REPO is unset or missing, resolves when it exists', () => {
  assert.equal(resolveFacetRepo({}, '/tmp').repo, null);
  assert.match(resolveFacetRepo({}, '/tmp').reason, /FACET_REPO 未设置/);
  assert.match(resolveFacetRepo({ FACET_REPO: '   ' }, '/tmp').reason, /FACET_REPO 未设置/);

  const missing = resolveFacetRepo({ FACET_REPO: '/tmp/__no_such_facet_repo__' }, '/tmp');
  assert.equal(missing.repo, null);
  assert.match(missing.reason, /目录不存在/);

  const cwd = fs.mkdtempSync(path.join(os.tmpdir(), 'facet-resolve-'));
  try {
    const ok = resolveFacetRepo({ FACET_REPO: cwd }, '/');
    assert.equal(ok.repo, cwd);
    assert.equal(ok.reason, null);
  } finally {
    fs.rmSync(cwd, { recursive: true, force: true });
  }
});

test('clean fixture passes with visible cross-surface stats', () => {
  withFixture((root) => {
    const result = run(root);
    assert.deepEqual(result.errors, []);
    assert.equal(result.stats.domains, 2);
    assert.equal(result.stats.solutions, 2);
    assert.equal(result.stats.capabilities, 1);
    assert.equal(result.stats.retiredHits, 0);
    assert.match(result.summary, /2 个领域 \/ 2 个方案 \/ 2 个业务族 \/ 1 个能力域/);
    assert.match(result.summary, /5 个 locale 产品命名一致/);
  });
});

test('retired product name in 千面 source fails with file and line number', () => {
  withFixture((root) => {
    const file = path.join(root, 'facet/web/src/DomainsView.tsx');
    fs.appendFileSync(file, '\n// 旧名 谦面 残留\n');
    const result = run(root);
    const hit = result.errors.find((e) => e.includes('DomainsView.tsx'));
    assert.ok(hit, `expected DomainsView error, got: ${result.errors.join('\n')}`);
    assert.match(hit, /facet\/web\/src\/DomainsView\.tsx:\d+: .*退役旧名.*谦面/);
    assert.equal(result.stats.retiredHits, 1);
  });
});

test('HTML comments are ignored; visible retired name in html still fails with line', () => {
  withFixture((root) => {
    write(root, 'web/index.html', '<!doctype html>\n<title>萬星</title>\n<!-- 萬星 -->\n');
    const result = run(root);
    const hits = result.errors.filter((e) => e.includes('web/index.html'));
    assert.equal(hits.length, 1);
    assert.match(hits[0], /^web\/index\.html:2: .*萬星/);
    const scan = scanRetiredNames(root);
    assert.equal(scan.hits.length, 1);
  });
});

test('missing ability-stats caliber in DomainsView fails with file and line', () => {
  withFixture((root) => {
    const file = path.join(root, 'facet/web/src/DomainsView.tsx');
    fs.writeFileSync(file, fs.readFileSync(file, 'utf8').replace('data-testid="domains-summary"', 'data-testid="summary"'));
    const result = run(root);
    const hit = result.errors.find((e) => e.includes('能力统计口径'));
    assert.ok(hit, `expected caliber error, got: ${result.errors.join('\n')}`);
    assert.match(hit, /^facet\/web\/src\/DomainsView\.tsx:\d+: 缺少能力统计口径/);
  });
});

test('missing ability-stats caliber in zh-CN subtitle fails with file and line', () => {
  withFixture((root) => {
    const rel = 'web/src/locales/zh-CN/common.json';
    const file = path.join(root, rel);
    const payload = JSON.parse(fs.readFileSync(file, 'utf8'));
    payload.facetDomains.subtitle = '按业务族组织的领域解决方案。';
    fs.writeFileSync(file, JSON.stringify(payload, null, 2));
    const result = run(root);
    const hit = result.errors.find((e) => e.startsWith(`${rel}:`) && e.includes('能力统计口径'));
    assert.ok(hit, `expected subtitle caliber error, got: ${result.errors.join('\n')}`);
    assert.match(hit, /^web\/src\/locales\/zh-CN\/common\.json:\d+: facetDomains\.subtitle 缺少能力统计口径/);
  });
});

test('product naming mismatch in locale fails with file and line', () => {
  withFixture((root) => {
    const rel = 'web/src/locales/en/common.json';
    const file = path.join(root, rel);
    const payload = JSON.parse(fs.readFileSync(file, 'utf8'));
    payload.facetFooter.lines.tide = 'Tide Board';
    fs.writeFileSync(file, JSON.stringify(payload, null, 2));
    const result = run(root);
    const hit = result.errors.find((e) => e.includes('产品命名不一致') && e.includes('facetFooter.lines.tide'));
    assert.ok(hit, `expected naming error, got: ${result.errors.join('\n')}`);
    assert.match(hit, /^web\/src\/locales\/en\/common\.json:\d+: 产品命名不一致：facetFooter\.lines\.tide 期望「Tide」，实际「Tide Board」/);
  });
});

test('domain label mismatch with official catalog fails with file and line', () => {
  withFixture((root) => {
    const rel = 'facet/web/public/domains.json';
    const file = path.join(root, rel);
    const payload = JSON.parse(fs.readFileSync(file, 'utf8'));
    payload.domains[1].label = '贝塔（旧）';
    fs.writeFileSync(file, JSON.stringify(payload, null, 2));
    const result = run(root);
    const hit = result.errors.find((e) => e.includes('领域中文名不一致') && e.includes('beta'));
    assert.ok(hit, `expected domain label error, got: ${result.errors.join('\n')}`);
    assert.match(hit, /^facet\/web\/public\/domains\.json:\d+: /);
  });
});

test('solution catalog summary mismatch fails with file and line', () => {
  withFixture((root) => {
    const rel = 'facet/web/public/solution-catalog.json';
    const file = path.join(root, rel);
    const payload = JSON.parse(fs.readFileSync(file, 'utf8'));
    payload.summary.abilities = 4;
    fs.writeFileSync(file, JSON.stringify(payload, null, 2));
    const result = run(root);
    const hit = result.errors.find((e) => e.includes('summary.abilities=4 与官网口径 3 不一致'));
    assert.ok(hit, `expected summary error, got: ${result.errors.join('\n')}`);
    assert.match(hit, /^facet\/web\/public\/solution-catalog\.json:\d+: /);
  });
});

test('family assignment mismatch fails with file and line', () => {
  withFixture((root) => {
    const rel = 'facet/web/public/solution-families.json';
    const file = path.join(root, rel);
    const payload = JSON.parse(fs.readFileSync(file, 'utf8'));
    payload.groups[0].domainIds.push('beta');
    payload.groups[1].domainIds = [];
    fs.writeFileSync(file, JSON.stringify(payload, null, 2));
    const result = run(root);
    const hit = result.errors.find((e) => e.includes('方案 beta 归属业务族 fam-a 与官网 fam-b 不一致'));
    assert.ok(hit, `expected family assignment error, got: ${result.errors.join('\n')}`);
    assert.match(hit, /^facet\/web\/public\/solution-families\.json:\d+: /);
  });
});

test('missing domain cover is reported by path', () => {
  withFixture((root) => {
    fs.rmSync(path.join(root, 'facet/web/public/domain-covers/beta.svg'));
    const result = run(root);
    assert.ok(result.errors.some((e) => e.startsWith('facet/web/public/domain-covers/beta.svg: 缺少领域封面')));
  });
});