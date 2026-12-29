#!/usr/bin/env node
/**
 * 官网 /domains 网格的「待复测」筛选必须真的装得下过期领域。
 *
 * 反面判据（本闸存在的理由）：曾经 DomainGrid 只读 `status.kind` 来算卡片状态，
 * 而 `status.kind` 只有 available/internal，过期事实记在 `evidence.checked_at`，
 * 于是「待复测」按钮永远筛出 0 张卡、每张卡都显示"现在能试"。本闸同时算两种口径：
 * - 证据口径（cardEvidenceState）：stale > 0 才算绿
 * - 旧口径（只看 status.kind）：stale == 0 → 证明这条断言会在回归时真的变红
 *
 * 用法：node scripts/check-domains-grid-freshness.mjs [--json]
 */
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { cardEvidenceState } from '../src/lib/evidenceFilter.ts';

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = join(HERE, '..');
const payload = JSON.parse(readFileSync(join(ROOT, 'src/data/domains.json'), 'utf8'));
const grid = readFileSync(join(ROOT, 'src/components/DomainGrid.astro'), 'utf8');

const nowMs = Date.now();
const byEvidence = {};
const byStatusOnly = {};
for (const d of payload.domains) {
  const k = cardEvidenceState(d, nowMs);
  byEvidence[k] = (byEvidence[k] ?? 0) + 1;
  const kind = d?.status?.kind ?? 'internal';
  const access = d?.access ?? 'login';
  const legacy = kind === 'available' ? (access === 'public' ? 'available' : 'login') : kind === 'stale' ? 'stale' : 'internal';
  byStatusOnly[legacy] = (byStatusOnly[legacy] ?? 0) + 1;
}

const problems = [];
if ((byEvidence.stale ?? 0) === 0) problems.push('证据口径 stale=0：过期领域没有落进「待复测」筛选');
if ((byStatusOnly.stale ?? 0) !== 0) problems.push(`旧口径 stale=${byStatusOnly.stale}：反面判据不再触发，本闸失去意义`);
if (!/data-filter="stale"/.test(grid)) problems.push('DomainGrid 缺 data-filter="stale" 按钮');
if (!/cardEvidenceState/.test(grid)) problems.push('DomainGrid 未使用 cardEvidenceState（只读 status.kind 会恒空）');
if (!/snapshot-note/.test(grid)) problems.push('DomainGrid 缺构建时快照行 snapshot-note');

const out = { domains: payload.domains.length, by_evidence: byEvidence, by_status_only: byStatusOnly, problems };
if (process.argv.includes('--json')) console.log(JSON.stringify(out, null, 1));
else if (problems.length) {
  console.error('✗ ' + problems.join(' / '));
} else {
  console.log(`✓ 网格「待复测」筛得住 ${byEvidence.stale} 个过期领域（旧口径 ${byStatusOnly.stale}，反面判据有效）`);
}
process.exit(problems.length ? 1 : 0);
