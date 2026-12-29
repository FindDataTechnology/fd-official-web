#!/usr/bin/env node
/**
 * /facet-api 同源反代的本地回归：
 * - 起一个桩 FACET 上游和预览服务，确认 /facet-api/abilities 被改写到 /api/abilities；
 * - 确认只放开 GET/HEAD /api/abilities（其他路径 403、其他方法 405）；
 * - 确认静态页仍可访问、上游不可达返回 502 而不是伪造快照。
 *
 * 线上对应配置是 fd-infra-deploy/edge/Caddyfile 的 www 站点 /facet-api/* 段。
 */
import fs from 'node:fs';
import http from 'node:http';
import os from 'node:os';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const previewScript = path.join(root, 'scripts/preview-with-facet-proxy.mjs');
const failures = [];
const check = (cond, msg) => { if (!cond) failures.push(msg); };

const payload = {
  schema: 'ability-catalog/2',
  count: 2,
  abilities: [
    { id: 'a1', name: '能力一' },
    { id: 'a2', name: '能力二' },
  ],
};
const seen = [];
const upstream = http.createServer((req, res) => {
  seen.push({ method: req.method, url: req.url });
  if (req.url === '/api/abilities') {
    res.writeHead(200, { 'content-type': 'application/json; charset=utf-8' });
    res.end(JSON.stringify(payload));
    return;
  }
  res.writeHead(404, { 'content-type': 'application/json' });
  res.end(JSON.stringify({ error: 'not_found' }));
});

const tempRoot = fs.mkdtempSync(path.join(os.tmpdir(), 'facet-proxy-check-'));
fs.writeFileSync(path.join(tempRoot, 'index.html'), '<!doctype html><title>preview</title><script>fetch("/facet-api/abilities")</script>');

const listen = (server) => new Promise((resolve) => server.listen(0, '127.0.0.1', () => resolve(server.address().port)));
let child;
let proxyPort;
try {
  const upstreamPort = await listen(upstream);
  child = spawn(process.execPath, [previewScript], {
    env: {
      ...process.env,
      HOST: '127.0.0.1',
      PORT: '0',
      PREVIEW_ROOT: tempRoot,
      FACET_API_ORIGIN: `http://127.0.0.1:${upstreamPort}`,
    },
    stdio: ['ignore', 'pipe', 'pipe'],
  });
  let logs = '';
  proxyPort = await new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error(`preview 启动超时：${logs}`)), 5000);
    const onData = (chunk) => {
      logs += String(chunk);
      const m = logs.match(/preview: http:\/\/127\.0\.0\.1:(\d+)\//);
      if (m) {
        clearTimeout(timer);
        resolve(Number(m[1]));
      }
    };
    child.stdout.on('data', onData);
    child.stderr.on('data', onData);
    child.on('exit', (code) => reject(new Error(`preview 提前退出（${code}）：${logs}`)));
  });

  const base = `http://127.0.0.1:${proxyPort}`;
  const home = await fetch(`${base}/`);
  check(home.status === 200, `/ 应返回 200，实际 ${home.status}`);
  check((await home.text()).includes('/facet-api/abilities'), '静态首页未引用 /facet-api/abilities');

  const ok = await fetch(`${base}/facet-api/abilities`, { headers: { accept: 'application/json' } });
  check(ok.status === 200, `/facet-api/abilities 应返回 200，实际 ${ok.status}`);
  const body = await ok.json();
  check(body.count === 2 && body.schema === 'ability-catalog/2', '/facet-api/abilities 未透传上游 JSON');
  check(ok.headers.get('cache-control') === 'no-store', '反代响应缺少 cache-control: no-store');
  check(seen.some((r) => r.url === '/api/abilities'), `上游未收到 /api/abilities，实际 ${JSON.stringify(seen)}`);

  const head = await fetch(`${base}/facet-api/abilities`, { method: 'HEAD' });
  check(head.status === 200 && (await head.text()) === '', 'HEAD /facet-api/abilities 应为 200 且无 body');

  const post = await fetch(`${base}/facet-api/abilities`, { method: 'POST' });
  check(post.status === 405, `POST /facet-api/abilities 应返回 405，实际 ${post.status}`);

  const forbidden = await fetch(`${base}/facet-api/abilities/../health`);
  check([403, 404].includes(forbidden.status), `非白名单 /facet-api 路径应拒绝，实际 ${forbidden.status}`);

  const unknown = await fetch(`${base}/facet-api/other`);
  check(unknown.status === 403, `非白名单 /facet-api/other 应返回 403，实际 ${unknown.status}`);

  upstream.closeAllConnections?.();
  await new Promise((resolve) => upstream.close(resolve));
  const down = await fetch(`${base}/facet-api/abilities`);
  check(down.status === 502, `上游不可达应返回 502，实际 ${down.status}`);
} catch (err) {
  failures.push(String(err?.stack || err));
} finally {
  if (child) child.kill('SIGTERM');
  if (upstream.listening) upstream.close();
  fs.rmSync(tempRoot, { recursive: true, force: true });
}

if (failures.length) {
  console.error(`✗ /facet-api 反代检查失败（${failures.length} 项）：`);
  for (const f of failures) console.error(`  - ${f}`);
  process.exit(1);
}
console.log('✓ /facet-api 反代检查通过（GET/HEAD /api/abilities 透传 · 其他路径 403 · 其他方法 405 · no-store）');