#!/usr/bin/env node
/**
 * 从 FACET 实时注册表刷新官网构建快照 src/data/abilities-snapshot.json。
 *
 * 线上实时链路是 /facet-api/abilities（同源反代到 FACET /api/abilities）；
 * 快照只在脚本/接口不可达时回退展示，所以它不应长期停留在旧的 1 项。
 *
 * 用法：
 *   node scripts/sync-abilities-snapshot.mjs
 *   FACET_API_URL=http://127.0.0.1:3155 node scripts/sync-abilities-snapshot.mjs
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const target = path.join(root, 'src/data/abilities-snapshot.json');
const base = (process.env.FACET_API_URL || 'http://127.0.0.1:3155').replace(/\/$/, '');
const url = `${base}/api/abilities`;

const res = await fetch(url, { headers: { accept: 'application/json' } });
if (!res.ok) {
  console.error(`✗ 拉取 FACET Ability 目录失败：${res.status} ${res.statusText} (${url})`);
  process.exit(1);
}
const catalog = await res.json();
if (catalog.schema !== 'ability-catalog/2' || !Array.isArray(catalog.abilities)) {
  console.error(`✗ FACET 返回格式不是 ability-catalog/2：${url}`);
  process.exit(1);
}

const abilities = catalog.abilities
  .map((a) => ({
    id: String(a.id),
    name: String(a.name ?? a.id),
    domain: a.domain ?? null,
    stableVersion: a.stableVersion ?? a.latestVersion ?? null,
    updatedAt: a.updatedAt ?? null,
  }))
  .sort((a, b) => a.id.localeCompare(b.id));

const snapshot = {
  schema: 'ability-catalog/2',
  syncedAt: new Date().toISOString(),
  count: abilities.length,
  abilities,
};
fs.writeFileSync(target, `${JSON.stringify(snapshot, null, 2)}\n`);
console.log(`✓ 已刷新 Ability 快照：${abilities.length} 项 ← ${url}`);