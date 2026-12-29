// @ts-check
import { defineConfig } from 'astro/config';
import node from '@astrojs/node';

// https://astro.build/config
export default defineConfig({
  // CMS-driven routes render on demand (serve-*-at-runtime): editing a ·update·
  // or a Xingyan entry is live on refresh, no full rebuild. Everything else
  // (products/domains/static pages) stays prerendered. The node adapter only
  // serves the non-prerendered routes; the deploy serves dist/ statically and
  // reverse-proxies the CMS paths to this server.
  adapter: node({ mode: 'standalone' }),
  // ponytail: site feeds canonical/sitemap URLs; live post-HTTPS domain (cutover 2026-08-21)
  site: 'https://www.finddatatech.cloud',
  // EdgeOne can 522 on fresh external asset misses and holds HTML longer than
  // origin max-age; inline CSS makes each HTML self-contained so a stale/failed
  // hashed CSS request can never leave a page unstyled.
  build: { inlineStylesheets: 'always' },
  i18n: {
    locales: ['en', 'zh'],
    defaultLocale: 'en',
  },
  // Legacy catalog URLs → /products. The dynamic /apps/[slug] redirects live
  // as meta-refresh stub pages under src/pages/apps/[slug].astro instead:
  // this Astro version's config redirects take no `paths` for static output.
  redirects: {
    '/apps': '/products',
    '/zh/apps': '/zh/products',
    // Old four-line tabs → the five-line structure (five-product-lines-rebrand):
    // data split into wire (MCP/ontology) + facet (DAAS), token folded into
    // constellation.
    '/products/data': '/products/wire',
    '/products/legal': '/products/lex',
    '/products/paas': '/products/base',
    '/products/token': '/products/constellation',
    '/zh/products/data': '/zh/products/wire',
    '/zh/products/legal': '/zh/products/lex',
    '/zh/products/paas': '/zh/products/base',
    '/zh/products/token': '/zh/products/constellation',
  },
});

