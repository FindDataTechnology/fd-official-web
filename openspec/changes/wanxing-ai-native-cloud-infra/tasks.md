# 任务：wanxing-ai-native-cloud-infra（fd-official-web 文案同步）

- [x] 1.1 `src/content/apps/zh/wanxing.md` + `en/wanxing.md`：frontmatter（name/kind/tagline）与首段改新定位；新增「纳管其他 AI 原生基础设施」节（标注「正在建设」）与边界一节
- [x] 1.2 `src/i18n.ts`：`line.constellation.desc`、`line.base.landing.hero.sub`（zh/en）改新定位
- [x] 1.3 `src/data/line-blurbs.json`：`constellation` blurb（zh/en）改新定位
- [x] 1.4 `public/intro/index.html`：萬星线简介 + 「萬星服务平台」条目改新定位
  - 验证：`node scripts/check-content-integrity.mjs` → `clean — 248 file(s) scanned ... 0 hits`；`node scripts/check-line-blurbs.mjs` → `ok (5 slugs × en/zh)`
- [x] 2.1 站点构建与可发现面校验：`npx astro build` → exit 0（202 页；`dist/zh/products/wanxing/index.html` / `dist/products/wanxing/index.html` 含新定位，产物中无旧定位串）；`node scripts/check-discoverable.mjs` → ✓；`node --test scripts/test-domains-render.mjs` → 7 pass
- [x] 2.2 `openspec validate wanxing-ai-native-cloud-infra --strict` → valid