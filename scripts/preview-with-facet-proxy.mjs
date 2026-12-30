#!/usr/bin/env node
/**
 * 本地预览 + /facet-api 反代，复刻线上 www.finddatatech.cloud 的同源链路：
 *   GET /facet-api/abilities  ->  FACET_API_ORIGIN/api/abilities
 *
 * 只放开 GET/HEAD /api/abilities（与 edge Caddyfile 的 allow-list 一致），
 * 其余路径 403、其他方法 405。静态文件来自 dist/client。
 *
 * 用法：
 *   npm run preview:proxy
 *   PORT=8767 FACET_API_ORIGIN=http://127.0.0.1:3155 npm run preview:proxy
 */
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const siteRoot = path.resolve(process.env.PREVIEW_ROOT || path.join(root, 'dist', 'client'));
const port = Number(process.env.PORT || 8767);
const host = process.env.HOST || '127.0.0.1';
const upstream = new URL(process.env.FACET_API_ORIGIN || 'http://127.0.0.1:3155');

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.ico': 'image/x-icon',
  '.xml': 'application/xml; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8',
  '.woff2': 'font/woff2',
};

function sendJson(res, status, body, extraHeaders = {}) {
  const text = JSON.stringify(body);
  res.writeHead(status, {
    'content-type': 'application/json; charset=utf-8',
    'cache-control': 'no-store',
    ...extraHeaders,
  });
  res.end(text);
}

async function proxyFacetApi(req, res, url) {
  if (req.method !== 'GET' && req.method !== 'HEAD') {
    return sendJson(res, 405, { error: 'method_not_allowed' }, { allow: 'GET, HEAD' });
  }
  const stripped = url.pathname.replace(/^\/facet-api(?=\/|$)/, '/api');
  if (stripped !== '/api/abilities') {
    return sendJson(res, 403, { error: 'forbidden' });
  }
  const target = new URL(`${stripped}${url.search}`, upstream);
  try {
    const upstreamRes = await fetch(target, {
      method: req.method,
      headers: { accept: req.headers.accept || 'application/json' },
    });
    const headers = {
      'cache-control': 'no-store',
      'content-type': upstreamRes.headers.get('content-type') || 'application/json; charset=utf-8',
    };
    res.writeHead(upstreamRes.status, headers);
    if (req.method === 'HEAD') return res.end();
    res.end(Buffer.from(await upstreamRes.arrayBuffer()));
  } catch (err) {
    sendJson(res, 502, { error: 'facet_api_unreachable', message: String(err?.message || err) });
  }
}

function resolveStatic(pathname) {
  let decoded;
  try {
    decoded = decodeURIComponent(pathname);
  } catch {
    return null;
  }
  if (decoded.includes('\0')) return null;
  const relative = decoded.replace(/^\/+/, '');
  const candidate = path.resolve(siteRoot, relative);
  if (candidate !== siteRoot && !candidate.startsWith(`${siteRoot}${path.sep}`)) return null;
  for (const p of [candidate, path.join(candidate, 'index.html'), `${candidate}.html`]) {
    try {
      if (fs.statSync(p).isFile()) return p;
    } catch {}
  }
  return null;
}

const server = http.createServer(async (req, res) => {
  let url;
  try {
    url = new URL(req.url || '/', `http://${req.headers.host || '127.0.0.1'}`);
  } catch {
    res.writeHead(400);
    return res.end('bad request');
  }
  if (url.pathname === '/facet-api' || url.pathname.startsWith('/facet-api/')) {
    return proxyFacetApi(req, res, url);
  }
  if (req.method !== 'GET' && req.method !== 'HEAD') {
    res.writeHead(405, { allow: 'GET, HEAD' });
    return res.end('method not allowed');
  }
  const file = resolveStatic(url.pathname);
  if (!file) {
    const notFound = path.join(siteRoot, '404.html');
    if (fs.existsSync(notFound)) {
      res.writeHead(404, { 'content-type': MIME['.html'] });
      if (req.method === 'GET') res.end(fs.readFileSync(notFound));
      else res.end();
      return;
    }
    res.writeHead(404, { 'content-type': 'text/plain; charset=utf-8' });
    return res.end('not found');
  }
  res.writeHead(200, {
    'content-type': MIME[path.extname(file).toLowerCase()] || 'application/octet-stream',
  });
  if (req.method === 'HEAD') return res.end();
  res.end(fs.readFileSync(file));
});

server.listen(port, host, () => {
  const actualPort = server.address().port;
  console.log(`preview: http://${host}:${actualPort}/  (static: ${siteRoot})`);
  console.log(`facet-api proxy: /facet-api/abilities -> ${new URL('/api/abilities', upstream)}`);
});