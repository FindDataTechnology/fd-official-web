#!/usr/bin/env node
// check-tutorials.mjs — source check for src/data/tutorials-v1.json.
//
// The canonical tutorial surface (/tutorials, /zh/tutorials, detail pages,
// /tutorials.json and sitemap.xml) all read this single file. This check runs
// before astro build so a malformed entry fails early instead of publishing a
// dead viewing link or a transcript-less "published" film.

import { readFileSync } from 'node:fs';

const FILE = 'src/data/tutorials-v1.json';
const problems = [];
const fail = (msg) => problems.push(msg);
const isText = (v) => typeof v === 'string' && v.trim().length > 0;
const isDate = (v) => typeof v === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(v);
const isHttps = (v) => typeof v === 'string' && /^https:\/\//.test(v);

let data;
try {
  data = JSON.parse(readFileSync(FILE, 'utf8'));
} catch (err) {
  console.error(`✗ 无法读取 ${FILE}: ${err.message}`);
  process.exit(1);
}

if (data.schema !== 'finddata-tutorials/1') fail(`schema=${data.schema}，期望 finddata-tutorials/1`);
if (!isDate(data.updated)) fail('updated 不是 YYYY-MM-DD');
for (const loc of ['zh', 'en']) {
  if (!isText(data.releaseNote?.[loc])) fail(`releaseNote.${loc} 为空`);
}
if (!isHttps(data.repository)) fail('repository 必须是 https URL');
if (!Array.isArray(data.items) || data.items.length === 0) fail('items 为空');

const ids = new Set();
const slugs = new Set();
const orders = new Set();
let published = 0;
let upcoming = 0;

for (const item of data.items ?? []) {
  const tag = item.id || '(no id)';
  if (!isText(item.id)) fail(`${tag}: 缺 id`);
  if (ids.has(item.id)) fail(`${tag}: id 重复`);
  ids.add(item.id);

  if (!isText(item.slug) || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(item.slug)) {
    fail(`${tag}: slug 不是 kebab-case`);
  } else if (slugs.has(item.slug)) fail(`${tag}: slug 重复`);
  else slugs.add(item.slug);

  if (!Number.isInteger(item.order) || item.order < 1) fail(`${tag}: order 非法`);
  if (orders.has(item.order)) fail(`${tag}: order 重复`);
  orders.add(item.order);

  if (!['core', 'domain'].includes(item.series)) fail(`${tag}: series 非法`);
  if (!['published', 'in-production'].includes(item.status)) fail(`${tag}: status 非法`);
  if (!Number.isFinite(item.durationSec) || item.durationSec <= 0) fail(`${tag}: durationSec 非法`);
  if (!/^\d+:\d{2}$/.test(item.duration || '')) fail(`${tag}: duration 格式应为 m:ss`);

  for (const loc of ['zh', 'en']) {
    for (const field of ['title', 'summary', 'badge', 'evidenceBoundary']) {
      if (!isText(item[field]?.[loc])) fail(`${tag}: ${field}.${loc} 为空`);
    }
  }

  const platforms = item.platforms ?? {};
  if (item.status === 'published') {
    published += 1;
    if (!isDate(item.publishedAt)) fail(`${tag}: published 缺合法 publishedAt`);
    const bili = platforms.bilibili;
    if (!bili || !isHttps(bili.url) || !/bilibili\.com\/video\/BV/.test(bili.url)) {
      fail(`${tag}: published 缺合法 B站链接`);
    } else {
      if (!isText(bili.bvid) || !bili.url.includes(bili.bvid)) fail(`${tag}: B站 bvid 与 URL 不一致`);
    }
    if (!platforms.weibo || !isHttps(platforms.weibo.url)) fail(`${tag}: published 缺合法微博链接`);
    if (!Array.isArray(item.chapters) || item.chapters.length === 0) fail(`${tag}: published 无章节`);
    let prev = -1;
    const chapterIds = new Set();
    for (const ch of item.chapters ?? []) {
      if (!isText(ch.id) || chapterIds.has(ch.id)) fail(`${tag}: chapter id 缺失或重复`);
      chapterIds.add(ch.id);
      if (!isText(ch.time) || !/^\d+:\d{2}$/.test(ch.time)) fail(`${tag}/${ch.id}: time 非法`);
      if (!Number.isFinite(ch.start) || ch.start < 0) fail(`${tag}/${ch.id}: start 非法`);
      if (ch.start < prev - 0.001) fail(`${tag}/${ch.id}: start 倒退`);
      if (ch.start >= item.durationSec + 1) fail(`${tag}/${ch.id}: start 超过时长`);
      prev = ch.start;
      for (const loc of ['zh', 'en']) {
        if (!isText(ch.title?.[loc])) fail(`${tag}/${ch.id}: title.${loc} 为空`);
      }
      if (!Array.isArray(ch.paragraphs) || ch.paragraphs.length === 0 || !ch.paragraphs.every(isText)) {
        fail(`${tag}/${ch.id}: paragraphs 为空或含空段`);
      }
    }
  } else {
    upcoming += 1;
    if (platforms.bilibili?.url || platforms.weibo?.url) fail(`${tag}: 未发布条不应挂公开平台链接`);
    if (!isText(item.statusNote?.zh) || !isText(item.statusNote?.en)) fail(`${tag}: 未发布条缺 statusNote`);
    if (Array.isArray(item.chapters) && item.chapters.length > 0) fail(`${tag}: 未发布条不应有详情章节`);
  }
}

const serialized = JSON.stringify(data);
for (const banned of ['六大领域', '谦面', '謙面', '萬星', 'Qianmian']) {
  if (serialized.includes(banned)) fail(`发现退役或禁止口径：${banned}`);
}

if (problems.length) {
  console.error('✗ 教程长片数据机检未通过：');
  for (const p of problems) console.error(`  - ${p}`);
  process.exit(1);
}
console.log(
  `✓ 教程长片数据机检通过（${data.items.length} 项：${published} 已发布 / ${upcoming} 待发布；slug / order / 平台链接 / 章节文稿 / 口径唯一）`,
);
