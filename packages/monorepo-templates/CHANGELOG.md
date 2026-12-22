# @icebreakers/monorepo-templates

## 3.3.1

### Patch Changes

- 升级稳定版依赖和生成模板工具链，保持提示函数取消 API、图表渲染行为与现有 Node 支持范围兼容。

## 3.3.0

### Minor Changes

- Migrate the Vue + Hono and Hono server templates to the stable Cloudflare cf CLI and typed `cloudflare.config.ts`. Keep read-only Worker type checks, and add scripts for deployment dry runs and preview version uploads. The Hono server uses Wrangler as its build and development delegate.

### Patch Changes

- Allow an explicit `latest` bootstrap for the first stable release of a `0.0.0` workspace package with only prereleases on npm. Keep all other packages and release tags unchanged.

## 3.2.13

### Patch Changes

- Refresh stable workspace and generated tooling dependencies, including patched archive and subprocess handling, and align generated CI with pnpm 12.29.0.

## 3.2.12

### Patch Changes

- 提高生成的 GitHub Actions 工作流在 npm registry 短暂故障时的安装重试能力

## 3.2.11

### Patch Changes

- Refresh compatible dependencies and improve compact release note summaries.

## 3.2.10

### Patch Changes

- 发布更新后的根 workspace 资产，使模板消费者获得与 repoctl 运行时依赖策略一致的 pnpm 配置。

## 3.2.9

### Patch Changes

- Publish catalog dependency updates for Stylelint and Tailwind CSS packages

## 3.2.8

### Patch Changes

- 修复发布模板资产中的 pnpm catalog 依赖解析，确保生成的工作区可以在移除源仓库 catalog 后正常安装。

- Refresh stable dependencies and toolchain pins

## 3.2.7

### Patch Changes

- Refresh stable workspace dependencies and align pnpm 12.21.0 snapshot tooling.

## 3.2.6

### Patch Changes

- 从生成项目的复合命令中移除源仓库专用测试调用，保持脚本定义与调用的过滤规则一致。

- Refresh stable workspace and generated tooling dependencies, review Nimbus 0.20 migrations, and align snapshot workflows with pnpm 12.18.0.

## 3.2.5

### Patch Changes

- 升级核心引擎、代码检查配置和模板的稳定版依赖，同步 Playwright、Storybook 生成器及其工作流版本，保留编译器 API 所需的兼容版本。

- 同步 nightly 日期版本、旧格式切换和发布恢复规则的中英文文档与配置参考。

## 3.2.4

### Patch Changes

- Refresh stable workspace dependencies and packaged template tooling.

## 3.2.3

### Patch Changes

- Refresh published tooling dependencies and project template assets.

## 3.2.2

### Patch Changes

- Publish the reviewed template and documentation input updates in a new template package version.

## 3.2.1

### Patch Changes

- 支持 Stylelint 18，并保留兼容的 SCSS 规则预设。

  同步发布 Tailwind Stylelint 插件与 ESLint 桥接，并为 CLI 保留 Stylelint 17/18 peer 兼容范围。

  修复 ESLint 桥接打包后的 worker 定位，保留多样式块诊断上下文并避免规则名后缀重复，将其公开入口回归纳入根测试。

  文档模板将 Astro 的 cookie 依赖随预渲染入口打包，避免嵌套项目错误加载父项目的旧版依赖。

  CLI 仅在生成 Stylelint 配置时加载样式插件，修复未安装可选 Stylelint peer 时无法导入配置的发布入口回归。

  Nimbus 模板显式提供与 Astro 检查器核心匹配的稳定版 WASM 运行时 peer，避免全新安装后检查器加载失败而静默漏报类型错误。

- Update stable dependencies across the shared tooling, runtime packages, and generated templates.

- Update Cloudflare Workers template tooling to reviewed compatible releases.

  Keep the legacy Astro WASM bridge on a compatible emnapi runtime so generated documentation workspaces report Astro type errors during validation.

## 3.2.0

### Minor Changes

- 新增 `repo release bootstrap` 与受管 Release 工作流的通用单包预览发布入口，复用冻结产物、OIDC、provenance 和隔离消费检查，支持新包及已有包验证 Trusted Publisher 的首次发布。提供不重建、不重新上传的原运行恢复验收，并支持按精确包名筛选 OIDC 审计；同步生成器、命令文档和公开 skill。

## 3.1.4

### Patch Changes

- 修复 nightly 质量阶段共享截止预算，保留上传独立超时并刷新发布模板 artifact Actions

## 3.1.3

### Patch Changes

- Document configurable nightly quality script timeouts and their per-script limits.

- fix(package): 让隔离消费者使用候选 workspace peer，并验证显式的 Vitest 与预期错误入口合同

## 3.1.2

### Patch Changes

- Require release intents reliably when ripgrep is unavailable in source and generated CI workflows.

## 3.1.1

### Patch Changes

- Require frozen native release preparation validation for release-like consumer pull requests instead of trusting branch prefixes.

- 补充可信 PR snapshot 工作流的中英文使用说明、权限边界和恢复流程。

## 3.1.0

### Minor Changes

- Add a lightweight docs-context API and consistent preview/stable origins, crawler policy, preserved search, and cache inputs for Nimbus and VitePress.

  Parse TypeScript declaration files in ambient mode during environment-cache checks, so valid documentation examples do not produce false source warnings.

  Remove empty Wrangler CI name overrides from native documentation deployments so the verified preview or stable Worker name remains effective.

### Patch Changes

- Document doctor diagnostic IDs, grouped file paths and unchanged report semantics.

- Document readiness verification, saved deployment recovery, and actionable deployment reports.

  Clarify that frozen deployment context is supplied to the selected site build and provider, while dependency installation preserves ordinary lifecycle behavior without inherited documentation selection variables.

- Document isolated consumer compiler selection, optional peer integrations and the runtimeAssets package contract.

- Document the managed Cloudflare Workers docs provider and provider-specific deployment targets.

- 保留内部 workspace peer 的兼容范围，并在只读发布计划阶段校验依赖协议。

- Document dependency-aware upgrades and fingerprinted override keep decisions in both documentation languages.

## 3.0.1

### Patch Changes

- Require patched Node.js releases (^22.23.4 || ^24.22.1 || >=26.12.1) following the October 2026 security release. Use Node 24.22.1 LTS by default in generated workflows and containers, and validate all supported runtime lines.

  Refresh non-major tooling and template dependencies, including Astro 7.4.0, and align generated project requirements with its Node.js minimum.

## 3.0.0

### Major Changes

- Replace Husky and lint-staged with native Lefthook jobs in source and generated workspaces. Remove the Husky/lint-staged tooling fields, exported types and configuration factories, and replace the lint-staged init target with lefthook. Default hook upgrades migrate configuration, dependencies and installation scripts together; custom hooks require manual migration. Failed checks block commits while retaining completed fixes and protecting unstaged changes.

### Minor Changes

- Include manual nightly publication in the managed Release workflow, with npm and pkg-pr-new providers and an explicitly configured optional schedule. Keep source-repository schedules and quality policies out of generated projects, and record fresh scaffold workflow baselines for safe managed upgrades.

- 新增与稳定发布快照绑定的文档部署：main 仅更新预览站，正式站等待完整稳定发布，并支持独立文档修正、发布来源检查和可恢复部署。

  升级时允许读取 pnpm 以硬链接安装的模板资产和包元数据，兼容旧升级计划与迁移账本，保留来源内容校验以及对项目配置和写入目标的链接安全检查。

### Patch Changes

- Move canonical documentation links and package homepages to repo.icebreaker.top; separate stable documentation from the unreleased preview site.

  Check catalog dependency values against each package's published source before stable documentation deployment, including build dependencies, while allowing changes to unrelated catalog entries.

  Resolve documentation sites from the upgrade target when using `upgrade --out-dir`, so the destination does not inherit documentation deployment workflows from the calling directory's configuration.

- 更新依赖、共享 lint 配置及项目模板的工具链版本，并同步 GitHub App token action。

- 更新共享 lint、changelog 与项目模板依赖，升级 pnpm 和 Next.js 安全补丁，并保留 React 组件库对 19.3.0 的兼容范围。

- Keep source-only manual PR validation out of managed consumer workflows.

- Keep generated workspaces on automatic PR CI and release-intent workflows while isolating source-repository approval workflows from managed assets.

## 2.3.3

### Patch Changes

- fix(nimbus): review the 0.17 upgrade and guard template migration baselines

## 2.3.2

### Patch Changes

- Split the managed OIDC release workflow into plan, verify, prepare, upload, confirm and finalize steps; avoid setup-node static-token placeholders.

## 2.3.1

### Patch Changes

- Update packaged client and Nimbus template dependencies and the generated workspace pnpm pin to 12.10.1 (#1042).

## 2.3.0

### Minor Changes

- 增加独立的逐包 npm OIDC 核验、脱敏报告与受管工作流入口，说明 trusted publisher 首次发布时限及过期恢复边界。

### Patch Changes

- chore(deps): update all non-major dependencies (#935)

## 2.2.1

### Patch Changes

- 隔离发布验证脚本的控制环境，避免恢复参数污染测试

- 修复 npm 发布确认的延迟可见处理并同步发布文档

## 2.2.0

### Minor Changes

- 新增 react-lib 组件库模板，提供 ESM、公开 props 类型和显式 CSS 出口，保留 React peer 外置，并验证独立 tarball 消费方的类型、样式与交互。

- 新增只读工作区依赖图与 why/impact 查询，支持私有包、workspace 别名、稳定 JSON 和 Mermaid 输出，并诊断缺失或歧义引用。

- Support fixed npm and Git template assets with verified offline caches, explicit asset fetching, reproducible creation plans and recorded remote provenance.

- Add the react-vite application template with React, TypeScript, Vite, interaction tests, shared linting and workspace library consumption. Include it in initial workspace selection and the Web App creation flow.

  Keep generated lint, test and CI commands independent of source repository build and check scripts.

- 新增可解释的 affected 校验计划，按 Git 变更和消费者闭包选择任务，保守处理缺失历史与未解析依赖，并兼容预览和执行报告。

- Add dependency consistency reports and explicit reviewed fix plans with conflict checks and rollback.

- Export affected checks as deterministic GitHub Actions matrices with dependency builds, safe argument arrays, empty-result handling and bounded sharding.

- Add a Next.js App Router template with server and client components, a health route, generated route type checks, Turbo cache boundaries and packaged production browser acceptance.

  Keep Next.js in the shared template catalog, interactive application choices and literal template path API so discovery, previews and creation resolve the same definition.

- Upgrade explicitly selected template instances with retained three-way baselines, persistent unmanaged paths, conflict previews, atomic registry updates and recoverable file transactions.

- Preview and apply safe workspace moves and package renames with dependency aliases, TypeScript path updates, located manual source review, stale-input checks and coordinated file/directory recovery.

  Move registered template instance targets in the same transaction while preserving business edits, source identity, generation parameters and retained baselines for future drift checks and upgrades.

  Allocate independent IDs when a generated project reuses a moved instance's original path, and report committed moves accurately when registry lock cleanup needs attention.

- Register exact template origins and original/rendered baselines after successful creation. Add read-only instance inventory, explicit historical linking with difference previews, guarded relocation and offline baseline reconstruction. Keep instance provenance separate from managed root assets and never execute historical template scripts.

- Add complete read-only upgrade plans with per-file diffs, guarded application and recoverable migrations.

- Inspect pnpm default and named catalogs and migrate reviewed compatible dependency cohorts with coordinated YAML/manifest previews, conflict checks and transactional recovery.

- Share typed template parameters between interactive and JSON inputs, preview conditional files and package entries, and keep sensitive values out of generation reports and provenance.

  Verify historical parameter contracts before linking, reject secret values and unavailable sources, and retain validated nonsensitive defaults for later upgrades.

  参数化创建在工作区移动后可复用原路径，为新实例分配独立 ID，保持敏感文件排除与事务回滚，并支持两份实例各自漂移检查和升级。

### Patch Changes

- 增加公共 API 报告与显式基线更新入口，复用本地 API Extractor 分析构建声明，提供可审核的签名 diff、change intent 建议及带冲突检测和事务恢复的更新计划。

- Add previewable component and Hono route generators for existing workspace packages, with typed parameters, framework checks, conflict protection, structured export edits and transactional rollback.

  Support generation inside moved parameterized packages while retaining independent template instances and sensitive-file exclusions.

- Cancel superseded CI runs for the same pull request so current commits can complete their full verification matrix without obsolete jobs occupying runners.

- Add offline third-party dependency admission policies, explicit exceptions and expiry reminders, reviewed baseline comparison, stable JSON and opt-in doctor checks.

- Validate repoctl-owned configuration before command side effects, explain shared defaults and overrides, and redact sensitive report values. Correct the generated lint-staged repoCommand field.

  Validate public API report settings and keep configuration loading free of filesystem cache writes during read-only commands.

- Add read-only internal dependency cycle and architecture boundary checks, typed rule exceptions, stable diagnostics and opt-in doctor integration.

- Validate doctor configuration through the shared runtime schema and explain workspace-root policy consistently from package directories. Preserve omitted rule selection as all rules and explicit empty selection as none, while validating the full configuration before executing selected doctor checks.

- Add offline doctor checks for runtime versions, manifest/lockfile consistency, and recorded pnpm installation state.

- Document environment cache checks and their read-only scan limits.

- 支持隔离构建与校验 PR/nightly 快照包，使用精确临时版本、独立 tag 和可恢复发布，不改变正式发布状态。

- Add per-package manifest health diagnostics to doctor, with tolerant discovery and stable file/field locations.

- Add previewable, conflict-aware Playwright capabilities for existing Vue and React Vite applications, including headless interaction tests, CI reports and explicit browser setup.

- Preserve snapshot planning's configuration independence through the CLI: do not load or execute repoctl configuration for release snapshot, while ordinary release commands retain strict preflight validation.

- 同步 doctor 规则选择、抑制和安全修复计划的双语命令与配置文档。

- 提供可信默认分支上的 repoctl 根资产升级报告与补丁，以及分离校验和写凭据的官方升级 PR 工作流。

- Allow macOS CI jobs 35 minutes to finish the complete validation matrix and cache cleanup. A macOS Node 22 job completed its 17m27s test step at 24m35s elapsed, then the 25-minute job limit canceled the following packaged Worker check. Preserve Linux and Windows budgets, every verification step, and individual test timeouts.

- Analyze saved Turbo run summaries with task timings, cache outcomes, digested comparison evidence, and a measured dependency critical path without running tasks or modifying caches.

- Add explicit workspace-local Knip checks with native configuration recommendations, severity-preserving reports and reviewed baselines for incremental unused-code and dependency governance.

- Add optional isolated Storybook workspaces with reviewed plans, Vue/React state stories, headless play tests, static builds and unchanged library publication contents.

- 修复 pre-push 使用固定源码目录导致新工作区漏测：按 pnpm 清单动态发现私有和嵌套工作区，保留显式覆盖，并校验删除及跨包重命名的两侧文件。同步中英文校验文档，并兼容 Windows 的 pnpm 命令包装器。

- Document root asset baseline merging and explicit adoption for generated repoctl skill references.

- 支持固定版本的组织预设 npm 包，以纯 JSON 组合配置、模板、能力建议和有独立归属记录的工程资产。配置检查显示分层来源，资产应用提供只读计划、三方合并、冲突检查和事务回滚。

  组织预设精确依赖升级可接入维护 PR 工作流：仅合并已有归属文件，发布阶段按工作流固定策略、提交中的包版本及基线 hash 独立校验，兼容既有 repoctl 维护报告。

  组织预设维护的公共元数据缓存仅用于源码验收，生成项目会排除该工具依赖及相关测试脚本。

- Add read-only peer compatibility reports using development declarations, pnpm catalogs, workspace versions, and supported lockfile evidence.

- Add an opt-in pnpm workspace Dev Container preset with reviewed previews, protected existing configurations, pinned Node/Corepack setup and non-root dependency caching.

- 发布模板时按 YAML 结构移除源码仓库专用 CI 步骤，避免相邻步骤、额外字段或多行命令漏删；复用源码专用脚本分类，防止生成项目调用不存在的打包检查。

- 更新受管 repoctl 技能文档，说明版本化迁移账本、版本来源和中断恢复流程。

- Limit workspace clean to selected packages, preview dependency changes, and reject unsafe paths before deletion.

- Diagnose registered template versions, trustworthy root asset baselines and managed file drift independently, with offline defaults, explicit remote evidence, strict reports and reasoned doctor suppressions.

- 统一根包与私有包的发布 intent 识别和版本预览边界，仅对可发布包校验发布说明；通过已提交账本与第一父提交历史定位首次发布来源，并严格校验恢复时 changelog 的存在性。

- 支持自定义正式发布分支与维护版本线，统一原生版本计划、发布 PR、npm 标签、受管 CI 和原提交恢复的分支映射，并在消费 intent 前检查维护范围。

- Explain retained template origins when removing a generated workspace package, and identify the owning instance when its reserved path prevents a new project from being created.

- Preview and apply safe removal of one workspace package with consumer dependency plans, stale-input checks, bounded reference review, coordinated directory/manifest recovery, and operation locks covering replay checks through rollback and cleanup.

- 文档补充 check 实际执行报告与预览模式的用法和边界。

- Add read-only pnpm installation security diagnostics, version-aware organization expectations, and reviewed additive presets with conflict detection and recovery.

- Add a read-only native pnpm release plan with version reasons, release-note previews, and JSON output before change intents are consumed.

- Add workspace owner queries and explicit CODEOWNERS previews with conflict-checked, atomic managed-block synchronization.

- Unify built-in and custom template discovery across creation, interactive choices, list/detail output and read-only health checks. Resolve template roots relative to the configuration file and report overrides and invalid declarations with configuration locations.

- Allow Ubuntu CI 35 minutes for matrix validation followed by serial packaged consumer checks, preserving Windows and macOS budgets and individual command timeouts.

- Allow the Ubuntu Node 22 CI job 25 minutes to complete all packaged CLI, documentation, React/browser checks and post-job reporting after observed job-level budget exhaustion. Preserve the other platform budgets, every verification step, and individual test timeouts.

- Discover workspace task scripts and locate packages with explicit ambiguity handling and machine-readable output.

- 补充 TypeScript project references 显式同步、手工引用归属与故障恢复文档。

- Allow Windows CI jobs 35 minutes to complete validation and coverage upload after observed exhaustion of the 25-minute job budget. Preserve Linux and macOS budgets, all verification steps, and individual test timeouts.

- Allow Windows CI jobs 35 minutes to finish the full test matrix, packaged Worker validation, and reporting after successful tests exhausted the previous 25-minute budget.

- Preview and prepare isolated Turbo prune build contexts and pinned pnpm deploy production directories with source fingerprints, private-file exclusions, exclusive output publication and recovery.

## 2.1.0

### Minor Changes

- 新增中英双语 Nimbus 文档模板，作为 Docs Site 的默认选择；保留 VitePress，补齐 Astro/MDX 校验与模板分发。

### Patch Changes

- Upgrade the VitePress template to 2.0.0-alpha.20 and preserve Mermaid diagrams through public Markdown and theme APIs. Generate valid FAQ structured data without homepage hydration mismatches. Remove source-only workspace dependencies and acceptance jobs from generated projects so the packaged documentation template installs independently.

## 2.0.7

### Patch Changes

- Preserve the signed GitHub workflow identity for npm provenance while recovering packages and release metadata from their original source commit.

- 修复 none intent 误触发空版本 PR 和阻断发布的问题，按 pnpm 实际发布结果准备版本，并支持从原始提交恢复整批发布。

## 2.0.6

### Patch Changes

- 修复发布中断后跨 runner 丢失 GitHub 元数据和后置 hook 的问题，增加版本来源校验、远端阶段检查点及幂等恢复保护。

## 2.0.5

### Patch Changes

- Support GitHub App authentication for automated release intents and release PRs so their checks run without manual approval. Use the same credential for release Git pushes and API requests, while preserving existing authentication when no App is configured.

## 2.0.4

### Patch Changes

- Preserve partial npm publish progress across retries, confirm registry visibility without re-uploading accepted versions, and retain release diagnostics as CI artifacts. Fixes #912.

- Keep source development profiles out of generated workspaces and build dependencies before starting dev services.

## 2.0.3

### Patch Changes

- Keep generated repoctl workspaces aligned with the source workspace package manager and guide agents to use the latest repoctl create entrypoint.

  Refresh stale local metadata, preserve the complete pnpm version declaration, and enforce it through Corepack and the workspace package-manager policy. Ship the strict npmrc asset under a publishable filename and restore it during creation and upgrades.

## 2.0.2

### Patch Changes

- Update repository links for the move to the icelib GitHub organization and migrate the release workflow to npm trusted publishing. Package names and public APIs are unchanged.

## 2.0.1

### Patch Changes

- chore(deps): update all non-major dependencies (#898)

## 2.0.0

### Major Changes

- Require Node.js 22.13 or newer. These packages no longer advertise Node 18 support.

### Minor Changes

- Give agents a non-interactive create path, a user-facing AGENTS.md, and a repoctl skill that can scaffold a workspace from an empty directory.

### Patch Changes

- Keep Astro, Svelte, and extra Prettier plugins consumer-provided instead of copying them from the workspace root.

- Use Vite native config loader compatible imports in the Vue library template.

- Use a pnpm catalog for duplicated package versions without copying catalog specifiers into generated workspaces.

- Bump lint-staged, UnoCSS, Vite 8.3, wrangler, and packaged template dependencies.

- Drop unused root toolchain leftovers and declare defu and UnoCSS ESLint plugins on the packages that actually use them.

## 1.3.5

### Patch Changes

- Generate Cloudflare Worker declarations before development, builds and type checks; exclude generated types from templates and restore them from task caches.

## 1.3.4

### Patch Changes

- chore(deps): update all non-major dependencies (#874)

- chore(deps): update all non-major dependencies (#876)

## 1.3.3

### Patch Changes

- Update dependencies in the monorepo templates package. (#865)

## 1.3.2

### Patch Changes

- 统一所有公开包的 repoctl 仓库、文档、问题反馈和 npm 首页元数据，移除旧的 dev-configs 标识，并同步双语 README 的项目链接。

## 1.3.1

### Patch Changes

- Ship the repoctl brand assets, favicons, and localized social preview images with the VitePress template.

- Redesign the VitePress template homepage with a task-first layout, real doctor output, and responsive bilingual styling.

## 1.3.0

### Minor Changes

- Remove the retired Netlify deployment asset from managed workspace templates.

### Patch Changes

- 统一 Release workflow 的触发检测，并在质量门禁前校验 workspace 依赖协议。

## 1.2.1

### Patch Changes

- 更新托管 release workflow，固定 Actions 完整 SHA、拉取完整 Git 历史，并清理模板中的仓库专属 versioning 状态。

## 1.2.0

### Minor Changes

- Reposition repoctl as the task-first CLI for pnpm and Turborepo monorepos, add English-default and Simplified Chinese CLI/documentation support, make create-repoctl the canonical workspace creator, and keep compatibility entrypoints working.

## 1.1.0

### Minor Changes

- 迁移到 pnpm 原生 versioning，使用 `pnpm change`、`pnpm version -r`、`pnpm publish -r` 和 lanes 管理版本、变更日志与预发布流程。

### Patch Changes

- 修复 release CI 未向 repoctl 注入 GitHub Actions 原生的 `github.token`，导致 Release PR、tag 和 GitHub Release 编排无法调用 GitHub API。

- 将 GitHub Release 编排下沉到 repoctl，新增统一的 `repo release ci` 入口，并支持旧模板 release workflow 与 Changesets prerelease 状态的一键迁移。

- 修复模板 Vitest 配置在 Vite 原生配置加载器下的路径和扩展名兼容性警告。

## 1.0.15

### Patch Changes

- 🐛 **Stop generated Cloudflare templates from rewriting Worker types during dependency installation, and add an explicit type freshness check to their typecheck scripts.** [`376b346`](https://github.com/sonofmagic/monorepo-template/commit/376b346748a23d2ad2738cc5a45772933d4aac74) by @sonofmagic

- 🐛 **Keep the committed Cloudflare Worker types synchronized with Wrangler updates and add root commands for regenerating or checking both Worker templates.** [#786](https://github.com/sonofmagic/monorepo-template/pull/786) by @renovate

- 🐛 **Isolate browser, Node.js, and Cloudflare Worker type environments in generated client and server templates.** [`6f0e68c`](https://github.com/sonofmagic/monorepo-template/commit/6f0e68c7f33b278b7794af9327dd8b2acfb6f326) by @sonofmagic

- 🐛 **Handle Changesets v3 empty-version runs in repo release commands and update generated release workflows to changesets/action v2.** [`b580b94`](https://github.com/sonofmagic/monorepo-template/commit/b580b94619f8cffc3c482bf17e1f0cdca96106c7) by @sonofmagic

## 1.0.14

### Patch Changes

- 🐛 **deps: upgrade** [`0f2322d`](https://github.com/sonofmagic/monorepo-template/commit/0f2322d8f10e4264697e53ab6b357aab2f8ea452) by @sonofmagic

## 1.0.13

### Patch Changes

- 🐛 **deps: upgrade** [`38f1652`](https://github.com/sonofmagic/monorepo-template/commit/38f1652729cd17c8b86f06b2b30922f25f93ef32) by @sonofmagic

## 1.0.12

### Patch Changes

- 🐛 **deps: upgrade** [`16b22ad`](https://github.com/sonofmagic/monorepo-template/commit/16b22adce6df418aef2af7827cf903fa9a00b2f4) by @sonofmagic

## 1.0.11

### Patch Changes

- 🐛 **修复 Vue 库模板在新版声明文件插件下缺少 `dist/index.d.ts`，导致类型测试和发布类型入口失效的问题。** [#718](https://github.com/sonofmagic/monorepo-template/pull/718) by @renovate
  - 修复 Windows 环境准备发布模板资产时未移除源码仓库专用 release tooling 构建步骤的问题。

## 1.0.10

### Patch Changes

- 🐛 **Remove the source repository's release tooling build step from generated template assets.** [`dd6f262`](https://github.com/sonofmagic/monorepo-template/commit/dd6f2628e70ee5af5e6d8caa4631b6a47d515a54) by @sonofmagic

## 1.0.9

### Patch Changes

- 🐛 **deps: upgrade** [`8462aa3`](https://github.com/sonofmagic/monorepo-template/commit/8462aa310b63a06fc3242c406f9da969c1cd3650) by @sonofmagic

## 1.0.8

### Patch Changes

- 🐛 **deps: upgrade** [`171cafa`](https://github.com/sonofmagic/monorepo-template/commit/171cafa4d5943754138cd7ff49434214a33b7919) by @sonofmagic

## 1.0.7

### Patch Changes

- 🐛 **Remove stale TypeScript `ignoreDeprecations` suppressions from published and generated tsconfig files.** [`77b6c50`](https://github.com/sonofmagic/monorepo-template/commit/77b6c500775a589edd952614cedda4f303a92847) by @sonofmagic

## 1.0.6

### Patch Changes

- 🐛 **deps: upgrade** [`1e153cf`](https://github.com/sonofmagic/monorepo-template/commit/1e153cf048afac70c43e4586dd3fa345e53b4589) by @sonofmagic

## 1.0.5

### Patch Changes

- 🐛 **Enrich the VitePress template documentation with separate knowledge, tools, and AI sections plus expanded repoctl guides.** [`8f026a8`](https://github.com/sonofmagic/monorepo-template/commit/8f026a856a68e75732655a55d0a8107d5c9fae3f) by @sonofmagic

## 1.0.4

### Patch Changes

- 🐛 **Add VitePress llms.txt generation and highlight AI documentation entry points in the website template.** [`7382054`](https://github.com/sonofmagic/monorepo-template/commit/738205498217006b548ee03a8d03ecc356371cb8) by @sonofmagic

## 1.0.3

### Patch Changes

- 🐛 **repoctl now ships a publishable `tsconfig.json` entry for direct `extends` usage, and generated templates write that same public entry instead of relying on a local base file.** [`67a2ed5`](https://github.com/sonofmagic/monorepo-template/commit/67a2ed50cc2782fa7fc45a6ce2811a389e84173d) by @sonofmagic

- 🐛 **Internalize stable and prerelease Changesets publishing in `repo release` commands so generated repositories no longer need copied release scripts.** [`3f67b4c`](https://github.com/sonofmagic/monorepo-template/commit/3f67b4ca9a486cbd8590fa558238044f5e282ccf) by @sonofmagic

- 🐛 **Internalize the template asset sync runner into package source so maintainers no longer need a separate `scripts/sync-assets.mjs` file.** [`f6a1b21`](https://github.com/sonofmagic/monorepo-template/commit/f6a1b21fda4c8d4979246cd19e2ce32c3d9c5ee2) by @sonofmagic

- 🐛 **release 流程改为按分支分流：`main` 只发正式包，`alpha`、`beta`、`rc`、`next` 仅以 Changesets pre 模式发布对应 tag 包，并补齐了相关文档说明。** [`758a57f`](https://github.com/sonofmagic/monorepo-template/commit/758a57f788aceb66cf77afc17ea379f4e0003af9) by @sonofmagic

## 1.0.2

### Patch Changes

- 🐛 **Fix asset preparation so existing generated asset directories can still receive missing files from the current repository templates.** [`f24eb48`](https://github.com/sonofmagic/monorepo-template/commit/f24eb48a8457d1d491af5756bd442b1027aa37a1) by @sonofmagic

## 1.0.1

### Patch Changes

- 🐛 **Fix the Vue library template package metadata and type tests for Vite plugin dts output.** [`a209464`](https://github.com/sonofmagic/monorepo-template/commit/a209464efbbe64a5cc507d0fbf3110ce5e91dde1) by @sonofmagic

- 🐛 **Replace remaining tsup and unbuild template build scripts with tsdown.** [`bd38e6c`](https://github.com/sonofmagic/monorepo-template/commit/bd38e6c91a7347a7de6e7db219e6138745805488) by @sonofmagic

## 1.0.0

### Major Changes

- 🚀 **Remove the legacy `tsup` and `unbuild` library templates from the repository and scaffolding flow.** [`5a0dae9`](https://github.com/sonofmagic/monorepo-template/commit/5a0dae99cc3c0eef74f88c1c0da01c5f58552042) by @sonofmagic
  - `monorepo new`, `repoctl new`, and `create-icebreaker` no longer offer `tsup` or `unbuild` as built-in template keys. The bundled template asset set and related docs have been updated to standardize on `tsdown` as the only generic TypeScript library template.

### Minor Changes

- ✨ **Validate explicit template keys before scaffolding and expose template key suggestion helpers for better CLI guidance.** [`9c8e1d5`](https://github.com/sonofmagic/monorepo-template/commit/9c8e1d51b2b67358b765117932befc79599815f8) by @sonofmagic

### Patch Changes

- 🐛 **Add the new `repoctl` package as the preferred repo toolchain entrypoint while keeping `@icebreakers/monorepo` published and version-linked for compatibility. Template assets, docs, hooks, and config defaults now prefer `repoctl`, and cleanup/upgrade flows preserve whichever helper package a workspace already uses.** [`eb56ff6`](https://github.com/sonofmagic/monorepo-template/commit/eb56ff644072f18475914c8f2860747d1f96046b) by @sonofmagic

- 🐛 **Add `repo config inspect` to show the resolved repoctl config file and parsed config.** [`d43390b`](https://github.com/sonofmagic/monorepo-template/commit/d43390be5c835a2bb543fa4d07807b8545d90fdc) by @sonofmagic

- 🐛 **Report all supported repoctl and monorepo config file candidates in `repo env paths` and support bundles.** [`12a200a`](https://github.com/sonofmagic/monorepo-template/commit/12a200a84b4b3fc8313359f9287fb90acbb36a9a) by @sonofmagic

- 🐛 **Add `repo env paths` to print key workspace files and report output targets for diagnostics.** [`c888771`](https://github.com/sonofmagic/monorepo-template/commit/c8887714738e015be319e8581cc1c65679831ea5) by @sonofmagic

- 🐛 **Add `repo env support` to collect environment, path, config, doctor, and check-plan diagnostics in one report.** [`98953e9`](https://github.com/sonofmagic/monorepo-template/commit/98953e908553978984be7a5714155065036512cb) by @sonofmagic

- 🐛 **Add `repo env support --redact` to remove local absolute paths before sharing support bundles.** [`3ed8ef0`](https://github.com/sonofmagic/monorepo-template/commit/3ed8ef011958350096af5947b894a7bbc03ce1f9) by @sonofmagic

- 🐛 **Prefer `repoctl.config.ts` as the default generated config filename while keeping `monorepo.config.ts` compatible at runtime.** [`b66eccd`](https://github.com/sonofmagic/monorepo-template/commit/b66eccd34209de2713f490351f6f500501e44ef6) by @sonofmagic

- 🐛 **Add thin `defineMonorepo*Config()` helpers so config entry files can delegate tooling config loading to `@icebreakers/monorepo/tooling`, and simplify shipped lint-staged and root config templates to use those wrappers.** [`be39aed`](https://github.com/sonofmagic/monorepo-template/commit/be39aed5751176004bd714088cf0a5b5e7f50722) by @sonofmagic

- 🐛 **Align template linting entry files with `@icebreakers/monorepo` tooling wrappers and monorepo-config-driven defaults.** [`ff9dea2`](https://github.com/sonofmagic/monorepo-template/commit/ff9dea258937a01e68fcdfeb4eb8b846f3a8731e) by @sonofmagic

- 🐛 **Allow all default engineering config entrypoints to inherit overrides from `monorepo.config.ts`, including project-level Vitest defaults through `tooling.vitestProject`.** [`74d49db`](https://github.com/sonofmagic/monorepo-template/commit/74d49db5f1009aa4fe39a65088ff31df3779f301) by @sonofmagic

- 🐛 **Add a shared project-level Vitest helper in `@icebreakers/monorepo/tooling` and use it across template Vitest config entrypoints.** [`14ae14d`](https://github.com/sonofmagic/monorepo-template/commit/14ae14d7508dad2aa826d1a8227871c548a07f4b) by @sonofmagic

- 🐛 **Switch scaffolded pre-commit support back to `lint-staged` and ship `lint-staged.config.js` in template assets again.** [`2e4fc06`](https://github.com/sonofmagic/monorepo-template/commit/2e4fc06f2e94d05906679f266581d279704c21dc) by @sonofmagic

- 🐛 **Add `repo doctor --strict` so CI can fail on warnings, and document the strict diagnostic flow in the VitePress starter guide.** [`6a9a089`](https://github.com/sonofmagic/monorepo-template/commit/6a9a089eb04b7c869859c4459b1cfa9280629cef) by @sonofmagic

- 🐛 **Add affected-workspace pre-push quality gates for build, test, and tsd, and align CI to run typecheck and tsd explicitly.** [`8296d3a`](https://github.com/sonofmagic/monorepo-template/commit/8296d3ac586f2f5c961c96ffe2ee21ee0da99b87) by @sonofmagic

- 🐛 **Improve template discovery and scaffolding developer experience with template listing/check commands, create dry-run previews, structured doctor output, and beginner documentation.** [`c237abc`](https://github.com/sonofmagic/monorepo-template/commit/c237abc0bfc3fd16e70efd1fea5f4c82fac8a3eb) by @sonofmagic

- 🐛 **Add `tsd` type tests to library workspaces, wire a repository-level `tsd` task into Turbo validation, and fix the server template typecheck regression blocking full workspace checks.** [`15d7ac1`](https://github.com/sonofmagic/monorepo-template/commit/15d7ac1a2ef24a68ace40b2c41af2e491bb27a9f) by @sonofmagic

## 0.1.16

### Patch Changes

- 🐛 **deps: upgrade** [`8056ffa`](https://github.com/sonofmagic/monorepo-template/commit/8056ffa380c765dae04de22ae21951216154ce8b) by @sonofmagic

## 0.1.15

### Patch Changes

- 🐛 **Align template tooling with Vite 8 and stabilize monorepo template workflows.** [`454e65b`](https://github.com/sonofmagic/monorepo-template/commit/454e65b29e92dd7951261a28128cf8977bc5f290) by @sonofmagic
  - add a default export condition for `@icebreakers/monorepo-templates`
  - update shipped Vite templates for Vite 8 config expectations
  - add standard `build` scripts to the server template
  - make monorepo template tests repeatable and remove Vitest 4 warnings

## 0.1.14

### Patch Changes

- 🐛 **deps: upgrade** [`505a29c`](https://github.com/sonofmagic/monorepo-template/commit/505a29c483f47f1ec7e04ff38dea7d331f65c951) by @sonofmagic

## 0.1.13

### Patch Changes

- 🐛 **deps: upgrade** [`d469409`](https://github.com/sonofmagic/monorepo-template/commit/d469409e065962372b1f9da5548e687f80b4ca33) by @sonofmagic

- 🐛 **Rename the staged-file config from `lint-staged.config.js` to `nano-staged.js` and update generated monorepo assets accordingly.** [`2bf7b94`](https://github.com/sonofmagic/monorepo-template/commit/2bf7b94018c8c4dcf0608af0984a24737b330fe5) by @sonofmagic

## 0.1.12

### Patch Changes

- 🐛 **deps: upgrade** [`52c30b0`](https://github.com/sonofmagic/monorepo-template/commit/52c30b0325a36e10f69eb36d90f794623d5ae5e1) by @sonofmagic

## 0.1.11

### Patch Changes

- 🐛 **Improve `monorepo up` AGENTS handling and harden related type checks.** [`80a4318`](https://github.com/sonofmagic/monorepo-template/commit/80a4318faee69830a66902f175cc709962918abe) by @sonofmagic
  - Include `AGENTS.md` in upgrade asset targets.
  - Merge `AGENTS.md` by section instead of blindly overwriting existing content.
  - Fix TypeScript issues in `@icebreakers/monorepo` tests and `@icebreakers/monorepo-templates` scaffold options under `exactOptionalPropertyTypes`.

## 0.1.10

### Patch Changes

- 🐛 **Enforce stricter commit-time quality gates in scaffolded projects.** [`ac7b512`](https://github.com/sonofmagic/monorepo-template/commit/ac7b512e2aa506491381dde0299da2faaa88e375) by @sonofmagic

  - Add Stylelint checks for staged style files (including Vue SFC style blocks) in `lint-staged.config.js`.
  - Update agent rules to require build-first validation, ESLint/Stylelint, TypeScript error fixes, and `tsd` tests for TypeScript libraries before running test suites.

- 🐛 **Remove the deprecated VS Code ESLint lookup flag from template settings and upgrade fixtures.** [`b2e7b9f`](https://github.com/sonofmagic/monorepo-template/commit/b2e7b9fd3f089b3a46215618092b361e4382d06e) by @sonofmagic

## 0.1.9

### Patch Changes

- 🐛 **Replace maintainer email metadata across packages and templates.** [`e3bd746`](https://github.com/sonofmagic/monorepo-template/commit/e3bd7460f2a48ca986b8a3c585be2f9235d5ec0f) by @sonofmagic

## 0.1.8

### Patch Changes

- 🐛 **deps: upgrade** [`408aee2`](https://github.com/sonofmagic/monorepo-template/commit/408aee277da61f071ef0bc57c6afb19e2399b354) by @sonofmagic

## 0.1.7

### Patch Changes

- 🐛 **chore(deps): upgrade** [`3b1f6c9`](https://github.com/sonofmagic/monorepo-template/commit/3b1f6c9b64a8a665d933492014ef9653aacfa000) by @sonofmagic

## 0.1.6

### Patch Changes

- 🐛 **chore(deps): upgrade** [`0001c27`](https://github.com/sonofmagic/monorepo-template/commit/0001c273fef5e8b5ce0b51a4faee53d6f669f0e9) by @sonofmagic

## 0.1.5

### Patch Changes

- 🐛 **chore(deps): upgrade jsdom** [`d8a61a6`](https://github.com/sonofmagic/monorepo-template/commit/d8a61a6accc1f0a9bfefbd8ac3c4a6924ae09f87) by @sonofmagic

## 0.1.4

### Patch Changes

- 🐛 **chore(deps): upgrade** [`10ee9a6`](https://github.com/sonofmagic/monorepo-template/commit/10ee9a6946d607bbbb320ab028a0eb3d9797fe25) by @sonofmagic

## 0.1.3

### Patch Changes

- 🐛 **chore(deps): upgrade** [`2e19f0d`](https://github.com/sonofmagic/monorepo-template/commit/2e19f0d59346c497b35b000d3a2deffd3365f771) by @sonofmagic

## 0.1.2

### Patch Changes

- 🐛 **refactor vue-lib template to library-only layout** [`8258df9`](https://github.com/sonofmagic/monorepo-template/commit/8258df91e300e4cdbc39962495264aa43fe8e019) by @sonofmagic

- 🐛 **refactor scaffolding to share template copy utilities** [`403e513`](https://github.com/sonofmagic/monorepo-template/commit/403e51348ed1a26ab9d8e6f5f2bce3f11f08bf60) by @sonofmagic

## 0.1.1

### Patch Changes

- 🐛 **Consolidate skeleton into assets and scaffold new projects from assets.** [`4e50f39`](https://github.com/sonofmagic/monorepo-template/commit/4e50f39fec14b846a125fb880d4ce8076d51ae26) by @sonofmagic

## 0.1.0

### Minor Changes

- ✨ **新增模板资源包，包含最小根骨架与可选应用/包模板。** [`004f522`](https://github.com/sonofmagic/monorepo-template/commit/004f522ad32e8201860dd36b92900ac529a9ce68) by @sonofmagic

- ✨ **新增模板过滤与 gitignore 工具并集中复用，统一模板复制的忽略规则与文件名转换逻辑。** [`33133d7`](https://github.com/sonofmagic/monorepo-template/commit/33133d725c2575daac6e6db08fa681088009da15) by @sonofmagic

### Patch Changes

- 🐛 **将 commander、inquirer 与 execa 统一放入 monorepo-templates，并用更规范的 Commander 风格重写 create-icebreaker 的 CLI 解析。** [`e85a1df`](https://github.com/sonofmagic/monorepo-template/commit/e85a1df934c705eda24ad553d2c0844b16cb0f24) by @sonofmagic
