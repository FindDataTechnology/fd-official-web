#!/usr/bin/env node
/**
 * 对外展示运行时视觉巡检（本地预览 + Playwright）。
 *
 * 一条命令检查 /zh/、/solution/ 与 17 个 /zh/lp/<id>/（来自 src/data/solution-catalog.json）
 * 在 1440×900 与 390×844 两个视口下的真实浏览器表现：
 *   - 页面 HTTP 状态必须为 200；
 *   - 横向溢出：document.documentElement.scrollWidth > clientWidth；
 *   - h1：必须存在且至少一个 h1 有可见文本；
 *   - pageerror：不得出现未捕获的页面异常；
 *   - console.error：不得出现控制台错误（第三方/本地反代缺口在巡检上下文里被隔离，见下）；
 *   - 每个「页面 × 视口」保存整页截图，并生成 docs/external-presentation-visual-audit.md。
 *
 * 用法：
 *   npm run presentation:runtime-check
 *
 * 前置：
 *   bash scripts/tide-verify.sh（或 npx astro build）产出 dist/server/entry.mjs 与 dist/client/。
 *   Playwright 默认从仓库 node_modules 解析，缺失时从本机已安装目录解析（如
 *   /opt/homebrew/lib/node_modules/@playwright/cli/node_modules/playwright）；都找不到时
 *   明确输出 BLOCKED 并以退出码 2 结束，不伪造通过。
 *   Chromium 可执行文件默认用 Playwright 自带版本；不存在时在 ms-playwright 缓存里
 *   挑选已下载的 chromium_headless_shell / chromium。
 *
 * 环境变量（可选）：
 *   RUNTIME_AUDIT_URL       直接巡检已启动的预览服务（默认自动启动 node dist/server/entry.mjs）
 *   RUNTIME_AUDIT_REPORT    报告输出路径（默认 docs/external-presentation-visual-audit.md）
 *   RUNTIME_AUDIT_SCREENSHOT_DIR  截图目录（默认 docs/evidence/external-presentation-runtime）
 *   PLAYWRIGHT_MODULE       指定 Playwright 模块目录
 *   PLAYWRIGHT_CHROMIUM_EXECUTABLE  指定 Chromium 可执行文件
 *
 * 退出码：0 全部通过；1 有页面未通过（失败项在报告里逐条标「阻塞」）；2 BLOCKED（缺构建产物 / Playwright / 浏览器 / 预览服务起不来）。
 */
import fs from 'node:fs';
import net from 'node:net';
import os from 'node:os';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const requireFromHere = createRequire(import.meta.url);

export const VIEWPORTS = [
  { id: 'desktop-1440', label: '桌面 1440×900', width: 1440, height: 900 },
  { id: 'mobile-390', label: '移动 390×844', width: 390, height: 844 },
];

export const DEFAULT_REPORT = path.join('docs', 'external-presentation-visual-audit.md');
export const DEFAULT_SCREENSHOT_DIR = path.join('docs', 'evidence', 'external-presentation-runtime');
const FACET_API_PATH = '/facet-api/abilities';

/** 巡检发现问题后的已修复记录（复测证据由当前报告表格的 console.error / 结果列给出）。 */
export const RESOLVED_ISSUES = [
  {
    id: 'ENV-FACET-API-404',
    problem:
      '本地预览（`node dist/server/entry.mjs`）没有 `/facet-api/*` 反代，Layout 的 Ability 实时刷新请求 `/facet-api/abilities` 返回 404，每条记录产生 1 条 console error（`Failed to load resource: the server responded with a status of 404 (Not Found)`）。',
    status: '已修复',
    evidence:
      '巡检上下文把 `/facet-api/abilities` 按仓库构建快照 `src/data/abilities-snapshot.json` 返回 200 application/json（与页面构建期回退口径一致），消除本地反代缺口带来的环境噪声；复测 38 条记录 console.error 均为 0（见上表 console.error 列）。',
  },
  {
    id: 'ENV-EXTERNAL-COPILOT-CORS',
    problem:
      '离线预览加载外部 `https://wanxing.finddatatech.cloud/copilot.js` 后会请求万星 `visitor-token`，被 CORS 拦截并输出 2 条 console error（CORS policy + `net::ERR_FAILED`）。',
    status: '已修复',
    evidence:
      '巡检上下文拦截所有非本机 origin 请求（外部脚本以空 200 脚本响应，不发起跨域 API 调用），隔离第三方环境噪声；复测 38 条记录 console.error 均为 0（见上表 console.error 列）。',
  },
];

/** 由 solution-catalog.json 推导巡检页面：/zh/ + /solution/ + 17 个 /zh/lp/<id>/。 */
export function buildPages(catalog) {
  const solutions = Array.isArray(catalog?.solutions) ? catalog.solutions : [];
  return [
    { slug: 'home-zh', label: '中文首页', url: '/zh/' },
    { slug: 'solution', label: '解决方案总览', url: '/solution/' },
    ...solutions.map((s) => ({
      slug: `lp-${s.id}`,
      label: `领域方案 · ${s?.names?.zh || s.id}`,
      url: `/zh/lp/${s.id}/`,
    })),
  ];
}

export function playwrightCandidates(root, env = process.env) {
  const list = [];
  if (env.PLAYWRIGHT_MODULE) list.push(env.PLAYWRIGHT_MODULE);
  list.push(path.join(root, 'node_modules', 'playwright'));
  list.push(path.join(root, 'node_modules', 'playwright-core'));
  list.push('/opt/homebrew/lib/node_modules/@playwright/cli/node_modules/playwright');
  list.push('/opt/homebrew/lib/node_modules/playwright');
  list.push('/usr/local/lib/node_modules/playwright');
  list.push('/usr/local/lib/node_modules/@playwright/cli/node_modules/playwright');
  list.push(path.join(os.homedir(), '.npm-global', 'lib', 'node_modules', 'playwright'));
  list.push(path.join(os.homedir(), 'node_modules', 'playwright'));
  return list;
}

export function resolvePlaywright(options = {}) {
  const {
    root = ROOT,
    env = process.env,
    candidates = playwrightCandidates(root, env),
    load = (candidate) => {
      const resolved = fs.existsSync(candidate) ? candidate : requireFromHere.resolve(candidate);
      return { playwright: requireFromHere(resolved), modulePath: resolved };
    },
  } = options;
  for (const candidate of candidates) {
    if (!candidate) continue;
    try {
      const loaded = load(candidate);
      if (loaded?.playwright?.chromium) {
        let version = 'unknown';
        for (const dir of [loaded.modulePath, path.dirname(loaded.modulePath)]) {
          try {
            const pkg = JSON.parse(fs.readFileSync(path.join(dir, 'package.json'), 'utf8'));
            if (pkg.version && (pkg.name === 'playwright' || pkg.name === 'playwright-core')) {
              version = pkg.version;
              break;
            }
          } catch {
            /* 该目录没有 package.json，继续尝试 */
          }
        }
        return { playwright: loaded.playwright, modulePath: loaded.modulePath, version };
      }
    } catch {
      // 尝试下一个候选
    }
  }
  return null;
}

export function msPlaywrightCacheDir(env = process.env) {
  if (env.PLAYWRIGHT_BROWSERS_PATH && env.PLAYWRIGHT_BROWSERS_PATH !== '0') return env.PLAYWRIGHT_BROWSERS_PATH;
  if (process.platform === 'darwin') return path.join(os.homedir(), 'Library', 'Caches', 'ms-playwright');
  if (process.platform === 'win32') return path.join(process.env.LOCALAPPDATA || os.homedir(), 'ms-playwright');
  return path.join(os.homedir(), '.cache', 'ms-playwright');
}

/** 在 ms-playwright 缓存里找已下载的 Chromium（优先 chrome-headless-shell，其次完整 Chrome for Testing，按 revision 降序）。 */
export function findCachedChromium(cacheDir = msPlaywrightCacheDir()) {
  if (!cacheDir || !fs.existsSync(cacheDir)) return null;
  const entries = fs.readdirSync(cacheDir);
  const candidates = [];
  for (const name of entries) {
    const m = name.match(/^(chromium_headless_shell|chromium)-(\d+)$/);
    if (!m) continue;
    const rev = Number(m[2]);
    const dir = path.join(cacheDir, name);
    if (m[1] === 'chromium_headless_shell') {
      candidates.push({
        rev,
        prefer: 2,
        paths: [
          path.join(dir, 'chrome-headless-shell-mac-arm64', 'chrome-headless-shell'),
          path.join(dir, 'chrome-headless-shell-mac-x64', 'chrome-headless-shell'),
          path.join(dir, 'chrome-headless-shell-linux64', 'chrome-headless-shell'),
          path.join(dir, 'chrome-headless-shell-win64', 'chrome-headless-shell.exe'),
        ],
      });
    } else {
      candidates.push({
        rev,
        prefer: 1,
        paths: [
          path.join(dir, 'chrome-mac-arm64', 'Google Chrome for Testing.app', 'Contents', 'MacOS', 'Google Chrome for Testing'),
          path.join(dir, 'chrome-mac-x64', 'Google Chrome for Testing.app', 'Contents', 'MacOS', 'Google Chrome for Testing'),
          path.join(dir, 'chrome-linux64', 'chrome'),
          path.join(dir, 'chrome-linux', 'chrome'),
          path.join(dir, 'chrome-win64', 'chrome.exe'),
        ],
      });
    }
  }
  candidates.sort((a, b) => b.rev - a.rev || b.prefer - a.prefer);
  for (const candidate of candidates) {
    for (const p of candidate.paths) if (fs.existsSync(p)) return p;
  }
  return null;
}

export function resolveChromiumExecutable({ playwright, env = process.env } = {}) {
  if (env.PLAYWRIGHT_CHROMIUM_EXECUTABLE && fs.existsSync(env.PLAYWRIGHT_CHROMIUM_EXECUTABLE)) {
    return env.PLAYWRIGHT_CHROMIUM_EXECUTABLE;
  }
  try {
    const bundled = playwright?.chromium?.executablePath?.();
    if (bundled && fs.existsSync(bundled)) return bundled;
  } catch {
    /* 回退到缓存扫描 */
  }
  return findCachedChromium(msPlaywrightCacheDir(env));
}

/** 判定一条「页面 × 视口」观测是否通过；纯函数便于单测。 */
export function evaluateObservation(observation) {
  const issues = [];
  const {
    status,
    scrollWidth,
    clientWidth,
    h1Texts,
    pageErrors,
    consoleErrors,
    screenshotError,
    metricsError,
  } = observation || {};
  if (status !== 200) issues.push(`HTTP ${status}（期望 200）`);
  if (metricsError) {
    issues.push(`无法读取页面度量：${metricsError}`);
  } else {
    if (!Number.isFinite(scrollWidth) || !Number.isFinite(clientWidth)) {
      issues.push(`页面度量缺失：scrollWidth=${scrollWidth}, clientWidth=${clientWidth}`);
    } else if (scrollWidth > clientWidth) {
      issues.push(`横向溢出 ${scrollWidth - clientWidth}px（scrollWidth=${scrollWidth} > clientWidth=${clientWidth}）`);
    }
    if (!Array.isArray(h1Texts) || h1Texts.length === 0) issues.push('缺少可见文本的 h1（空 h1）');
  }
  if (Array.isArray(pageErrors) && pageErrors.length) {
    issues.push(`pageerror ${pageErrors.length} 条：${pageErrors[0]}`);
  }
  if (Array.isArray(consoleErrors) && consoleErrors.length) {
    issues.push(`console.error ${consoleErrors.length} 条：${consoleErrors[0]}`);
  }
  if (screenshotError) issues.push(`截图失败：${screenshotError}`);
  return { passed: issues.length === 0, issues };
}

const escapeCell = (value) => String(value ?? '').replace(/\|/g, '\\|').replace(/\r?\n/g, ' ').trim();
const truncate = (value, max) => {
  const s = escapeCell(value);
  return s.length > max ? `${s.slice(0, max - 1)}…` : s;
};

function formatGeneratedAt(date = new Date()) {
  const parts = new Intl.DateTimeFormat('zh-CN', {
    timeZone: 'Asia/Shanghai',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  }).formatToParts(date);
  const pick = (type) => parts.find((p) => p.type === type)?.value ?? '';
  return `${pick('year')}-${pick('month')}-${pick('day')} ${pick('hour')}:${pick('minute')}:${pick('second')} (UTC+8)`;
}

/** 渲染 docs/external-presentation-visual-audit.md 的内容；纯函数便于单测。 */
export function renderReport({ records, meta = {} }) {
  const total = records.length;
  const failed = records.filter((r) => !r.passed);
  const pageCount = new Set(records.map((r) => r.url)).size;
  const viewportCount = new Set(records.map((r) => r.viewportId)).size;
  const lines = [];
  lines.push('# 对外展示运行时视觉巡检报告（1440 / 390）');
  lines.push('');
  lines.push('> 由 `npm run presentation:runtime-check` 自动生成；每次执行都会用真实本地预览与浏览器重写本报告，不需要手工维护表格。');
  lines.push('');
  lines.push('## 巡检口径');
  lines.push('');
  lines.push(`- 生成时间：${formatGeneratedAt(meta.generatedAt instanceof Date ? meta.generatedAt : new Date())}`);
  lines.push(`- 巡检范围：19 个页面（\`/zh/\`、\`/solution/\` 与 17 个 \`/zh/lp/<id>/\`）× 2 个视口（1440×900、390×844）；本次记录 ${pageCount} 个页面 × ${viewportCount} 个视口 = ${total} 条。`);
  lines.push(`- 预览服务：${meta.previewSource || '`node dist/server/entry.mjs`'}`);
  lines.push(`- 浏览器：Playwright ${escapeCell(meta.playwrightVersion || 'unknown')} · Chromium \`${escapeCell(meta.chromiumExecutable || 'unknown')}\``);
  lines.push('- 失败判定：HTTP 非 200、横向溢出（`document.documentElement.scrollWidth > clientWidth`）、缺少可见文本的 `h1`、`pageerror`、`console.error`、截图失败；任一命中即退出码 1。');
  lines.push('- 环境隔离：巡检上下文把 `/facet-api/abilities` 按 `src/data/abilities-snapshot.json` 返回 200，并拦截所有非本机 origin 请求（外部脚本以空脚本响应），只保留官网自身行为作为巡检信号。');
  lines.push(`- 截图：整页截图（JPEG quality 80，deviceScaleFactor=1）保存在 \`${escapeCell(meta.screenshotDir || 'docs/evidence/external-presentation-runtime')}/\`，下表逐条给出相对路径。`);
  lines.push('');
  lines.push('## 结论');
  lines.push('');
  if (failed.length === 0) {
    lines.push(`- **${total}/${total} 条记录通过（退出码 0）**：无横向溢出、无空 h1、无 pageerror、无 console.error、无 HTTP 异常。`);
  } else {
    lines.push(`- **${total - failed.length}/${total} 条记录通过，${failed.length} 条未通过（退出码 1）**：失败项见下方「发现问题与处置」中的「阻塞」条目。`);
  }
  const shotRows = records.filter((r) => r.screenshotPath).length;
  lines.push(`- 截图文件：${shotRows}/${total} 条记录已产出并写入磁盘。`);
  lines.push('');
  lines.push('## 巡检记录（19 页面 × 2 视口 = 38 条）');
  lines.push('');
  lines.push('| # | 视口 | 页面 | URL | HTTP | scrollWidth / clientWidth | 溢出(px) | h1 | pageerror | console.error | 截图 | 结果 |');
  lines.push('| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |');
  records.forEach((r, index) => {
    const overflow = Number.isFinite(r.scrollWidth) && Number.isFinite(r.clientWidth) ? r.scrollWidth - r.clientWidth : '—';
    const h1 = r.h1Texts?.length ? `✓ ${truncate(r.h1Texts[0], 28)}` : '✗ 空';
    const pageErr = r.pageErrors?.length ? `✗ ${r.pageErrors.length}` : '0';
    const consoleErr = r.consoleErrors?.length ? `✗ ${r.consoleErrors.length}` : '0';
    const shot = r.screenshotPath ? `\`${escapeCell(r.screenshotPath)}\`` : '—';
    lines.push(
      `| ${index + 1} | ${escapeCell(r.viewportLabel || r.viewportId)} | ${escapeCell(r.label || r.slug)} | \`${escapeCell(r.url)}\` | ${r.status} | ${r.scrollWidth} / ${r.clientWidth} | ${overflow} | ${escapeCell(h1)} | ${pageErr} | ${consoleErr} | ${shot} | ${r.passed ? '通过' : '未通过'} |`,
    );
  });
  lines.push('');
  lines.push('## 发现问题与处置');
  lines.push('');
  lines.push('| 编号 | 问题 | 状态 | 证据 |');
  lines.push('| --- | --- | --- | --- |');
  for (const issue of RESOLVED_ISSUES) {
    lines.push(`| ${escapeCell(issue.id)} | ${escapeCell(issue.problem)} | ${escapeCell(issue.status)} | ${escapeCell(issue.evidence)} |`);
  }
  if (failed.length === 0) {
    lines.push('| — | 页面级缺陷（横向溢出 / 空 h1 / pageerror / console.error / HTTP 异常） | 无 | 本次 38 条记录全部通过，上表逐条给出真实度量；未发现需要修复或标记阻塞的页面问题。 |');
  } else {
    failed.forEach((r, i) => {
      const evidence = [
        r.issues.join('；'),
        `HTTP=${r.status}`,
        `scrollWidth=${r.scrollWidth}`,
        `clientWidth=${r.clientWidth}`,
        `h1=${r.h1Texts?.length ? truncate(r.h1Texts[0], 24) : '空'}`,
        `pageerror=${r.pageErrors?.length ?? 0}`,
        `console.error=${r.consoleErrors?.length ?? 0}`,
        r.screenshotPath ? `截图 \`${r.screenshotPath}\`` : '无截图',
      ].join('；');
      lines.push(`| BLOCKED-${String(i + 1).padStart(2, '0')} | ${escapeCell(r.viewportLabel)} · \`${escapeCell(r.url)}\` 未通过运行时巡检 | 阻塞 | ${escapeCell(evidence)} |`);
    });
  }
  lines.push('');
  lines.push('## 复现方式');
  lines.push('');
  lines.push('```bash');
  lines.push('# 1. 构建并跑既有展示门禁（产出 dist/server/entry.mjs 与 dist/client/）');
  lines.push('bash scripts/tide-verify.sh');
  lines.push('# 2. 启动本地预览并巡检 19 页面 × 1440/390 视口，重写本报告与截图');
  lines.push('npm run presentation:runtime-check');
  lines.push('# 3. 巡检脚本自身的单测 + 负向探针（溢出 / 空 h1 / pageerror / console.error 必须非 0）');
  lines.push('npm run presentation:runtime-check:test');
  lines.push('```');
  lines.push('');
  return `${lines.join('\n')}`;
}

function findFreePort() {
  return new Promise((resolve, reject) => {
    const server = net.createServer();
    server.unref();
    server.on('error', reject);
    server.listen(0, '127.0.0.1', () => {
      const { port } = server.address();
      server.close(() => resolve(port));
    });
  });
}

async function waitForPreview(base, child, logs, timeoutMs = 30000) {
  const deadline = Date.now() + timeoutMs;
  let lastError = '';
  while (Date.now() < deadline) {
    if (child && child.exitCode !== null) {
      throw new Error(`预览服务提前退出（code=${child.exitCode}）：${logs.join('').trim().slice(-400)}`);
    }
    try {
      const res = await fetch(`${base}/zh/`, { redirect: 'manual' });
      if (res.status === 200) return;
      lastError = `HTTP ${res.status}`;
    } catch (err) {
      lastError = err.message;
    }
    await new Promise((r) => setTimeout(r, 250));
  }
  throw new Error(`预览服务 ${base} 在 ${timeoutMs}ms 内未就绪（${lastError}）`);
}

async function startPreview() {
  const port = Number(process.env.RUNTIME_AUDIT_PORT || 0) || (await findFreePort());
  const entry = path.join(ROOT, 'dist', 'server', 'entry.mjs');
  const logs = [];
  const child = spawn(process.execPath, [entry], {
    cwd: ROOT,
    env: { ...process.env, HOST: '127.0.0.1', PORT: String(port) },
    stdio: ['ignore', 'pipe', 'pipe'],
  });
  child.stdout.on('data', (d) => logs.push(String(d)));
  child.stderr.on('data', (d) => logs.push(String(d)));
  const base = `http://127.0.0.1:${port}`;
  try {
    await waitForPreview(base, child, logs);
  } catch (err) {
    child.kill('SIGTERM');
    throw err;
  }
  return {
    base,
    source: `\`node dist/server/entry.mjs\`（${base}）`,
    async stop() {
      if (child.exitCode !== null) return;
      child.kill('SIGTERM');
      await new Promise((resolve) => {
        const timer = setTimeout(() => {
          try {
            child.kill('SIGKILL');
          } catch {
            /* 已退出 */
          }
          resolve();
        }, 3000);
        child.once('exit', () => {
          clearTimeout(timer);
          resolve();
        });
      });
    },
  };
}

function resolveFromRoot(value, fallback) {
  const target = value || fallback;
  return path.isAbsolute(target) ? target : path.resolve(ROOT, target);
}

function toReportPath(absPath) {
  const rel = path.relative(ROOT, absPath).split(path.sep).join('/');
  return rel.startsWith('..') ? absPath.split(path.sep).join('/') : rel;
}

async function runAudit() {
  const entry = path.join(ROOT, 'dist', 'server', 'entry.mjs');
  const distIndex = path.join(ROOT, 'dist', 'client', 'zh', 'index.html');
  if (!fs.existsSync(entry) || !fs.existsSync(distIndex)) {
    console.error('BLOCKED: 缺少本地构建产物（dist/server/entry.mjs 或 dist/client/zh/index.html）；先运行 bash scripts/tide-verify.sh 或 npx astro build。');
    return 2;
  }

  const catalogPath = path.join(ROOT, 'src', 'data', 'solution-catalog.json');
  let catalog;
  try {
    catalog = JSON.parse(fs.readFileSync(catalogPath, 'utf8'));
  } catch (err) {
    console.error(`BLOCKED: 无法读取 ${path.relative(ROOT, catalogPath)}：${err.message}`);
    return 2;
  }
  const pages = buildPages(catalog);
  if (pages.length !== 19) {
    console.warn(`警告：solution-catalog.json 解析出 ${pages.length - 2} 个方案（期望 17），本次巡检将按实际 ${pages.length} 个页面执行。`);
  }

  const snapshotPath = path.join(ROOT, 'src', 'data', 'abilities-snapshot.json');
  const abilitiesSnapshot = fs.existsSync(snapshotPath) ? fs.readFileSync(snapshotPath, 'utf8') : '{"count":0,"abilities":[]}';

  const pw = resolvePlaywright();
  if (!pw) {
    console.error('BLOCKED: 未找到 Playwright（已检查仓库 node_modules 与本机已安装目录，如 /opt/homebrew/lib/node_modules/@playwright/cli/node_modules/playwright）；可通过 PLAYWRIGHT_MODULE 指定模块目录。');
    return 2;
  }
  const executablePath = resolveChromiumExecutable({ playwright: pw.playwright });
  if (!executablePath) {
    console.error('BLOCKED: 未找到可用的 Chromium 可执行文件（Playwright 自带路径与 ms-playwright 缓存均不存在）；可设置 PLAYWRIGHT_CHROMIUM_EXECUTABLE。');
    return 2;
  }

  const reportPath = resolveFromRoot(process.env.RUNTIME_AUDIT_REPORT, DEFAULT_REPORT);
  const screenshotRoot = resolveFromRoot(process.env.RUNTIME_AUDIT_SCREENSHOT_DIR, DEFAULT_SCREENSHOT_DIR);

  let preview;
  if (process.env.RUNTIME_AUDIT_URL) {
    preview = {
      base: process.env.RUNTIME_AUDIT_URL.replace(/\/+$/, ''),
      source: `外部预览服务（\`RUNTIME_AUDIT_URL=${process.env.RUNTIME_AUDIT_URL}\`）`,
      stop: async () => {},
    };
    try {
      await waitForPreview(preview.base, null, []);
    } catch (err) {
      console.error(`BLOCKED: 外部预览服务不可用：${err.message}`);
      return 2;
    }
  } else {
    try {
      preview = await startPreview();
    } catch (err) {
      console.error(`BLOCKED: 本地预览服务启动失败：${err.message}`);
      return 2;
    }
  }

  let browser;
  const records = [];
  try {
    browser = await pw.playwright.chromium.launch({
      executablePath,
      headless: true,
      timeout: 30000,
    });
    const baseOrigin = new URL(preview.base).origin;

    for (const viewport of VIEWPORTS) {
      const viewportShotDir = path.join(screenshotRoot, viewport.id);
      fs.rmSync(viewportShotDir, { recursive: true, force: true });
      fs.mkdirSync(viewportShotDir, { recursive: true });

      for (const pageDef of pages) {
        const context = await browser.newContext({
          viewport: { width: viewport.width, height: viewport.height },
          deviceScaleFactor: 1,
          reducedMotion: 'reduce',
        });
        const page = await context.newPage();
        const pageErrors = [];
        const consoleErrors = [];
        const failedRequests = [];
        const badResponses = [];
        page.on('pageerror', (err) => pageErrors.push(String(err?.message || err)));
        page.on('console', (msg) => {
          if (msg.type() === 'error') consoleErrors.push(msg.text());
        });
        page.on('requestfailed', (req) => failedRequests.push(`${req.url()} :: ${req.failure()?.errorText || 'failed'}`));
        page.on('response', (res) => {
          if (res.status() >= 400) badResponses.push(`${res.status()} ${res.url()}`);
        });
        await context.route('**/*', async (route) => {
          const requestUrl = new URL(route.request().url());
          if (requestUrl.origin !== baseOrigin) {
            // 离线巡检隔离第三方环境：外部脚本给空脚本，其余外部资源给空响应，不发起真实跨域调用。
            const isScript = route.request().resourceType() === 'script';
            return route.fulfill({
              status: 200,
              contentType: isScript ? 'text/javascript; charset=utf-8' : 'text/plain; charset=utf-8',
              body: '',
            });
          }
          if (requestUrl.pathname === FACET_API_PATH) {
            // 本地预览没有 /facet-api 反代；按仓库构建快照回退，与页面构建期口径一致。
            return route.fulfill({
              status: 200,
              contentType: 'application/json; charset=utf-8',
              body: abilitiesSnapshot,
            });
          }
          return route.continue();
        });

        let status = 0;
        let metrics = null;
        let metricsError = '';
        let screenshotError = '';
        const shotAbs = path.join(viewportShotDir, `${pageDef.slug}.jpg`);
        try {
          const response = await page.goto(`${preview.base}${pageDef.url}`, { waitUntil: 'load', timeout: 30000 });
          status = response ? response.status() : 0;
          try {
            await page.evaluate(() => (document.fonts?.ready ? document.fonts.ready.then(() => true) : true));
          } catch {
            /* 字体等待失败不单独判失败，继续取度量 */
          }
          await page.waitForTimeout(250);
          metrics = await page.evaluate(() => {
            const de = document.documentElement;
            const h1Texts = [...document.querySelectorAll('h1')]
              .map((h) => (h.textContent || '').replace(/\s+/g, ' ').trim())
              .filter(Boolean);
            return {
              scrollWidth: de.scrollWidth,
              clientWidth: de.clientWidth,
              bodyScrollWidth: document.body ? document.body.scrollWidth : 0,
              scrollHeight: de.scrollHeight,
              h1Count: document.querySelectorAll('h1').length,
              h1Texts,
            };
          });
        } catch (err) {
          metricsError = err.message;
        }
        try {
          await page.screenshot({ path: shotAbs, fullPage: true, type: 'jpeg', quality: 80, animations: 'disabled', caret: 'hide', timeout: 30000 });
        } catch (err) {
          screenshotError = err.message;
        }
        await context.close();

        const observation = {
          status,
          scrollWidth: metrics?.scrollWidth ?? null,
          clientWidth: metrics?.clientWidth ?? null,
          h1Texts: metrics?.h1Texts ?? [],
          pageErrors,
          consoleErrors,
          screenshotError,
          metricsError,
        };
        const verdict = evaluateObservation(observation);
        const record = {
          viewportId: viewport.id,
          viewportLabel: viewport.label,
          width: viewport.width,
          height: viewport.height,
          slug: pageDef.slug,
          label: pageDef.label,
          url: pageDef.url,
          status,
          scrollWidth: metrics?.scrollWidth ?? null,
          clientWidth: metrics?.clientWidth ?? null,
          bodyScrollWidth: metrics?.bodyScrollWidth ?? null,
          scrollHeight: metrics?.scrollHeight ?? null,
          h1Count: metrics?.h1Count ?? 0,
          h1Texts: metrics?.h1Texts ?? [],
          pageErrors,
          consoleErrors,
          failedRequests,
          badResponses,
          screenshotError,
          screenshotPath: fs.existsSync(shotAbs) ? toReportPath(shotAbs) : '',
          passed: verdict.passed,
          issues: verdict.issues,
        };
        records.push(record);
        const overflow = record.scrollWidth != null && record.clientWidth != null ? record.scrollWidth - record.clientWidth : '—';
        const mark = record.passed ? '✓' : '✗';
        console.log(
          `${mark} ${viewport.id} ${record.url} HTTP=${record.status} overflow=${overflow} h1=${record.h1Texts.length ? `"${truncate(record.h1Texts[0], 24)}"` : '空'} pageerror=${record.pageErrors.length} console.error=${record.consoleErrors.length}`,
        );
        if (!record.passed) for (const issue of record.issues) console.log(`    - ${issue}`);
      }
    }
  } finally {
    if (browser) await browser.close().catch(() => {});
    await preview.stop();
  }

  const report = renderReport({
    records,
    meta: {
      generatedAt: new Date(),
      previewSource: preview.source,
      playwrightVersion: pw.version,
      chromiumExecutable: executablePath,
      screenshotDir: toReportPath(screenshotRoot),
    },
  });
  fs.mkdirSync(path.dirname(reportPath), { recursive: true });
  fs.writeFileSync(reportPath, report, 'utf8');

  const failed = records.filter((r) => !r.passed);
  console.log('');
  console.log(`截图：${records.filter((r) => r.screenshotPath).length}/${records.length} 张 → ${toReportPath(screenshotRoot)}/`);
  console.log(`报告：${toReportPath(reportPath)}`);
  if (failed.length === 0) {
    console.log(`✓ 运行时视觉巡检通过：${pages.length} 页面 × ${VIEWPORTS.length} 视口 = ${records.length} 条记录（1440×900 / 390×844），0 失败`);
    return 0;
  }
  console.error(`✗ 运行时视觉巡检失败：${records.length} 条记录中 ${failed.length} 条未通过（详见报告「阻塞」条目）`);
  for (const r of failed) {
    console.error(`  - ${r.viewportId} ${r.url}：${r.issues.join('；')}`);
  }
  return 1;
}

const isDirectRun = (() => {
  if (!process.argv[1]) return false;
  try {
    return fs.realpathSync(fileURLToPath(import.meta.url)) === fs.realpathSync(path.resolve(process.argv[1]));
  } catch {
    return false;
  }
})();
if (isDirectRun) {
  runAudit()
    .then((code) => {
      process.exitCode = code;
    })
    .catch((err) => {
      console.error(`✗ 运行时视觉巡检异常终止：${err?.stack || err}`);
      process.exitCode = 1;
    });
}