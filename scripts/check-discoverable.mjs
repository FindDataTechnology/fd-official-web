#!/usr/bin/env node
// check-discoverable.mjs — 构建期检查 AI 可发现面（robots / llms.txt / sitemap / 三个 feed）
//
// 为什么要有这一步：发现文件是「对外声明」，写错了不会报错，只会静默误导 AI 消费者
// （llms.txt 指向一个 404 的 feed，答案引擎就永远取不到内容）。所以把它做成构建门：
// 声明里的每个站内地址必须在本次产物里真实存在，三个 feed 必须在列，sitemap 必须
// 覆盖星研三区双语页面。
//
// 用法：node scripts/check-discoverable.mjs   （在 astro build 之后跑）

import { readFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';

// SSR builds split output into dist/client (static) + dist/server; the static
// artifacts this check verifies live under client/. Fall back to dist for a
// pure-static build.
const DIST = existsSync('dist/client') ? 'dist/client' : 'dist';
const SITE = 'https://www.finddatatech.cloud';
const problems = [];

const read = (p) => {
  const full = join(DIST, p);
  if (!existsSync(full)) {
    problems.push(`缺少产物 ${p}`);
    return null;
  }
  return readFileSync(full, 'utf8');
};

// 1) 四个 feed + 发现文件必须在
const feeds = ['briefings.json', 'academy.json', 'research.json', 'tutorials.json'];
const FEED_SCHEMA_VERSION = '1';
for (const f of feeds) {
  const body = read(f);
  if (body === null) continue;
  let feed;
  try {
    feed = JSON.parse(body);
  } catch {
    problems.push(`${f} 不是合法 JSON`);
    continue;
  }
  // 供给侧消费方靠这个字段做版本断言：缺了它只能猜版本，等于把契约退回人为约定。
  if (feed.schema_version !== FEED_SCHEMA_VERSION) {
    problems.push(
      `${f} 的 schema_version=${JSON.stringify(feed.schema_version)}，期望 ${FEED_SCHEMA_VERSION}`,
    );
  }
}

const llms = read('llms.txt');
const robots = read('robots.txt');
const sitemap = read('sitemap.xml');

// 2) llms.txt 必须列出四个 feed，且其中每个站内 URL 在产物中可达
if (llms) {
  for (const f of feeds) {
    if (!llms.includes(`/${f}`)) problems.push(`llms.txt 未列出 ${f}`);
  }
  const urls = [...llms.matchAll(/https:\/\/www\.finddatatech\.cloud(\/[^\s)\]"']*)?/g)].map((m) => m[1] ?? '/');
  for (const path of new Set(urls)) {
    const clean = path.replace(/[.,;]+$/, '');
    // 站内路径 → 产物路径：目录型路径落到 index.html，文件型路径原样
    const candidates = clean.endsWith('/')
      ? [join(clean.slice(1), 'index.html')]
      : [clean.slice(1), join(clean.slice(1), 'index.html')];
    if (!candidates.some((c) => existsSync(join(DIST, c)))) {
      // CMS-live routes are server-rendered, so they have no file in the static
      // output — they are reachable, just not on disk. Accept them by prefix.
      const SSR_ROUTES = ['/updates', '/research'];
      if (!SSR_ROUTES.some((r) => clean === r || clean.startsWith(`${r}/`))) {
        problems.push(`llms.txt 指向的地址在产物中不存在：${clean}`);
      }
    }
  }
}

// 3) robots.txt 必须声明 sitemap
if (robots && !robots.includes('Sitemap: ')) problems.push('robots.txt 缺 Sitemap 声明');

// 4) sitemap 必须覆盖星研三区双语页面 + 长片教程双语索引
if (sitemap) {
  for (const zone of ['briefings', 'academy', 'articles']) {
    if (!sitemap.includes(`/research/${zone}/`)) problems.push(`sitemap 未覆盖 /research/${zone}/`);
    if (!sitemap.includes(`/zh/research/${zone}/`)) problems.push(`sitemap 未覆盖中文 /zh/research/${zone}/`);
  }
  if (!sitemap.includes('/tutorials')) problems.push('sitemap 未覆盖 /tutorials');
  if (!sitemap.includes('/zh/tutorials')) problems.push('sitemap 未覆盖 /zh/tutorials');
}

// 5) domain pages: exactly one canonical, en + zh alternates, no internal-only
//    meta description, and noindex for internal domains. Pure function so the
//    self-test can prove each arm red independently of a real build.
export function domainMetaProblems(html, { internal = false, id = '?' } = {}) {
  const issues = [];
  const canonicals = html.match(/<link[^>]+rel="canonical"/g) || [];
  if (canonicals.length !== 1) issues.push(`${id}: canonical=${canonicals.length}，期望 1`);
  const alts = html.match(/<link[^>]+rel="alternate"[^>]+hreflang="[^"]+"/g) || [];
  for (const lang of ['en', 'zh']) {
    if (!alts.some((a) => a.includes(`hreflang="${lang}"`))) issues.push(`${id}: 缺 hreflang=${lang}`);
  }
  if (/探针|readiness|internal-only|不人工设定/.test(html)) issues.push(`${id}: meta 含内部流程词`);
  const noindex = /<meta[^>]+name="robots"[^>]+content="[^"]*noindex/.test(html);
  if (internal && !noindex) issues.push(`${id}: internal 域缺 noindex`);
  if (!internal && noindex) issues.push(`${id}: 公开域误加 noindex`);
  return issues;
}

if (process.argv.includes('--self-test')) {
  const good = `<link rel="canonical" href="https://www.finddatatech.cloud/domains/erp/" />
    <link rel="alternate" hreflang="en" href="x" /><link rel="alternate" hreflang="zh" href="y" />
    <meta name="description" content="Explore domain solutions" />`;
  const badInternal = `<link rel="canonical" href="x" /><link rel="alternate" hreflang="en" href="x" /><link rel="alternate" hreflang="zh" href="y" />`;
  const arms = [
    ['合规页绿', domainMetaProblems(good).length === 0],
    ['删 canonical 红', domainMetaProblems(good.replace(/<link[^>]+rel="canonical"[^>]*>/, '')).some((p) => p.includes('canonical=0'))],
    ['注入内部词红', domainMetaProblems(good.replace('Explore domain solutions', 'readiness probe 内部流程')).some((p) => p.includes('内部流程词'))],
    ['internal 缺 noindex 红', domainMetaProblems(badInternal, { internal: true, id: 'yizuo-platform' }).some((p) => p.includes('noindex'))],
  ];
  const bad = arms.filter(([, ok]) => !ok);
  for (const [n, ok] of arms) console.log(ok ? '✓' : '✗', n);
  console.log(`\n${arms.length - bad.length}/${arms.length} 通过`);
  process.exit(bad.length ? 1 : 0);
}

if (problems.length) {
  console.error('✗ 可发现面机检未通过：');
  for (const p of problems) console.error(`  - ${p}`);
  process.exit(1);
}
console.log('✓ 可发现面机检通过（robots / llms.txt / sitemap / 四个 feed 均在产物中且相互指认）');
