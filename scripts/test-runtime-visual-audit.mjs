// node --test scripts/test-runtime-visual-audit.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import http from 'node:http';
import os from 'node:os';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import {
  VIEWPORTS,
  buildPages,
  evaluateObservation,
  renderReport,
  resolvePlaywright,
  resolveChromiumExecutable,
  findCachedChromium,
} from './check-external-presentation-runtime.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SCRIPT = path.join(ROOT, 'scripts', 'check-external-presentation-runtime.mjs');
const catalog = JSON.parse(fs.readFileSync(path.join(ROOT, 'src/data/solution-catalog.json'), 'utf8'));

const cleanObservation = () => ({
  status: 200,
  scrollWidth: 390,
  clientWidth: 390,
  h1Texts: ['真实标题'],
  pageErrors: [],
  consoleErrors: [],
  screenshotError: '',
  metricsError: '',
});

test('buildPages covers /zh/, /solution/ and 17 LP pages at two viewports', () => {
  const pages = buildPages(catalog);
  assert.equal(catalog.solutions.length, 17);
  assert.equal(pages.length, 19);
  assert.equal(pages[0].url, '/zh/');
  assert.equal(pages[1].url, '/solution/');
  assert.deepEqual(
    pages.slice(2).map((p) => p.url),
    catalog.solutions.map((s) => `/zh/lp/${s.id}/`),
  );
  assert.deepEqual(
    VIEWPORTS.map((v) => [v.width, v.height]),
    [
      [1440, 900],
      [390, 844],
    ],
  );
});

test('evaluateObservation passes a clean page and flags every acceptance failure mode', () => {
  assert.deepEqual(evaluateObservation(cleanObservation()), { passed: true, issues: [] });

  const overflow = evaluateObservation({ ...cleanObservation(), scrollWidth: 401 });
  assert.equal(overflow.passed, false);
  assert.match(overflow.issues.join(' '), /横向溢出 11px（scrollWidth=401 > clientWidth=390）/);

  const emptyH1 = evaluateObservation({ ...cleanObservation(), h1Texts: [] });
  assert.equal(emptyH1.passed, false);
  assert.match(emptyH1.issues.join(' '), /空 h1/);

  const pageError = evaluateObservation({ ...cleanObservation(), pageErrors: ['boom is not defined'] });
  assert.equal(pageError.passed, false);
  assert.match(pageError.issues.join(' '), /pageerror 1 条：boom is not defined/);

  const consoleError = evaluateObservation({ ...cleanObservation(), consoleErrors: ['Failed to load resource'] });
  assert.equal(consoleError.passed, false);
  assert.match(consoleError.issues.join(' '), /console\.error 1 条：Failed to load resource/);

  const badStatus = evaluateObservation({ ...cleanObservation(), status: 404 });
  assert.equal(badStatus.passed, false);
  assert.match(badStatus.issues.join(' '), /HTTP 404/);

  const noMetrics = evaluateObservation({ ...cleanObservation(), metricsError: 'Target closed' });
  assert.equal(noMetrics.passed, false);
  assert.match(noMetrics.issues.join(' '), /无法读取页面度量：Target closed/);
});

test('renderReport lists 19 pages × 2 viewports = 38 records with screenshots and 已修复/阻塞 statuses', () => {
  const records = [];
  for (const vp of VIEWPORTS) {
    for (const p of buildPages(catalog)) {
      records.push({
        viewportId: vp.id,
        viewportLabel: vp.label,
        label: p.label,
        slug: p.slug,
        url: p.url,
        status: 200,
        scrollWidth: vp.width,
        clientWidth: vp.width,
        h1Texts: ['标题'],
        pageErrors: [],
        consoleErrors: [],
        screenshotPath: `docs/evidence/external-presentation-runtime/${vp.id}/${p.slug}.jpg`,
        passed: true,
        issues: [],
      });
    }
  }
  const clean = renderReport({ records, meta: { generatedAt: new Date('2026-12-30T00:00:00Z'), playwrightVersion: '1.0.0' } });
  assert.equal((clean.match(/^\| \d+ \|/gm) ?? []).length, 38);
  assert.match(clean, /38\/38 条记录通过/);
  assert.match(clean, /已修复/);
  assert.match(clean, /desktop-1440\/home-zh\.jpg/);
  assert.match(clean, /mobile-390\/lp-ecommerce\.jpg/);

  const failed = structuredClone(records);
  failed[3] = {
    ...failed[3],
    scrollWidth: 392,
    passed: false,
    issues: ['横向溢出 2px（scrollWidth=392 > clientWidth=390）'],
  };
  const blocked = renderReport({ records: failed, meta: { generatedAt: new Date('2026-12-30T00:00:00Z') } });
  assert.match(blocked, /37\/38 条记录通过，1 条未通过/);
  assert.match(blocked, /BLOCKED-01/);
  assert.match(blocked, /未通过运行时巡检 \| 阻塞 \|/);
});

test('resolvePlaywright returns module + version, or null when no candidate loads', () => {
  const fakeDir = fs.mkdtempSync(path.join(os.tmpdir(), 'pkt003-pw-'));
  fs.writeFileSync(path.join(fakeDir, 'package.json'), JSON.stringify({ name: 'playwright', version: '9.8.7' }));
  const fakePlaywright = { chromium: { executablePath: () => '' } };
  const candidate = '/fake/playwright';
  const ok = resolvePlaywright({
    candidates: ['/missing/playwright', candidate],
    load: (c) => {
      if (c !== candidate) throw new Error('not found');
      return { playwright: fakePlaywright, modulePath: fakeDir };
    },
  });
  assert.equal(ok.version, '9.8.7');
  assert.equal(ok.playwright, fakePlaywright);
  assert.equal(resolvePlaywright({ candidates: ['/none'], load: () => { throw new Error('nope'); } }), null);
});

test('findCachedChromium finds downloaded headless shell and returns null for empty cache', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'pkt003-chromium-'));
  assert.equal(findCachedChromium(dir), null);
  const bin = path.join(dir, 'chromium_headless_shell-1248', 'chrome-headless-shell-mac-arm64', 'chrome-headless-shell');
  fs.mkdirSync(path.dirname(bin), { recursive: true });
  fs.writeFileSync(bin, 'fake');
  assert.equal(findCachedChromium(dir), bin);
});

test('CLI BLOCKED: missing dist build exits 2 with explicit BLOCKED message', async () => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'pkt003-runtime-nodist-'));
  try {
    const scriptsDir = path.join(tmp, 'scripts');
    fs.mkdirSync(scriptsDir, { recursive: true });
    const copied = path.join(scriptsDir, 'check-external-presentation-runtime.mjs');
    fs.copyFileSync(SCRIPT, copied);
    const result = await new Promise((resolve) => {
      const child = spawn(process.execPath, [copied], { cwd: tmp, stdio: ['ignore', 'pipe', 'pipe'] });
      let stdout = '';
      let stderr = '';
      child.stdout.on('data', (d) => (stdout += String(d)));
      child.stderr.on('data', (d) => (stderr += String(d)));
      child.on('exit', (code) => resolve({ code, stdout, stderr }));
    });
    assert.equal(result.code, 2);
    assert.match(result.stderr, /BLOCKED: 缺少本地构建产物/);
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
});

const runtime = (() => {
  const pw = resolvePlaywright();
  if (!pw) return null;
  const executablePath = resolveChromiumExecutable({ playwright: pw.playwright });
  if (!executablePath) return null;
  return { pw, executablePath };
})();

const GOOD_HTML = (extra = '') =>
  `<!doctype html><html lang="zh"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>fixture</title></head><body><main><h1>fixture page</h1><p>ok</p></main>${extra}</body></html>`;

function startFixture(handler) {
  return new Promise((resolve) => {
    const server = http.createServer((req, res) => {
      if (req.url === '/favicon.ico') {
        res.writeHead(204);
        return res.end();
      }
      const body = handler(req.url);
      res.writeHead(body ? 200 : 404, { 'content-type': 'text/html; charset=utf-8' });
      res.end(body || 'not found');
    });
    server.listen(0, '127.0.0.1', () => resolve({ server, base: `http://127.0.0.1:${server.address().port}` }));
  });
}

function runCli(env) {
  return new Promise((resolve) => {
    const child = spawn(process.execPath, [SCRIPT], {
      cwd: ROOT,
      env: { ...process.env, ...env },
      stdio: ['ignore', 'pipe', 'pipe'],
    });
    let stdout = '';
    let stderr = '';
    child.stdout.on('data', (d) => (stdout += String(d)));
    child.stderr.on('data', (d) => (stderr += String(d)));
    child.on('exit', (code) => resolve({ code, stdout, stderr }));
  });
}

test(
  'CLI fixture: clean 19-page preview exits 0 and writes 38 rows + 38 screenshots',
  { skip: runtime ? false : 'Playwright/Chromium 不可用，跳过端到端夹具测试' },
  async () => {
    const { server, base } = await startFixture(() => GOOD_HTML());
    const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'pkt003-runtime-clean-'));
    try {
      const result = await runCli({
        RUNTIME_AUDIT_URL: base,
        RUNTIME_AUDIT_REPORT: path.join(tmp, 'report.md'),
        RUNTIME_AUDIT_SCREENSHOT_DIR: path.join(tmp, 'shots'),
      });
      assert.equal(result.code, 0, `stdout=${result.stdout}\nstderr=${result.stderr}`);
      assert.match(result.stdout, /19 页面 × 2 视口 = 38 条记录/);
      const report = fs.readFileSync(path.join(tmp, 'report.md'), 'utf8');
      assert.equal((report.match(/^\| \d+ \|/gm) ?? []).length, 38);
      assert.match(report, /38\/38 条记录通过/);
      const shots = [];
      for (const vp of VIEWPORTS) {
        const files = fs.readdirSync(path.join(tmp, 'shots', vp.id)).filter((f) => f.endsWith('.jpg'));
        shots.push(...files);
      }
      assert.equal(shots.length, 38);
    } finally {
      server.close();
      fs.rmSync(tmp, { recursive: true, force: true });
    }
  },
);

test(
  'CLI negative probe: overflow / empty h1 / pageerror / console.error each force exit 1 and 阻塞 rows',
  { skip: runtime ? false : 'Playwright/Chromium 不可用，跳过端到端夹具测试' },
  async () => {
    const defects = new Map([
      ['/zh/', '<div style="width:3000px;height:8px"></div>'],
      ['/solution/', '<div><h1>   </h1></div>'],
      ['/zh/lp/bench/', '<script>setTimeout(function(){throw new Error("fixture pageerror")}, 30)</script>'],
      ['/zh/lp/erp/', '<script>console.error("fixture console error")</script>'],
    ]);
    // /solution/ 的正常 h1 保留在 main 里；只把缺陷 h1 换成空标题，避免“有可见 h1”而漏检。
    const handler = (url) => {
      if (url === '/solution/') {
        return '<!doctype html><html lang="zh"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>fixture</title></head><body><main><h1>   </h1><p>ok</p></main></body></html>';
      }
      const extra = defects.get(url) || '';
      return GOOD_HTML(extra);
    };
    const { server, base } = await startFixture(handler);
    const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'pkt003-runtime-bad-'));
    try {
      const result = await runCli({
        RUNTIME_AUDIT_URL: base,
        RUNTIME_AUDIT_REPORT: path.join(tmp, 'report.md'),
        RUNTIME_AUDIT_SCREENSHOT_DIR: path.join(tmp, 'shots'),
      });
      assert.equal(result.code, 1, `stdout=${result.stdout}\nstderr=${result.stderr}`);
      const report = fs.readFileSync(path.join(tmp, 'report.md'), 'utf8');
      assert.equal((report.match(/^\| \d+ \|/gm) ?? []).length, 38);
      assert.match(report, /阻塞/);
      assert.match(report, /BLOCKED-01/);
      assert.match(report, /横向溢出 \d+px（scrollWidth=\d+ > clientWidth=(1440|390)）/);
      assert.match(report, /缺少可见文本的 h1（空 h1）/);
      assert.match(report, /pageerror 1 条：fixture pageerror/);
      assert.match(report, /console\.error 1 条：fixture console error/);
      // 4 个缺陷页 × 2 个视口 = 8 条阻塞记录
      assert.equal((report.match(/未通过运行时巡检 \| 阻塞 \|/g) ?? []).length, 8);
      assert.match(result.stdout, /✗ mobile-390 \/zh\/ HTTP=200/);
      // 缺陷页仍然产出截图（38 条记录都有截图）
      assert.match(report, /截图文件：38\/38 条记录已产出/);
    } finally {
      server.close();
      fs.rmSync(tmp, { recursive: true, force: true });
    }
  },
);