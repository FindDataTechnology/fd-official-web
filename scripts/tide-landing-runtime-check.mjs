#!/usr/bin/env node
// Tide landing page runtime visual check (local only, never deploys).
// Serves dist/client itself, then checks /products/tide/ and /zh/products/tide/
// at 1440x1000 and 390x844 with Playwright-core + Chrome headless shell.
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const DIST = path.join(ROOT, 'dist/client');
const OUT_DIR = path.join(ROOT, 'docs/tide-landing-page');
const PLAYWRIGHT_CORE_PATH =
  process.env.PLAYWRIGHT_CORE_PATH ||
  '/opt/homebrew/lib/node_modules/@playwright/cli/node_modules/playwright-core';
const CHROME_HEADLESS_PATH =
  process.env.CHROME_HEADLESS_PATH ||
  '/Users/chengsishi/Library/Caches/ms-playwright/chromium_headless_shell-1255/chrome-headless-shell-mac-arm64/chrome-headless-shell';

const CHECKS = [
  { name: 'en-1440', route: '/products/tide/', width: 1440, height: 1000, locale: 'en' },
  { name: 'zh-1440', route: '/zh/products/tide/', width: 1440, height: 1000, locale: 'zh' },
  { name: 'en-390', route: '/products/tide/', width: 390, height: 844, locale: 'en' },
  { name: 'zh-390', route: '/zh/products/tide/', width: 390, height: 844, locale: 'zh' },
];

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.ico': 'image/x-icon',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
};

function blocked(reason) {
  console.error(`[BLOCKED] ${reason}`);
  process.exit(2);
}

function loadPlaywright() {
  if (!fs.existsSync(PLAYWRIGHT_CORE_PATH)) {
    blocked(`playwright-core not found at ${PLAYWRIGHT_CORE_PATH} (set PLAYWRIGHT_CORE_PATH)`);
  }
  if (!fs.existsSync(CHROME_HEADLESS_PATH)) {
    blocked(`Chrome headless shell not found at ${CHROME_HEADLESS_PATH} (set CHROME_HEADLESS_PATH)`);
  }
  const require = createRequire(import.meta.url);
  const mod = require(PLAYWRIGHT_CORE_PATH);
  return Promise.resolve(mod.default ?? mod);
}

function startServer() {
  return new Promise((resolve, reject) => {
    const server = http.createServer((req, res) => {
      try {
        const urlPath = decodeURIComponent((req.url || '/').split('?')[0]);
        if (urlPath === '/facet-api/abilities') {
          // Local static preview has no FACET reverse proxy; serve the build
          // snapshot so the Layout live-count script never logs a local 404.
          const snapshotPath = path.join(ROOT, 'src/data/abilities-snapshot.json');
          const body = fs.existsSync(snapshotPath)
            ? fs.readFileSync(snapshotPath, 'utf8')
            : JSON.stringify({ schema: 'ability-catalog/2', count: 0, abilities: [] });
          res.writeHead(200, { 'content-type': 'application/json; charset=utf-8' });
          res.end(req.method === 'HEAD' ? undefined : body);
          return;
        }
        const rel = urlPath.replace(/^\/+/, '');
        let file = path.resolve(DIST, rel);
        if (!file.startsWith(DIST)) {
          res.writeHead(403);
          res.end('Forbidden');
          return;
        }
        if (fs.existsSync(file) && fs.statSync(file).isDirectory()) file = path.join(file, 'index.html');
        if (!fs.existsSync(file) && fs.existsSync(`${file}.html`)) file = `${file}.html`;
        if (!fs.existsSync(file)) {
          res.writeHead(404, { 'content-type': 'text/plain; charset=utf-8' });
          res.end('Not found');
          return;
        }
        const ext = path.extname(file).toLowerCase();
        res.writeHead(200, { 'content-type': MIME[ext] || 'application/octet-stream' });
        fs.createReadStream(file).pipe(res);
      } catch (error) {
        res.writeHead(500, { 'content-type': 'text/plain; charset=utf-8' });
        res.end(String(error?.message || error));
      }
    });
    server.on('error', reject);
    server.listen(0, '127.0.0.1', () => {
      const address = server.address();
      resolve({ server, baseUrl: `http://127.0.0.1:${address.port}` });
    });
  });
}

async function main() {
  if (!fs.existsSync(path.join(DIST, 'products/tide/index.html'))) {
    blocked('dist/client/products/tide/index.html missing; run bash scripts/tide-verify.sh first');
  }
  const { chromium } = await loadPlaywright();
  const { server, baseUrl } = await startServer();
  fs.mkdirSync(OUT_DIR, { recursive: true });

  const browser = await chromium.launch({
    executablePath: CHROME_HEADLESS_PATH,
    headless: true,
    args: ['--no-sandbox', '--disable-dev-shm-usage'],
  });

  const rows = [];
  let failed = false;
  try {
    for (const check of CHECKS) {
      const context = await browser.newContext({
        viewport: { width: check.width, height: check.height },
        deviceScaleFactor: 1,
      });
      const page = await context.newPage();
      // The global site shell injects the third-party Wanxing copilot widget.
      // Its production CORS allowlist does not include ephemeral localhost
      // ports, so stub only that external script for this local visual check.
      await page.route('https://wanxing.finddatatech.cloud/copilot.js', (route) =>
        route.fulfill({
          status: 200,
          contentType: 'text/javascript; charset=utf-8',
          body: '/* local runtime check: third-party copilot widget stubbed */',
        })
      );
      const consoleErrors = [];
      const pageErrors = [];
      page.on('console', (msg) => {
        if (msg.type() === 'error') consoleErrors.push(msg.text());
      });
      page.on('pageerror', (error) => pageErrors.push(String(error?.message || error)));

      const url = `${baseUrl}${check.route}`;
      let status = null;
      try {
        const response = await page.goto(url, { waitUntil: 'networkidle', timeout: 45000 });
        status = response?.status() ?? null;
        await page.waitForTimeout(250);
      } catch (error) {
        pageErrors.push(`navigation failed: ${error.message}`);
      }

      const metrics = await page.evaluate(() => {
        const visible = (el) => {
          if (!el) return false;
          const style = window.getComputedStyle(el);
          const rect = el.getBoundingClientRect();
          return (
            style.display !== 'none' &&
            style.visibility !== 'hidden' &&
            Number(style.opacity || '1') > 0 &&
            rect.width > 0 &&
            rect.height > 0
          );
        };
        const h1s = [...document.querySelectorAll('h1')];
        const h1Texts = h1s.map((el) => (el.textContent || '').replace(/\s+/g, ' ').trim());
        const primaryCta = document.querySelector('[data-testid="tide-primary-cta"]');
        const langSwitch = document.querySelector('[data-testid="tide-lang-switch"]');
        return {
          title: document.title,
          scrollWidth: document.documentElement.scrollWidth,
          clientWidth: document.documentElement.clientWidth,
          overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth,
          h1Count: h1s.length,
          h1Texts,
          h1Visible: h1s.length === 1 && visible(h1s[0]) && h1Texts[0].length > 0,
          primaryCta: primaryCta
            ? {
                visible: visible(primaryCta),
                href: (primaryCta.getAttribute('href') || '').trim(),
                label: (primaryCta.textContent || '').replace(/\s+/g, ' ').trim(),
              }
            : null,
          langSwitch: langSwitch
            ? {
                visible: visible(langSwitch),
                href: (langSwitch.getAttribute('href') || '').trim(),
                label: (langSwitch.textContent || '').replace(/\s+/g, ' ').trim(),
              }
            : null,
          langAttr: document.documentElement.lang || '',
        };
      });

      const shot = path.join(OUT_DIR, `${check.name}.png`);
      try {
        await page.screenshot({ path: shot, fullPage: true });
      } catch (error) {
        pageErrors.push(`screenshot failed: ${error.message}`);
      }

      const expectedAlt = check.locale === 'en' ? '/zh/products/tide/' : '/products/tide/';
      const checks = {
        http200: status === 200,
        noOverflow: metrics.overflow <= 0,
        uniqueVisibleH1: metrics.h1Count === 1 && metrics.h1Visible,
        noConsoleErrors: consoleErrors.length === 0,
        noPageErrors: pageErrors.length === 0,
        ctaVisibleWithHref: Boolean(metrics.primaryCta?.visible && metrics.primaryCta?.href),
        langSwitchVisibleWithHref: Boolean(
          metrics.langSwitch?.visible &&
            metrics.langSwitch?.href &&
            metrics.langSwitch.href.includes(expectedAlt.replace(/\/$/, ''))
        ),
        screenshotNonEmpty: fs.existsSync(shot) && fs.statSync(shot).size > 0,
      };
      const ok = Object.values(checks).every(Boolean);
      if (!ok) failed = true;
      rows.push({
        name: check.name,
        route: check.route,
        url,
        viewport: `${check.width}x${check.height}`,
        status,
        overflow: metrics.overflow,
        scrollWidth: metrics.scrollWidth,
        clientWidth: metrics.clientWidth,
        h1Count: metrics.h1Count,
        h1Text: metrics.h1Texts[0] ?? '',
        h1Visible: metrics.h1Visible,
        consoleErrors,
        pageErrors,
        primaryCta: metrics.primaryCta,
        langSwitch: metrics.langSwitch,
        screenshot: path.relative(ROOT, shot),
        screenshotBytes: fs.existsSync(shot) ? fs.statSync(shot).size : 0,
        checks,
        verdict: ok ? 'PASS' : 'FAIL',
      });
      console.log(
        `[${ok ? 'PASS' : 'FAIL'}] ${check.name} ${check.route} ${check.width}x${check.height} ` +
          `status=${status} overflow=${metrics.overflow}px h1=${metrics.h1Count} ` +
          `consoleErrors=${consoleErrors.length} pageErrors=${pageErrors.length} ` +
          `cta=${metrics.primaryCta?.visible ? 'visible' : 'missing'} ` +
          `lang=${metrics.langSwitch?.visible ? 'visible' : 'missing'}`
      );
      if (!ok) {
        console.error('  checks:', JSON.stringify(checks));
        if (consoleErrors.length) console.error('  consoleErrors:', consoleErrors.slice(0, 5));
        if (pageErrors.length) console.error('  pageErrors:', pageErrors.slice(0, 5));
      }
      await context.close();
    }
  } finally {
    await browser.close();
    await new Promise((resolve) => server.close(resolve));
  }

  const report = {
    generatedAt: new Date().toISOString(),
    localOnly: true,
    deploy: false,
    baseUrl,
    playwrightCorePath: PLAYWRIGHT_CORE_PATH,
    chromeHeadlessPath: CHROME_HEADLESS_PATH,
    verdict: failed ? 'FAIL' : 'PASS',
    rows,
  };
  fs.writeFileSync(path.join(OUT_DIR, 'runtime-check.json'), `${JSON.stringify(report, null, 2)}\n`);
  console.log(`\nRuntime check verdict: ${failed ? 'FAIL' : 'PASS'} (local only; not deployed)`);
  if (failed) process.exit(1);
}

main().catch((error) => {
  console.error(`[FAIL] runtime check crashed: ${error?.stack || error}`);
  process.exit(1);
});