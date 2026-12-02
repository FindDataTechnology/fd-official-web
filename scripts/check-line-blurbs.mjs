// Canonical five-line blurbs: exactly five slugs, both languages non-empty,
// no price/usage numerals. Exit 1 names the offending slug; exit 2 = file unreadable.
// 正本：src/data/line-blurbs.json（四处消费者据此，不各写一份）。
import { readFileSync } from 'node:fs';

const SLUGS = ['base', 'lex', 'wire', 'facet', 'constellation'];
const argFile = process.argv.indexOf('--file');
const file = argFile > -1 ? process.argv[argFile + 1] : new URL('../src/data/line-blurbs.json', import.meta.url);

let data;
try {
  data = JSON.parse(readFileSync(file, 'utf8'));
} catch (err) {
  console.error(`LINE-BLURB GATE: cannot read ${file}: ${err.message}`);
  process.exit(2);
}

const bad = [];
const keys = Object.keys(data);
for (const slug of SLUGS) {
  const entry = data[slug];
  if (!entry) { bad.push(`${slug}: missing entry`); continue; }
  for (const lang of ['en', 'zh']) {
    const text = entry[lang];
    if (typeof text !== 'string' || text.trim() === '') bad.push(`${slug}: ${lang} blurb is empty`);
    else if (/[0-9$¥€]|价格|定价|元/.test(text)) bad.push(`${slug}: ${lang} blurb contains a price/usage numeral`);
  }
}
for (const slug of keys) if (!SLUGS.includes(slug)) bad.push(`${slug}: unknown slug`);

if (bad.length) {
  console.error('LINE-BLURB GATE: failed:');
  for (const b of bad) console.error(`  - ${b}`);
  process.exit(1);
}
console.log(`LINE-BLURB GATE: ok (${SLUGS.length} slugs × en/zh)`);
