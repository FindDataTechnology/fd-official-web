## Development

When starting the dev server, use background mode:

```
astro dev --background
```

Manage the background server with `astro dev stop`, `astro dev status`, and `astro dev logs`.

## Documentation

Full documentation: https://docs.astro.build

Consult these guides before working on related tasks:

- [Adding pages, dynamic routes, or middleware](https://docs.astro.build/en/guides/routing/)
- [Working with Astro components](https://docs.astro.build/en/basics/astro-components/)
- [Using React, Vue, Svelte, or other framework components](https://docs.astro.build/en/guides/framework-components/)
- [Adding or managing content](https://docs.astro.build/en/guides/content-collections/)
- [Adding styles or using Tailwind](https://docs.astro.build/en/guides/styling/)
- [Supporting multiple languages](https://docs.astro.build/en/guides/internationalization/)

## Tide 工作包（本地长期迭代）

- 每个 Tide 工作包都在独立 worktree 中执行；不要在共享主树改代码，也不要 push 或部署。
- 统一验证入口：`bash scripts/tide-verify.sh`（如缺 `node_modules` 会软链到本机已安装依赖，然后执行 `npx astro build && npm run presentation:check`）。
- 不要运行完整的 `npm run build` 后提交 `public/data/calibers.json`、`src/data/calibers.json`、`src/data/showcase*.json`、`src/data/repos.json` 等抓取噪声文件；本批验证只需 `astro build + presentation:check`。
- 把验证结论、截图路径与阻塞写进 `docs/` 下的报告；结束时单独一行输出 `SPRINT_RESULT: DONE` 或 `SPRINT_RESULT: BLOCKED`。
