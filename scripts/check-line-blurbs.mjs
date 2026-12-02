#!/usr/bin/env node
// Canonical five-line blurbs: one sentence per locale, no prices or metrics.
// Usage: node scripts/check-line-blurbs.mjs [--self-test]
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import assert from 'node:assert/strict';

const HERE = dirname(fileURLToPath(import.meta.url));
const SLUGS = ['base', 'lex', 'wire', 'facet', 'constellation'];
const PRICE = /\d|[$¥￥]|\b(?:price|pricing|paid|free|USD|CNY)\b/i;

function check(blurbs) {
  const errors = [];
  for (const slug of SLUGS) {
    if (!blurbs[slug]) {
      errors.push(`missing line: ${slug}`);
      continue;
    }
    for (const lang of ['en', 'zh']) {
      const text = blurbs[slug][lang];
      if (typeof text !== 'string' || !text.trim()) errors.push(`missing ${lang} blurb: ${slug}`);
      else if (PRICE.test(text)) errors.push(`price/metric in ${lang} blurb: ${slug}`);
    }
  }
  for (const slug of Object.keys(blurbs)) if (!SLUGS.includes(slug)) errors.push(`unknown line: ${slug}`);
  return errors;
}

if (process.argv[2] === '--self-test') {
  const real = JSON.parse(readFileSync(join(HERE, '../src/data/line-blurbs.json'), 'utf8'));
  assert.deepEqual(check(real), []);
  const missing = structuredClone(real);
  delete missing.wire.zh;
  assert.ok(check(missing).includes('missing zh blurb: wire'));
  const priced = structuredClone(real);
  priced.lex.en = 'Lex costs $9 per month.';
  assert.ok(check(priced).some((e) => e.startsWith('price/metric in en blurb: lex')));
  console.log('line blurbs self-test ok');
} else {
  const errors = check(JSON.parse(readFileSync(join(HERE, '../src/data/line-blurbs.json'), 'utf8')));
  if (errors.length) {
    console.error(errors.join('\n'));
    process.exit(1);
  }
  console.log('line blurbs ok (5 lines × 2 locales)');
}
