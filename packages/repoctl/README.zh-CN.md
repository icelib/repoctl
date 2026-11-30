# repoctl

[English](README.md) | 简体中文

`repoctl` 是 repoctl CLI 的推荐安装包。包名为 `repoctl`，主要命令为 `repo`。

## 安装

使用 Node.js 25+ 或找不到 `corepack` 命令时，先运行 `npm install --global corepack@0.36.0`，再运行 `corepack enable`，让 pnpm 使用工作区声明的版本。

```bash
pnpm add -D repoctl
```

## 接入已有工作区

```bash
pnpm exec repo init
pnpm exec repo doctor
pnpm exec repo templates
pnpm exec repo new my-package
pnpm exec repo check
```

生成后的工作区还会提供 `repo:init`、`repo:doctor`、`repo:new` 和 `repo:check` 等无冲突根脚本。

## 常用工作流

```bash
pnpm exec repo doctor --json
pnpm exec repo upgrade --yes
pnpm exec repo new dashboard --template vue-hono --json
pnpm exec repo check --dry-run
pnpm exec repo check --full
pnpm exec repo env support --json --redact --out reports/support.json
```

## fixed 版本组的发布说明

同一 `versioning.fixed` 组中的包会同步升版。只有主包声明 change intent 时，pnpm 为其他同步升版的包生成的 `CHANGELOG.md` 可能只有版本标题。

repoctl 5.8.0 起会在发布 PR 的包数量和版本表中保留这些包，并显示“仅更新版本；未记录该包的独立变更说明。”。主包的功能说明和提交归属不会复制到平台包，磁盘上的 changelog 仍由 pnpm 生成。需要记录平台包的独立改动时，为该包声明 change intent。

若旧版发布 PR 遗漏同步升版的包，在工作区主分支升级工具及锁文件，合并后让发布工作流重新生成 PR：

```bash
pnpm add -Dw repoctl@^5.8.0
```

## 摘要发布说明

Release PR 和 GitHub Release 默认使用摘要模式。它会合并重复的跨包变更，只展示简短摘要并折叠完整说明。需要保留原有逐包格式时，在 `repoctl.config.ts` 中设置 `mode: 'full'`：

```ts
export default {
  commands: {
    release: {
      notes: { mode: 'full' },
    },
  },
}
```

包版本表仍保留每个包及其 changelog 链接。省略 `notes.mode` 时继续使用摘要输出。`mode: 'compact'` 仍作为旧配置别名保留。

## 同步已发布包到 npmmirror

直接调用 HTTP API，无须安装 cnpm。

```bash
pnpm exec repo release sync-npmmirror --all
pnpm exec repo release sync-npmmirror --package repoctl --version 5.8.1
pnpm exec repo release sync-npmmirror --all --dry-run
```

`--all`、`--package <name>`、`--published` 必须三选一。手动命令未指定版本时，以 npm 当前 dist-tag 指向的已发布版本为目标。`--all` 排除私有 workspace 和明确发布到其他 registry 的包；尚未发布到 npm 的包显示为跳过。

自动同步时，在根脚本添加 `"release:sync-npmmirror": "repo release sync-npmmirror --published"`，并在 `commands.release.hooks.afterPublish` 中追加：

```json
{ "script": "release:sync-npmmirror", "continueOnError": true, "idempotent": true }
```

钩子读取 `REPO_RELEASE_PUBLISHED_PACKAGES` 或 `REPO_RELEASE_PUBLISH_SUMMARY`；空列表跳过，缺失或损坏的输入明确失败。追加配置时保留已有钩子。

命令跳过依赖递归同步，等待任务完成后，通过公开镜像 registry 验证目标版本及其当前 dist-tag。请求、重试和等待共用默认 300 秒预算，可通过 `--timeout <seconds>` 调整，并发默认为 2。手动同步失败返回非零退出码并打印补同步命令；GitHub Actions 同时输出 warning 和步骤摘要，上述可选钩子保留已经成功的 npm 发布结果。

## 语言

默认输出英文。使用 `--lang zh-CN` 或 `REPOCTL_LANG=zh-CN` 切换为简体中文。

## 高级 API

`repoctl` 会重新导出 `@icebreakers/monorepo` 的程序化 API，工程配置 wrapper 位于 `repoctl/tooling`。

## 项目链接

- 文档：https://repo.icebreaker.top
- 仓库：https://github.com/icelib/repoctl/tree/main/packages/repoctl
- 问题反馈：https://github.com/icelib/repoctl/issues
