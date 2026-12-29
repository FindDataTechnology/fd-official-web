#!/usr/bin/env node
// Validate the Tide landing page positioning data and built HTML.
// Usage:
//   node scripts/check-tide-landing.mjs --positioning-only
//   node scripts/check-tide-landing.mjs --dist
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const FORBIDDEN = /萬星|謙面|谦面|18\s*槽位?|全球第一/g;
const EXPECTED_BRAND_PACK = 'finddata-tide@0.1.0';
const EXPECTED_REPO = 'https://github.com/FindDataTechnology/facet-tide';
const REQUIRED_LOCALE_SECTIONS = [
  'meta',
  'hero',
  'nav',
  'why',
  'how',
  'pillars',
  'evidence',
  'quickstart',
  'boundary',
];

function fail(message) {
  console.error(`[FAIL] ${message}`);
  process.exitCode = 1;
}

function pass(message) {
  console.log(`[PASS] ${message}`);
}

function nonEmptyString(value) {
  return typeof value === 'string' && value.trim().length > 0;
}

function decodeHtml(text) {
  return text
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&quot;/gi, '"')
    .replace(/&#39;|&apos;/gi, "'")
    .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n)))
    .replace(/&#x([0-9a-f]+);/gi, (_, n) => String.fromCodePoint(parseInt(n, 16)));
}

function stripTags(html) {
  return decodeHtml(html.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ')).trim();
}

function scanForbidden(label, text) {
  const matches = [...text.matchAll(FORBIDDEN)].map((m) => m[0]);
  if (matches.length > 0) {
    fail(`${label} contains forbidden wording: ${[...new Set(matches)].join(', ')}`);
  } else {
    pass(`${label}: no forbidden wording`);
  }
}

function checkPositioning() {
  const dataPath = path.join(ROOT, 'src/data/tide-landing.json');
  if (!fs.existsSync(dataPath)) {
    fail(`missing positioning data: ${path.relative(ROOT, dataPath)}`);
    return null;
  }
  let data;
  let raw;
  try {
    raw = fs.readFileSync(dataPath, 'utf8');
    data = JSON.parse(raw);
  } catch (error) {
    fail(`invalid JSON in src/data/tide-landing.json: ${error.message}`);
    return null;
  }

  if (data.brandPack !== EXPECTED_BRAND_PACK) {
    fail(`brandPack must equal ${EXPECTED_BRAND_PACK}, got ${JSON.stringify(data.brandPack)}`);
  } else {
    pass(`brandPack = ${EXPECTED_BRAND_PACK}`);
  }

  if (data.repoUrl !== EXPECTED_REPO) {
    fail(`repoUrl must equal ${EXPECTED_REPO}, got ${JSON.stringify(data.repoUrl)}`);
  } else {
    pass(`repoUrl = ${EXPECTED_REPO}`);
  }

  for (const locale of ['en', 'zh']) {
    const copy = data.locales?.[locale];
    if (!copy || typeof copy !== 'object') {
      fail(`locales.${locale} is missing`);
      continue;
    }
    for (const section of REQUIRED_LOCALE_SECTIONS) {
      if (!(section in copy) || copy[section] == null) {
        fail(`locales.${locale}.${section} is missing`);
      }
    }
    const pillars = copy.pillars;
    if (!Array.isArray(pillars) || pillars.length < 2 || pillars.length > 4) {
      fail(`locales.${locale}.pillars must contain 2-4 pillars, got ${Array.isArray(pillars) ? pillars.length : typeof pillars}`);
    } else {
      pillars.forEach((pillar, index) => {
        for (const field of ['title', 'body', 'evidence', 'source']) {
          if (!nonEmptyString(pillar?.[field])) {
            fail(`locales.${locale}.pillars[${index}].${field} must be a non-empty string`);
          }
        }
      });
      if (pillars.every((pillar) => ['title', 'body', 'evidence', 'source'].every((field) => nonEmptyString(pillar?.[field])))) {
        pass(`locales.${locale}: ${REQUIRED_LOCALE_SECTIONS.length} sections, ${pillars.length} pillars complete`);
      }
    }
    if (!nonEmptyString(copy.meta?.title) || !nonEmptyString(copy.meta?.description)) {
      fail(`locales.${locale}.meta.title/description must be non-empty`);
    }
    if (!nonEmptyString(copy.hero?.title) || !nonEmptyString(copy.hero?.claim)) {
      fail(`locales.${locale}.hero.title/claim must be non-empty`);
    }
    if (!nonEmptyString(copy.hero?.primaryCta?.href)) {
      fail(`locales.${locale}.hero.primaryCta.href must be non-empty`);
    }
    if (!Array.isArray(copy.nav) || copy.nav.length === 0) {
      fail(`locales.${locale}.nav must be a non-empty array`);
    }
    if (!nonEmptyString(copy.languageSwitch?.label) || !nonEmptyString(copy.languageSwitch?.ariaLabel)) {
      fail(`locales.${locale}.languageSwitch.label/ariaLabel must be non-empty`);
    }
  }

  scanForbidden('src/data/tide-landing.json', raw);
  return data;
}

function checkDist(data) {
  const routes = {
    en: 'dist/client/products/tide/index.html',
    zh: 'dist/client/zh/products/tide/index.html',
  };
  for (const locale of ['en', 'zh']) {
    const rel = routes[locale];
    const file = path.join(ROOT, rel);
    if (!fs.existsSync(file)) {
      fail(`missing built page: ${rel}`);
      continue;
    }
    const html = fs.readFileSync(file, 'utf8');
    if (html.trim().length === 0) {
      fail(`${rel} is empty`);
      continue;
    }
    pass(`${rel}: exists (${html.length} bytes)`);

    const h1Matches = [...html.matchAll(/<h1\b[^>]*>([\s\S]*?)<\/h1>/gi)];
    if (h1Matches.length !== 1) {
      fail(`${rel}: expected exactly one <h1>, found ${h1Matches.length}`);
    } else {
      const h1Text = stripTags(h1Matches[0][1]);
      if (!h1Text) fail(`${rel}: <h1> is empty`);
      else pass(`${rel}: unique h1 = "${h1Text.slice(0, 80)}"`);
    }

    const other = locale === 'en' ? 'zh' : 'en';
    const otherRoute = data?.routes?.[other] ?? (other === 'zh' ? '/zh/products/tide/' : '/products/tide/');
    const alternates = [...html.matchAll(/<link\b[^>]*rel=["']alternate["'][^>]*>/gi)].map((m) => m[0]);
    const hasAlternate = alternates.some((tag) => {
      const href = tag.match(/href=["']([^"']+)["']/i)?.[1] ?? '';
      const hreflang = tag.match(/hreflang=["']([^"']+)["']/i)?.[1] ?? '';
      return href.includes(otherRoute) || hreflang === other;
    });
    if (!hasAlternate) {
      fail(`${rel}: missing alternate link for ${other} (${otherRoute})`);
    } else {
      pass(`${rel}: alternate link -> ${other} (${otherRoute})`);
    }

    if (!html.includes(EXPECTED_REPO)) {
      fail(`${rel}: missing GitHub repository link ${EXPECTED_REPO}`);
    } else {
      pass(`${rel}: GitHub repository link present`);
    }

    for (const sectionId of ['hero', 'why', 'how-it-works', 'pillars', 'evidence', 'quickstart', 'boundary']) {
      if (!new RegExp(`id=["']${sectionId}["']`).test(html)) {
        fail(`${rel}: missing section #${sectionId}`);
      }
    }

    const copy = data?.locales?.[locale];
    if (copy) {
      const plainHtml = stripTags(html);
      if (!plainHtml.includes(copy.hero.title)) {
        fail(`${rel}: main proposition heading not found in rendered text`);
      } else {
        pass(`${rel}: main proposition heading present`);
      }
      const missingPillars = (copy.pillars ?? []).filter((pillar) => !plainHtml.includes(pillar.title));
      if (missingPillars.length > 0) {
        fail(`${rel}: missing pillar titles: ${missingPillars.map((p) => p.title).join(' | ')}`);
      } else {
        pass(`${rel}: all ${copy.pillars?.length ?? 0} pillar titles present`);
      }
    }

    if (!/data-testid=["']tide-primary-cta["']/.test(html)) {
      fail(`${rel}: primary CTA marker not found`);
    }
    if (!/data-testid=["']tide-lang-switch["']/.test(html)) {
      fail(`${rel}: language switch marker not found`);
    }

    scanForbidden(rel, html);
  }
}

const args = new Set(process.argv.slice(2));
if (!args.has('--positioning-only') && !args.has('--dist')) {
  console.error('Usage: node scripts/check-tide-landing.mjs --positioning-only | --dist');
  process.exit(2);
}
const data = checkPositioning();
if (args.has('--dist')) {
  checkDist(data);
}
if (process.exitCode && process.exitCode !== 0) {
  console.error('Tide landing check: FAIL');
  process.exit(process.exitCode);
}
console.log(`Tide landing check: PASS (${[...args].filter((a) => a.startsWith('--')).join(', ')})`);