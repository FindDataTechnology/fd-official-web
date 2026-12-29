#!/usr/bin/env node
/**
 * 对外展示面一致性自检（本地构建产物 dist/client）。
 *
 * 目标：把“官网首页 / 解决方案目录 / 17 个领域 Landing Page / 星研入口”的
 * 口径与数据一致性变成每次构建都会跑的门禁，而不是靠记忆和人工巡检。
 *
 * 检查项：
 * 1. solution-catalog.json 中的每个方案都有 /zh/lp/<id>/ 产物与封面缩略图，
 *    且 LP 注入的 data-ability-count / data-capability-count 与 catalog 对齐；
 * 2. LP 能力文案统一：有清单时显示“N 项领域能力 · M 个能力域”，空清单时显示
 *    “领域能力清单整理中”，不出现“0 项领域能力”这类负向文案；
 * 3. 首页星研模块嵌入了当前最新的课程 / 内参 / 研究标题（实时从内容源计算），
 *    避免回退到静态写死的条目；
 * 4. /solution/ 不再重复首页的“我们怎么看待下一代软件”，改为“三分钟看懂一个
 *    领域方案”阅读入口；
 * 5. Ability 实时链路与构建快照口径（/facet-api/abilities 注入 + 快照一致性）；
 * 6. 全部对外 HTML 产物与 src/content 内容源（星研课程 / 产品与仓库介绍 /
 *    发布说明等）均不出现已退役旧名与繁体字。
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { resolveFacetRepo, checkCrossSurface } from './cross-surface-gate.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const dist = path.join(root, 'dist', 'client');
const catalog = JSON.parse(fs.readFileSync(path.join(root, 'src/data/solution-catalog.json'), 'utf8'));
const errors = [];
const fail = (msg) => errors.push(msg);
const read = (p) => fs.readFileSync(p, 'utf8');
const stripTags = (html) => html.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ');

function frontmatter(file) {
  const text = read(file);
  const match = text.match(/^---\r?\n([\s\S]*?)\r?\n---/);
  if (!match) return {};
  const out = {};
  for (const line of match[1].split(/\r?\n/)) {
    const m = line.match(/^([A-Za-z_][\w-]*):\s*(.*)$/);
    if (!m) continue;
    let value = m[2].trim();
    if ((value.startsWith('"') && value.endsWith('"')) || (value.startsWith("'") && value.endsWith("'"))) {
      value = value.slice(1, -1);
    }
    out[m[1]] = value;
  }
  return out;
}

function latestIn(dir, dateKey) {
  const files = fs.readdirSync(path.join(root, dir)).filter((f) => f.endsWith('.md'));
  return files.map((file) => {
    const fm = frontmatter(path.join(root, dir, file));
    return { file, slug: file.replace(/\.md$/, ''), ...fm };
  }).sort((a, b) => String(b[dateKey] ?? '').localeCompare(String(a[dateKey] ?? '')))[0];
}

const solutions = catalog.solutions ?? [];
const families = catalog.families ?? [];
if (solutions.length !== 17) fail(`solution-catalog 应有 17 个方案，实际 ${solutions.length}`);
if (families.length !== 8) fail(`solution-catalog 应有 8 个业务族，实际 ${families.length}`);

// 1 & 2. 17 个领域 LP 存在、计数与能力文案一致
for (const s of solutions) {
  const file = path.join(dist, 'zh', 'lp', s.id, 'index.html');
  if (!fs.existsSync(file)) {
    fail(`缺少领域 Landing Page 产物：/zh/lp/${s.id}/`);
    continue;
  }
  const html = read(file);
  const text = stripTags(html);
  const abilities = Array.isArray(s.abilities) ? s.abilities.length : 0;
  const capabilities = Array.isArray(s.capabilities) ? s.capabilities.length : 0;
  if (!html.includes('data-lp-template="solution-landing/1"')) fail(`/zh/lp/${s.id}/ 缺少 solution-landing/1 模板标记`);
  if (!html.includes(`data-testid="lp-cover"`) || !html.includes(`/domain-covers/${s.id}.svg`)) {
    fail(`/zh/lp/${s.id}/ 缺少领域封面图（/domain-covers/${s.id}.svg）`);
  }
  if (!fs.existsSync(path.join(dist, 'domain-covers', `${s.id}.svg`))) {
    fail(`构建产物缺少封面缩略图：/domain-covers/${s.id}.svg`);
  }
  if (!html.includes(`data-ability-count="${abilities}"`)) {
    fail(`/zh/lp/${s.id}/ data-ability-count 与 catalog 不一致（期望 ${abilities}）`);
  }
  if (!html.includes(`data-capability-count="${capabilities}"`)) {
    fail(`/zh/lp/${s.id}/ data-capability-count 与 catalog 不一致（期望 ${capabilities}）`);
  }
  if (abilities > 0) {
    if (!text.includes(`${abilities} 项领域能力`)) fail(`/zh/lp/${s.id}/ 缺少“${abilities} 项领域能力”文案`);
    if (capabilities > 0 && !text.includes(`${capabilities} 个能力域`)) fail(`/zh/lp/${s.id}/ 缺少“${capabilities} 个能力域”文案`);
  } else {
    if (text.includes('0 项领域能力')) fail(`/zh/lp/${s.id}/ 出现负向空态“0 项领域能力”`);
    if (text.includes('当前通过能力域与入口交付')) fail(`/zh/lp/${s.id}/ 出现旧空态文案“当前通过能力域与入口交付”`);
    if (!text.includes('领域能力清单整理中')) fail(`/zh/lp/${s.id}/ 空态缺少“领域能力清单整理中”`);
    if (!text.includes('正在整理')) fail(`/zh/lp/${s.id}/ 空态缺少说明性文案“正在整理”`);
    if (capabilities === 0 && text.includes('0 个能力域')) fail(`/zh/lp/${s.id}/ 出现负向空态“0 个能力域”`);
    if (capabilities === 0 && !text.includes('能力域整理中')) fail(`/zh/lp/${s.id}/ 无能力域时缺少“能力域整理中”空态`);
  }
  if (!text.includes('已发布的版本化 Ability 以千面实时注册表为准')) {
    fail(`/zh/lp/${s.id}/ 缺少 Ability 口径说明`);
  }
}

// 3. 首页星研模块读取当前最新内容（中英文）
const latestZh = {
  course: latestIn('src/content/academy/zh', 'updated').title,
  briefing: latestIn('src/content/briefings/zh', 'date').title,
  research: latestIn('src/content/research/zh', 'date').title,
};
const latestEn = {
  course: latestIn('src/content/academy/en', 'updated').title,
  briefing: latestIn('src/content/briefings/en', 'date').title,
  research: latestIn('src/content/research/en', 'date').title,
};
for (const [label, file, latest] of [
  ['中文首页', path.join(dist, 'zh/index.html'), latestZh],
  ['英文首页', path.join(dist, 'index.html'), latestEn],
]) {
  if (!fs.existsSync(file)) {
    fail(`缺少首页产物：${label}`);
    continue;
  }
  const text = stripTags(read(file));
  for (const [kind, title] of Object.entries(latest)) {
    if (!title) fail(`无法从内容源计算最新 ${kind} 标题（${label}）`);
    else if (!text.includes(title)) fail(`${label} 的星研模块未包含最新 ${kind}：“${title}”`);
  }
}

// 4. /solution/ 与首页去重，突出“三分钟看懂一个领域方案”
const solutionFile = path.join(dist, 'solution/index.html');
if (!fs.existsSync(solutionFile)) {
  fail('缺少 /solution/ 产物');
} else {
  const html = read(solutionFile);
  const text = stripTags(html);
  if (text.includes('我们怎么看待下一代软件')) fail('/solution/ 仍包含与首页重复的“我们怎么看待下一代软件”');
  if (!text.includes('三分钟看懂一个领域方案')) fail('/solution/ 缺少“三分钟看懂一个领域方案”阅读入口');
  const cards = (html.match(/data-solution-id=/g) ?? []).length;
  if (cards !== solutions.length) fail(`/solution/ 方案卡片数量 ${cards} 与 catalog ${solutions.length} 不一致`);
}

// 5. Ability 实时链路与构建快照口径
const abilitySnapshot = JSON.parse(read(path.join(root, 'src/data/abilities-snapshot.json')));
if (abilitySnapshot.schema !== 'ability-catalog/2') fail(`abilities-snapshot schema 应为 ability-catalog/2，实际 ${abilitySnapshot.schema}`);
if (!Array.isArray(abilitySnapshot.abilities)) {
  fail('abilities-snapshot 缺少 abilities 数组');
} else {
  if (abilitySnapshot.count !== abilitySnapshot.abilities.length) {
    fail(`abilities-snapshot count=${abilitySnapshot.count} 与 abilities.length=${abilitySnapshot.abilities.length} 不一致`);
  }
  if (abilitySnapshot.abilities.length === 0) fail('abilities-snapshot 为空，无法作为 /facet-api 回退快照');
  const ids = abilitySnapshot.abilities.map((a) => a.id);
  if (new Set(ids).size !== ids.length) fail('abilities-snapshot 存在重复 Ability id');
  for (const a of abilitySnapshot.abilities) {
    if (!a.id || !a.name) fail(`abilities-snapshot 条目缺少 id/name：${JSON.stringify(a)}`);
  }
}
const layoutSrc = read(path.join(root, 'src/components/Layout.astro'));
if (!layoutSrc.includes("/facet-api/abilities")) fail('Layout.astro 未调用 /facet-api/abilities 实时链路');
const snapshotConsumers = ['src/components/DomainGrid.astro', 'src/components/HomePage.astro', 'src/pages/solution.astro']
  .filter((rel) => read(path.join(root, rel)).includes('abilities-snapshot.json'));
if (snapshotConsumers.length === 0) fail('没有页面组件引用 abilities-snapshot.json 作为构建时回退');
for (const rel of ['index.html', 'zh/index.html']) {
  const file = path.join(dist, rel);
  if (!fs.existsSync(file)) continue;
  const html = read(file);
  if (!html.includes('/facet-api/abilities')) fail(`/${rel} 未注入 /facet-api/abilities 实时刷新脚本`);
  if (!html.includes('data-live-ability-total')) fail(`/${rel} 缺少 data-live-ability-total 实时计数挂点`);
}

// 6. 对外页面与内容源禁用旧名 / 繁体
const banned = ['谦面', '謙面', '萬星', '萬星词元'];
let bannedHits = 0;
const walkFiles = (dir, ext, out = []) => {
  if (!fs.existsSync(dir)) return out;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, entry.name);
    if (entry.isDirectory()) walkFiles(p, ext, out);
    else if (entry.name.endsWith(ext)) out.push(p);
  }
  return out;
};
const checkBanned = (label, file) => {
  const text = read(file);
  for (const term of banned) {
    if (text.includes(term)) {
      fail(`${label} 出现退役旧名或繁体：${term}`);
      bannedHits += 1;
    }
  }
};
// 6a. 内容源：星研课程、产品与仓库介绍、发布说明等
for (const file of walkFiles(path.join(root, 'src/content'), '.md')) {
  checkBanned(`内容源 ${path.relative(root, file).split(path.sep).join('/')}`, file);
}
// 6b. 构建产物：全部对外 HTML（含 /zh/research/**、/zh/releases/**、/zh/products/**）
for (const file of walkFiles(dist, '.html')) {
  const rel = path.relative(dist, file).split(path.sep).join('/');
  checkBanned(`构建产物 ${rel}`, file);
}

// 7. 千面跨面检查：FACET_REPO 指向 FACET 本地仓库时启用；
//    未设置或目录不存在时显式输出 skipped（原因可见），不伪造千面检查通过。
const facetRepoState = resolveFacetRepo(process.env, root);
let crossSurfaceLine = null;
if (facetRepoState.repo) {
  const crossSurface = checkCrossSurface({ facetRepo: facetRepoState.repo, websiteCatalog: catalog });
  for (const err of crossSurface.errors) fail(`[千面跨面] ${err}`);
  if (crossSurface.errors.length) {
    crossSurfaceLine = `✗ 千面跨面检查失败（FACET_REPO=${facetRepoState.repo}，${crossSurface.errors.length} 项，见上方错误列表）`;
  } else {
    crossSurfaceLine = `✓ 千面跨面检查通过（官网 ${solutions.length} 个方案 ↔ 千面 ${crossSurface.summary}；FACET_REPO=${facetRepoState.repo}）`;
  }
} else {
  crossSurfaceLine = `- 跨面检查 skipped：${facetRepoState.reason}`;
}

const stats = [
  `${solutions.length} 个方案 LP`,
  `${solutions.reduce((n, s) => n + (s.abilities?.length ?? 0), 0)} 项领域能力`,
  `${solutions.reduce((n, s) => n + (s.capabilities?.length ?? 0), 0)} 个能力域`,
  `首页星研最新：${latestZh.course} / ${latestZh.briefing} / ${latestZh.research}`,
  `旧名/繁体检查 ${bannedHits} 处命中`,
  `Ability 快照 ${abilitySnapshot.count} 项（/facet-api/abilities 实时优先）`,
];
if (errors.length) {
  console.error(`✗ 对外展示面一致性检查失败（${errors.length} 项）：`);
  for (const e of errors) console.error(`  - ${e}`);
  if (crossSurfaceLine) console.error(crossSurfaceLine);
  console.error(`统计：${stats.join(' · ')}`);
  process.exit(1);
}
if (crossSurfaceLine) console.log(crossSurfaceLine);
console.log(`✓ 对外展示面一致性检查通过（${stats.join(' · ')}）`);