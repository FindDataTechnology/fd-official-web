/**
 * 千面跨面检查：对外展示门禁在 FACET_REPO 可用时追加的部分。
 *
 * 官网、千面领域面（facet/web #/domains）与领域目录（domains.json / solution-catalog.json）
 * 共用同一套 17 个领域方案与产品命名口径。官网自身门禁在
 * scripts/check-external-presentation.mjs；本模块只做跨面部分：
 *
 * 1. 旧产品名：对外展示源码（facet/web/src、facet/web/public、web/src、web/public）
 *    不得出现退役旧名，命中时输出具体文件与行号；
 * 2. 能力统计口径：千面 DomainsView 必须保留「方案数 / 已发布 Ability（实时）/ 能力域 /
 *    领域能力清单」统计栏与卡片计数，locale 副标题必须说明实时 Ability 与静态能力清单
 *    是两套口径；
 * 3. 产品命名：5 个 locale 的 facetFooter.lines、assistant.brand 与千面简介标题 /
 *    copyright 使用统一命名（千面 FACET、壹座 Base、万星 Constellation、潮汐 Tide）；
 * 4. 领域/方案目录：FACET 的 domains.json / solution-catalog.json /
 *    solution-families.json 与官网 catalog 的 id、中英文名称、业务族、统计数字与封面
 *    一一对得上。
 */
import fs from 'node:fs';
import path from 'node:path';

export const RETIRED_PRODUCT_NAMES = ['谦面', '謙面', '萬星', '萬星词元', '萬星詞元'];

export const PRESENTATION_SCAN_DIRS = ['facet/web/src', 'facet/web/public', 'web/src', 'web/public'];
const PRESENTATION_SCAN_FILES = ['facet/web/index.html', 'web/index.html'];

const TEXT_EXTENSIONS = new Set([
  '.ts', '.tsx', '.mts', '.cts', '.js', '.jsx', '.mjs', '.cjs',
  '.json', '.css', '.svg', '.html', '.md',
]);

export const FACET_LOCALES = ['zh-CN', 'en', 'es', 'fr', 'ja'];

const CANONICAL_PRODUCT_NAMES = {
  'zh-CN': { base: '壹座 Base', facet: '千面 FACET', tide: '潮汐 Tide', constellation: '万星 Constellation' },
  default: { base: 'Base', facet: 'FACET', tide: 'Tide', constellation: 'Constellation' },
};

const PRODUCT_KEYS = ['base', 'facet', 'tide', 'constellation'];

const CALIBER_FILE = 'facet/web/src/DomainsView.tsx';
const CALIBER_MARKERS = [
  ['data-testid="domains-summary"', '领域统计总览 data-testid="domains-summary"'],
  ['fetch("/api/abilities"', '实时 Ability 注册表请求 fetch("/api/abilities")'],
  ['已发布 Ability（实时）', '「已发布 Ability（实时）」统计标签'],
  ['个能力域', '「个能力域」统计标签'],
  ['项领域能力清单', '「项领域能力清单」统计标签'],
  ['data-testid="domain-card-counts"', '卡片计数 data-testid="domain-card-counts"'],
  ['项能力清单', '卡片「项能力清单」计数标签'],
];

const LOCALE_SUBTITLE_CALIBER_TERMS = ['已发布', 'Ability', '实时统计', '领域能力清单'];

const toPosix = (p) => p.split(path.sep).join('/');

function readText(file) {
  return fs.readFileSync(file, 'utf8');
}

function lineNumberAt(text, index) {
  if (index < 0) return 0;
  let line = 1;
  for (let i = 0; i < index; i += 1) {
    if (text.charCodeAt(i) === 10) line += 1;
  }
  return line;
}

function lineOf(text, needle, from = 0) {
  return lineNumberAt(text, text.indexOf(needle, from));
}

/** 依次查找嵌套 key 的行号（用 JSON 原文定位，便于报错时直接给出 file:line）。 */
function nestedKeyLine(text, keys) {
  let from = 0;
  let found = -1;
  for (const key of keys) {
    const idx = text.indexOf(`"${key}"`, from);
    if (idx < 0) return lineNumberAt(text, Math.max(found, 0));
    found = idx;
    from = idx + key.length + 2;
  }
  return lineNumberAt(text, found);
}

/** 在同一对象内（id 之后 600 字符内）查找字段所在行，找不到时回退到 id 所在行。 */
function idFieldLine(text, id, field) {
  const idIdx = text.indexOf(`"id": "${id}"`);
  if (idIdx < 0) return 0;
  const fieldIdx = text.indexOf(`"${field}"`, idIdx);
  if (fieldIdx >= 0 && fieldIdx - idIdx < 600) return lineNumberAt(text, fieldIdx);
  return lineNumberAt(text, idIdx);
}

/** 顶层 summary 块里的字段行号（避开 architecture[].summary 的同名 key）。 */
function summaryFieldLine(text, key) {
  const m = text.match(/^ {2}"summary": \{/m);
  const start = m ? m.index : 0;
  const idx = text.indexOf(`"${key}":`, start);
  return lineNumberAt(text, idx >= 0 ? idx : start);
}

function collectTextFiles(dir, out = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (entry.isDirectory()) {
      if (entry.name === 'node_modules' || entry.name === '.git' || entry.name === 'dist') continue;
      collectTextFiles(path.join(dir, entry.name), out);
    } else if (entry.isFile()) {
      const ext = path.extname(entry.name).toLowerCase();
      if (TEXT_EXTENSIONS.has(ext)) out.push(path.join(dir, entry.name));
    }
  }
  return out;
}

/**
 * 解析 FACET_REPO：
 * - 未设置 -> skipped（不隐式探测本机路径，避免默认通过被误当作已检查千面）；
 * - 目录不存在 -> skipped（原因可见）；
 * - 存在 -> 返回绝对路径，进入跨面检查。
 */
export function resolveFacetRepo(env = process.env, cwd = process.cwd()) {
  const raw = String(env.FACET_REPO ?? '').trim();
  if (!raw) {
    return { repo: null, reason: 'FACET_REPO 未设置（仅执行官网检查，未校验千面口径）' };
  }
  const repo = path.resolve(cwd, raw);
  let stat = null;
  try { stat = fs.statSync(repo); } catch { stat = null; }
  if (!stat || !stat.isDirectory()) {
    return { repo: null, reason: `FACET_REPO 指向的目录不存在：${repo}` };
  }
  return { repo, reason: null };
}

/** 扫描千面对外展示源码中的退役旧名；HTML 注释不算对外文案（保留换行以维持行号）。 */
export function scanRetiredNames(facetRepo) {
  const hits = [];
  const files = [];
  for (const rel of PRESENTATION_SCAN_DIRS) {
    const dir = path.join(facetRepo, rel);
    if (fs.existsSync(dir) && fs.statSync(dir).isDirectory()) collectTextFiles(dir, files);
  }
  for (const rel of PRESENTATION_SCAN_FILES) {
    const file = path.join(facetRepo, rel);
    if (fs.existsSync(file) && fs.statSync(file).isFile()) files.push(file);
  }
  for (const file of files) {
    let text = readText(file);
    if (path.extname(file).toLowerCase() === '.html') {
      text = text.replace(/<!--[\s\S]*?-->/g, (block) => block.replace(/[^\n]/g, ' '));
    }
    const lines = text.split(/\r?\n/);
    for (let i = 0; i < lines.length; i += 1) {
      const matched = RETIRED_PRODUCT_NAMES.filter((term) => lines[i].includes(term));
      if (matched.length) {
        hits.push({
          file: toPosix(path.relative(facetRepo, file)),
          line: i + 1,
          terms: matched,
        });
      }
    }
  }
  return { filesScanned: files.length, hits };
}

/** 千面 DomainsView 与 zh-CN 副标题的能力统计口径。 */
export function checkAbilityCaliber(facetRepo) {
  const errors = [];
  const file = path.join(facetRepo, CALIBER_FILE);
  if (!fs.existsSync(file)) {
    errors.push(`${CALIBER_FILE}: 文件不存在，无法确认能力统计口径`);
  } else {
    const text = readText(file);
    // 缺失标记时用统计栏/组件入口所在行作为定位锚点，保证报错带 file:line。
    const anchorLine = lineOf(text, 'data-testid="domains-summary"')
      || lineOf(text, 'export function DomainsView')
      || lineOf(text, 'return (')
      || 1;
    for (const [marker, label] of CALIBER_MARKERS) {
      if (!text.includes(marker)) {
        errors.push(`${CALIBER_FILE}:${anchorLine}: 缺少能力统计口径（${label}）`);
      }
    }
  }

  const locRel = 'web/src/locales/zh-CN/common.json';
  const locFile = path.join(facetRepo, locRel);
  if (!fs.existsSync(locFile)) {
    errors.push(`${locRel}: 文件不存在，无法确认能力统计口径文案`);
    return errors;
  }
  const text = readText(locFile);
  let payload = null;
  try { payload = JSON.parse(text); } catch (err) {
    errors.push(`${locRel}: JSON 解析失败：${err.message}`);
    return errors;
  }
  const subtitle = String(payload?.facetDomains?.subtitle ?? '');
  const missingTerms = LOCALE_SUBTITLE_CALIBER_TERMS.filter((term) => !subtitle.includes(term));
  if (missingTerms.length) {
    const line = nestedKeyLine(text, ['facetDomains', 'subtitle']) || 1;
    errors.push(`${locRel}:${line}: facetDomains.subtitle 缺少能力统计口径（缺「${missingTerms.join('」「')}」）`);
  }
  return errors;
}

/** 5 个 locale 的产品命名（facetFooter.lines / assistant.brand / 千面简介与 copyright）。 */
export function checkProductNaming(facetRepo) {
  const errors = [];
  for (const locale of FACET_LOCALES) {
    const rel = `web/src/locales/${locale}/common.json`;
    const file = path.join(facetRepo, rel);
    if (!fs.existsSync(file)) {
      errors.push(`${rel}: 文件不存在，无法确认产品命名`);
      continue;
    }
    const text = readText(file);
    let payload = null;
    try { payload = JSON.parse(text); } catch (err) {
      errors.push(`${rel}: JSON 解析失败：${err.message}`);
      continue;
    }
    const expected = CANONICAL_PRODUCT_NAMES[locale] ?? CANONICAL_PRODUCT_NAMES.default;
    const actualLines = payload?.facetFooter?.lines ?? {};
    for (const key of PRODUCT_KEYS) {
      if (actualLines[key] !== expected[key]) {
        const line = nestedKeyLine(text, ['facetFooter', 'lines', key]) || 1;
        errors.push(`${rel}:${line}: 产品命名不一致：facetFooter.lines.${key} 期望「${expected[key]}」，实际「${actualLines[key] ?? '（缺失）'}」`);
      }
    }
    if (payload?.assistant?.brand !== expected.base) {
      const line = nestedKeyLine(text, ['assistant', 'brand']) || 1;
      errors.push(`${rel}:${line}: 产品命名不一致：assistant.brand 期望「${expected.base}」，实际「${payload?.assistant?.brand ?? '（缺失）'}」`);
    }
    if (locale === 'zh-CN') {
      const introTitle = String(payload?.facetIntro?.title ?? '');
      if (!introTitle.includes(expected.facet)) {
        const line = nestedKeyLine(text, ['facetIntro', 'title']) || 1;
        errors.push(`${rel}:${line}: 产品命名不一致：facetIntro.title 应包含「${expected.facet}」，实际「${introTitle}」`);
      }
      const copyright = String(payload?.facetFooter?.copyright ?? '');
      if (!copyright.includes(expected.facet)) {
        const line = nestedKeyLine(text, ['facetFooter', 'copyright']) || 1;
        errors.push(`${rel}:${line}: 产品命名不一致：facetFooter.copyright 应包含「${expected.facet}」，实际「${copyright}」`);
      }
    }
  }
  return errors;
}

/** 领域/方案目录与官网 catalog 的 id、名称、业务族、统计数字与封面一致性。 */
export function checkCatalogParity(facetRepo, websiteCatalog) {
  const errors = [];
  const webSolutions = Array.isArray(websiteCatalog?.solutions) ? websiteCatalog.solutions : [];
  const webFamilies = Array.isArray(websiteCatalog?.families) ? websiteCatalog.families : [];
  const webSummary = websiteCatalog?.summary ?? {};
  const webById = new Map(webSolutions.map((s) => [s.id, s]));

  const loadJson = (rel) => {
    const file = path.join(facetRepo, rel);
    if (!fs.existsSync(file)) {
      errors.push(`${rel}: 文件不存在`);
      return null;
    }
    const text = readText(file);
    try {
      return { text, data: JSON.parse(text) };
    } catch (err) {
      errors.push(`${rel}: JSON 解析失败：${err.message}`);
      return null;
    }
  };

  // 1) domains.json：17 个领域、中英文名称、能力域数量、封面
  const domainsRel = 'facet/web/public/domains.json';
  const domainsLoad = loadJson(domainsRel);
  if (domainsLoad) {
    const { text, data } = domainsLoad;
    const domains = Array.isArray(data?.domains) ? data.domains : [];
    const domainsKeyLine = lineOf(text, '"domains"') || 1;
    if (domains.length !== webSolutions.length) {
      errors.push(`${domainsRel}:${domainsKeyLine}: 领域数量 ${domains.length} 与官网方案数 ${webSolutions.length} 不一致`);
    }
    const byId = new Map(domains.map((d) => [d?.id, d]));
    for (const s of webSolutions) {
      const d = byId.get(s.id);
      if (!d) {
        errors.push(`${domainsRel}:${domainsKeyLine}: 缺少官网方案对应的领域 id=${s.id}`);
        continue;
      }
      if (d.label !== s.names?.zh) {
        const line = idFieldLine(text, s.id, 'label') || domainsKeyLine;
        errors.push(`${domainsRel}:${line}: 领域中文名不一致：${s.id} 期望「${s.names?.zh}」，实际「${d.label}」`);
      }
      if (d.label_en !== s.names?.en) {
        const line = idFieldLine(text, s.id, 'label_en') || domainsKeyLine;
        errors.push(`${domainsRel}:${line}: 领域英文名不一致：${s.id} 期望「${s.names?.en}」，实际「${d.label_en}」`);
      }
    }
    for (const d of domains) {
      if (!webById.has(d?.id)) {
        const line = idFieldLine(text, d?.id, 'id') || domainsKeyLine;
        errors.push(`${domainsRel}:${line}: 领域 id=${d?.id} 不在官网方案目录中`);
      }
    }
    if (typeof webSummary.capabilityDomains === 'number') {
      const actualCapabilities = Array.isArray(data?.capabilities) ? data.capabilities.length : 0;
      if (actualCapabilities !== webSummary.capabilityDomains) {
        const line = lineOf(text, '"capabilities"') || domainsKeyLine;
        errors.push(`${domainsRel}:${line}: 能力域数量 ${actualCapabilities} 与官网口径 ${webSummary.capabilityDomains} 不一致`);
      }
    }
    // 领域目录产品线命名（千面 / 万星 / 壹座）
    const expectedLines = {
      facet: { zh: CANONICAL_PRODUCT_NAMES['zh-CN'].facet, en: 'FACET' },
      constellation: { zh: CANONICAL_PRODUCT_NAMES['zh-CN'].constellation, en: 'Constellation' },
      base: { zh: CANONICAL_PRODUCT_NAMES['zh-CN'].base, en: 'Base' },
    };
    const lines = Array.isArray(data?.lines) ? data.lines : [];
    const linesKeyLine = lineOf(text, '"lines"') || 1;
    for (const [lineId, expected] of Object.entries(expectedLines)) {
      const entry = lines.find((l) => l?.id === lineId);
      if (!entry) {
        errors.push(`${domainsRel}:${linesKeyLine}: 领域目录缺少产品线 id=${lineId}`);
        continue;
      }
      if (entry.label !== expected.zh) {
        const line = idFieldLine(text, lineId, 'label') || linesKeyLine;
        errors.push(`${domainsRel}:${line}: 领域目录线名不一致：${lineId} 期望「${expected.zh}」，实际「${entry.label}」`);
      }
      if (entry.label_en !== expected.en) {
        const line = idFieldLine(text, lineId, 'label_en') || linesKeyLine;
        errors.push(`${domainsRel}:${line}: 领域目录英文线名不一致：${lineId} 期望「${expected.en}」，实际「${entry.label_en}」`);
      }
    }
    for (const s of webSolutions) {
      for (const pub of ['facet/web/public', 'web/public']) {
        const coverRel = `${pub}/domain-covers/${s.id}.svg`;
        if (!fs.existsSync(path.join(facetRepo, coverRel))) {
          errors.push(`${coverRel}: 缺少领域封面（官网方案 ${s.id}）`);
        }
      }
    }
  }

  // 2) solution-catalog.json：方案 id、名称与 summary 统计
  const catalogRel = 'facet/web/public/solution-catalog.json';
  const catalogLoad = loadJson(catalogRel);
  if (catalogLoad) {
    const { text, data } = catalogLoad;
    const solutions = Array.isArray(data?.solutions) ? data.solutions : [];
    const solutionsKeyLine = lineOf(text, '"solutions"') || 1;
    if (solutions.length !== webSolutions.length) {
      errors.push(`${catalogRel}:${solutionsKeyLine}: 方案数量 ${solutions.length} 与官网方案数 ${webSolutions.length} 不一致`);
    }
    const byId = new Map(solutions.map((s) => [s?.id, s]));
    for (const s of webSolutions) {
      const f = byId.get(s.id);
      if (!f) {
        errors.push(`${catalogRel}:${solutionsKeyLine}: 缺少官网方案 id=${s.id}`);
        continue;
      }
      if ((f.names?.zh ?? '') !== (s.names?.zh ?? '')) {
        const line = idFieldLine(text, s.id, 'zh') || solutionsKeyLine;
        errors.push(`${catalogRel}:${line}: 方案中文名不一致：${s.id} 期望「${s.names?.zh}」，实际「${f.names?.zh}」`);
      }
      if ((f.names?.en ?? '') !== (s.names?.en ?? '')) {
        const line = idFieldLine(text, s.id, 'en') || solutionsKeyLine;
        errors.push(`${catalogRel}:${line}: 方案英文名不一致：${s.id} 期望「${s.names?.en}」，实际「${f.names?.en}」`);
      }
    }
    for (const f of solutions) {
      if (!webById.has(f?.id)) {
        const line = idFieldLine(text, f?.id, 'id') || solutionsKeyLine;
        errors.push(`${catalogRel}:${line}: 方案 id=${f?.id} 不在官网方案目录中`);
      }
    }
    const summary = data?.summary ?? {};
    for (const key of ['solutions', 'families', 'abilities', 'solutionsWithAbilities', 'capabilityDomains', 'usedCapabilityDomains']) {
      if (typeof webSummary[key] === 'number' && summary[key] !== webSummary[key]) {
        const line = summaryFieldLine(text, key) || 1;
        errors.push(`${catalogRel}:${line}: summary.${key}=${summary[key]} 与官网口径 ${webSummary[key]} 不一致`);
      }
    }
  }

  // 3) solution-families.json：业务族 id / 名称与方案归属
  const familiesRel = 'facet/web/public/solution-families.json';
  const familiesLoad = loadJson(familiesRel);
  if (familiesLoad) {
    const { text, data } = familiesLoad;
    const groups = Array.isArray(data?.groups) ? data.groups : [];
    const groupsKeyLine = lineOf(text, '"groups"') || 1;
    if (groups.length !== webFamilies.length) {
      errors.push(`${familiesRel}:${groupsKeyLine}: 业务族数量 ${groups.length} 与官网 ${webFamilies.length} 不一致`);
    }
    for (const f of webFamilies) {
      const g = groups.find((x) => x?.id === f.id);
      if (!g) {
        errors.push(`${familiesRel}:${groupsKeyLine}: 缺少业务族 id=${f.id}`);
        continue;
      }
      if ((g.name?.zh ?? '') !== (f.name?.zh ?? '')) {
        const line = idFieldLine(text, f.id, 'zh') || groupsKeyLine;
        errors.push(`${familiesRel}:${line}: 业务族中文名不一致：${f.id} 期望「${f.name?.zh}」，实际「${g.name?.zh}」`);
      }
      if ((g.name?.en ?? '') !== (f.name?.en ?? '')) {
        const line = idFieldLine(text, f.id, 'en') || groupsKeyLine;
        errors.push(`${familiesRel}:${line}: 业务族英文名不一致：${f.id} 期望「${f.name?.en}」，实际「${g.name?.en}」`);
      }
    }
    for (const s of webSolutions) {
      const group = groups.find((x) => Array.isArray(x?.domainIds) && x.domainIds.includes(s.id));
      const actualFamily = group?.id ?? '（未分组）';
      if (actualFamily !== s.family) {
        const line = idFieldLine(text, group?.id ?? '', 'domainIds') || groupsKeyLine;
        errors.push(`${familiesRel}:${line}: 方案 ${s.id} 归属业务族 ${actualFamily} 与官网 ${s.family} 不一致`);
      }
    }
  }

  return errors;
}

/**
 * 执行完整跨面检查。返回 errors（已带相对路径与行号）与供门禁摘要使用的 stats。
 */
export function checkCrossSurface({ facetRepo, websiteCatalog }) {
  const errors = [];

  const retired = scanRetiredNames(facetRepo);
  for (const hit of retired.hits) {
    errors.push(`${hit.file}:${hit.line}: 千面对外展示源码出现退役旧名「${hit.terms.join('」「')}」`);
  }

  errors.push(...checkAbilityCaliber(facetRepo));
  errors.push(...checkProductNaming(facetRepo));
  errors.push(...checkCatalogParity(facetRepo, websiteCatalog));

  const solutions = Array.isArray(websiteCatalog?.solutions) ? websiteCatalog.solutions : [];
  const families = Array.isArray(websiteCatalog?.families) ? websiteCatalog.families : [];
  const capabilities = typeof websiteCatalog?.summary?.capabilityDomains === 'number'
    ? websiteCatalog.summary.capabilityDomains
    : 0;

  const stats = {
    domains: solutions.length,
    solutions: solutions.length,
    families: families.length,
    capabilities,
    locales: FACET_LOCALES.length,
    retiredHits: retired.hits.length,
    filesScanned: retired.filesScanned,
  };
  const summary = `${stats.domains} 个领域 / ${stats.solutions} 个方案 / ${stats.families} 个业务族 / ${stats.capabilities} 个能力域 · ${stats.locales} 个 locale 产品命名一致 · 退役旧名 ${stats.retiredHits} 处（扫描 ${stats.filesScanned} 个文件）`;

  return { errors, stats, summary };
}