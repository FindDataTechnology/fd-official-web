// Local-only same-origin content proxy for the /content/* read path
// (serve-xingyan-updates-at-runtime, route b). Thin stand-in for the edge
// Caddy /content block so the SSR/dev setup can be exercised locally without
// opening the CMS to the browser:
//
//   - Whitelist ONLY GET/HEAD to /api/updates* and /api/research-articles*
//     (query string preserved); every other method → 405, other path → 403.
//   - The read-only bearer (`STRAPI_READ_TOKEN`) is injected SERVER-SIDE here;
//     it never reaches the browser, and any client-supplied Authorization
//     header is stripped before the upstream call.
//   - No token in env keeps the legacy anonymous fallback (transition state;
//     online is currently route a-ish anonymous read) — same posture as
//     src/lib/cms-live.ts.
//
// Run (local dev only; NOT part of the production deploy image/scripts):
//   STRAPI_URL=http://127.0.0.1:1337 STRAPI_READ_TOKEN=... node server/content-proxy.mjs
//   (default port 8897; override with PROXY_PORT)
import { createServer } from 'node:http';

const PORT = Number(process.env.PROXY_PORT ?? 8897);
const UPSTREAM = (process.env.STRAPI_URL ?? 'http://127.0.0.1:1337').replace(/\/+$/, '');
const READ_TOKEN = process.env.STRAPI_READ_TOKEN ?? '';

const ALLOWED = ['/api/updates', '/api/research-articles'];

const allowedPath = (pathname) =>
  ALLOWED.some((p) => pathname === p || pathname.startsWith(`${p}/`));

const json = (res, status, body) => {
  res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8' });
  res.end(JSON.stringify(body));
};

createServer(async (req, res) => {
  const url = new URL(req.url ?? '/', `http://${req.headers.host ?? '127.0.0.1'}`);

  if (req.method === 'GET' && url.pathname === '/health') {
    res.writeHead(200);
    return res.end('ok');
  }

  if (req.method !== 'GET' && req.method !== 'HEAD') {
    return json(res, 405, { error: 'method not allowed' });
  }
  if (!allowedPath(url.pathname)) {
    return json(res, 403, { error: 'forbidden' });
  }

  const target = `${UPSTREAM}${url.pathname}${url.search}`;
  try {
    const upstream = await fetch(target, {
      method: req.method,
      headers: {
        accept: 'application/json',
        // Server-side bearer only; drop anything the client sent.
        ...(READ_TOKEN ? { Authorization: `Bearer ${READ_TOKEN}` } : {}),
      },
      signal: AbortSignal.timeout(4000),
    });
    const text = await upstream.text();
    res.writeHead(upstream.status, {
      'Content-Type': upstream.headers.get('content-type') ?? 'application/json',
      // Local proxy mirrors the edge 45s cache policy for parity testing.
      'Cache-Control': 'public, max-age=45',
    });
    res.end(text);
  } catch (err) {
    json(res, 502, { error: `upstream unreachable: ${err?.message ?? err}` });
  }
}).listen(PORT, '127.0.0.1', () => {
  console.log(`content-proxy on 127.0.0.1:${PORT} → ${UPSTREAM} (token ${READ_TOKEN ? 'present' : 'absent'})`);
});
