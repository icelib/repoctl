# cf 正式版迁移

`vue-hono` 和 `hono-server` 的 Cloudflare 开发、部署和类型生成使用 `cf@1.1.0`。客户端固定 `@cloudflare/vite-plugin@2.0.3`，服务端由 cf 委托 `wrangler@4.173.1` 完成 Worker 构建和开发。Renovate 将相关工具链变更分组，升级需重跑跨平台验证。

VitePress 正式站和预览站使用 `repo docs deploy` 管理发布记录、构建通道和目标 Worker。该流程继续通过 Wrangler JSONC 配置部署静态资产，见[文档发布流程](../repoctl-site-deployment.md)。

## 跨平台验证

此前固定的 beta 在 Windows 上直接启动带 Node shebang 的 `cf-vite`，客户端冷部署 dry-run 报 `ENOENT`。[cf 1.0 发布说明](https://github.com/cloudflare/cf/releases/tag/cf%401.0.0)记录了修复，使用 tinyexec 在 Windows 上启动 Vite 和 Wrangler 的 Node 委托。

`pnpm test:worker-types` 从发布包生成客户端和服务端，在 CI 的 Linux、macOS、Windows × Node 22/24/26 矩阵执行。它覆盖类型缺失、过期、损坏、配置错误、绑定推导、缓存恢复和失效、冷部署 dry-run、Vue 页面及 API、Hono 的 Worker 和 Node 入口，以及预览上传和回滚的 dry-run。通过结果以 PR 当前提交的检查记录为准。

## 开发与部署

| 能力 | 命令 |
| --- | --- |
| 本地开发 | `pnpm dev` |
| 生产部署 | `pnpm deploy` |
| 上传预览版本 | `pnpm deploy:preview` |
| 离线验证部署 | `pnpm deploy:dry-run` |
| 生成 Worker 类型 | `pnpm cf-typegen` |
| 检查 Worker 类型 | `pnpm cf-typegen:check` |

Worker 名称、兼容设置、绑定、资源路由和可观测性由 `cloudflare.config.ts` 管理。Vue 的开发端口和 host 配置在 `vite.config.ts`，并显式让 Worker 处理 `/api` 和 `/api/*`。Hono 的 Worker 开发端口配置在 `wrangler.config.ts`，独立 Node 入口沿用原有脚本。

Vite 插件在 `.cloudflare/output` 生成部署产物。Turbo 缓存该目录和 `.cloudflare/types`，Git 和发布模板排除这些产物。

## 类型生成

`cf workers types` 生成 `.cloudflare/types/index.d.ts`。预览或生产部署共用该项目配置，声明中的绑定类型由 TypeScript 从配置推导。

cf 暂无等价的 `workers types --check`。模板的只读检查使用与 cf 兼容的 `@cloudflare/config` 和 `@cloudflare/runtime-types` 重新计算完整声明，比较内容时也会检测正文损坏。升级 cf 时需核对声明 API、格式和输出位置。
