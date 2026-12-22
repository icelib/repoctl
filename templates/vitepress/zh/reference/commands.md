# 命令速查

[`repo workspace move`](./move.md) 用 `--to`、`--name` 分别预览目录移动、包名修改或两者同时变更。审查 JSON 计划与源码人工任务后，再通过 `--apply` 显式应用。

[`repo workspace remove`](./removal.md) 可按准确包名或目录预览移除单个包，检查消费者与待人工复核引用，再显式应用已审查的 JSON 计划。预览不删除文件；消费者默认阻止移除，只有明确指定 `--remove-references` 才计划删除对应清单依赖字段。

[`repo workspace prepare`](./artifacts.md) 可预览原生 Turbo prune 构建上下文或锁定 pnpm deploy 生产目录，再显式应用已审查的 JSON 计划。必须选择唯一包和工作区外的空输出目录。

这一页只保留 repoctl 高频、实用、容易记错的命令。

## `repo docs plan` / `repo docs deploy`

```bash
repo docs plan guide --channel preview --source-sha <完整-main-SHA> --json
repo docs plan guide --channel stable --release <发布完成记录-ID> --json
repo docs plan guide --channel stable --commits <修正提交-SHA> --json
```

`plan` 读取发布证据并检查冻结源码。`deploy` 接受相同选择，运行配置的构建，再使用内置 `cloudflare-workers` provider 或 `deployScript` 适配器。原生 Cloudflare 预检在冻结源码安装/构建前核对纯静态资源配置、身份及读取权限，不证明后续写权限或公网 HTTP 已就绪。正式执行必须进入串行的受管 GitHub 工作流。需显式配置 `commands.docs.sites`。目标字段、工作流接入、独立修正、适配器输出和相同部署 ID 的恢复方式见[文档发布](/zh/tasks/docs)。

`deploy --json` 的 stdout 仅保留结果或安全失败报告，子进程日志实时输出到 stderr，失败退出码非零。报告包含有序阶段、耗时、upload/reconcile 与可恢复阶段；`GITHUB_STEP_SUMMARY` 写入同一份已转义报告。可选目标 `readiness` 在推进 current 前核验准确的公网 manifest。已保存 `verifying` 的重试跳过冻结源码的安装/构建/上传，工作流本身仍执行启动依赖安装。配置、receipt 恢复、`DocsDeploymentError.report` 及摘要写入警告见[文档发布](/zh/tasks/docs)。

## 最推荐入口

```bash
pnpm exec repo init
pnpm exec repo doctor
pnpm exec repo templates
pnpm exec repo new
pnpm exec repo check
```

模板生成仓库里的推荐根脚本：

```bash
pnpm run repo:init
pnpm run repo:doctor
pnpm run repo:new
pnpm run repo:check
```

## `repo init`

```bash
repo init
repo init --yes
repo init --preset minimal
repo init --preset standard --force
repo init --overwrite
```

用途：

- 初始化当前 workspace 的推荐默认值。
- 默认不覆盖已有 README、package.json、pnpm-workspace.yaml 和 tooling 配置。
- 追加缺失的 `apps/*`、`packages/*`、`examples/*` workspace patterns。
- `--yes` 用于 CI 或非 TTY 环境。
- 需要重写受管理文件时显式传 `--force` 或 `--overwrite`。

## `repo doctor`

```bash
repo doctor
repo doctor --strict
repo doctor --json
repo doctor --json --out reports/doctor.json
repo doctor --markdown --redact --out reports/doctor.md
```

用途：

- 诊断当前目录是不是可直接开始使用的 monorepo 根目录。
- 检查 Node 版本、workspace 文件、CLI 依赖、根脚本、遗留配置和提交链路。
- `--strict` 会把 warning 也视为失败，适合 CI 门禁。
- `--json` 和 `--markdown` 适合自动化、PR、issue 和外部协作。
- `--redact` 会脱敏 workspace、cwd、home 等绝对路径。

文本和 Markdown 会展示稳定的规则 ID、受影响路径，以及适用时的清单字段。相同诊断合并展示说明和修复建议，保留每个路径与原始检查数量。例如，看到 `[template-instance-drift]` 与 `path: apps/docs/astro.config.ts` 后，可运行 `repo doctor --rules template-instance-drift` 继续定位。原因、建议或抑制不同的诊断分别展示。分组不会改变警告、失败统计或抑制策略；JSON 始终保留完整的逐项检查数据。

```bash
repo doctor --list-rules
repo doctor --rules root-scripts,package-manager --strict
repo doctor --rules root-scripts --fix --out plans/doctor-fix.json
repo doctor --apply plans/doctor-fix.json --json
```

`--rules` 在执行前选择精确、稳定的检查 ID；未知 ID 会失败并列出可用规则。CLI 会替换 `commands.doctor.rules`；省略规则时执行全部检查，配置中显式空数组表示不执行检查。共享的文件发现和规则前置读取仍会执行。`manifest-health` 是静态清单检查的汇总规则。架构边界与第三方依赖准入同样使用稳定的 `boundary-*` / `admission-*` ID；单选 `boundary-policy` 或 `admission-policy` 时汇总仍保留实际失败状态，必要的配置失败不会被过滤。自定义策略名只出现在诊断详情中。

在 `commands.doctor.suppressions` 配置有理由的抑制。每项必须提供 `id` 与非空 `reason`，可选 `path` 精确匹配 workspace 相对文件路径。可选 `expires` 使用 UTC 日期 `YYYY-MM-DD`，到期当天仍有效。JSON 保留原始发现的状态、`suppression`、`rawSummary`，以及全部抑制记录及命中数量。仅有效抑制从 `summary` 和 strict 退出码中排除；过期与未命中的记录仍会展示。

`--fix` 仅输出 JSON 预览，不修改项目文件。首批修复器只补根 `package.json` 中缺失的 `repo:init`、`repo:new`、`repo:check`、`repo:doctor` 键。已有值（包括空值和自定义脚本）保留，由用户人工核查。未选择或有效抑制的规则不会生成修复。审核新增脚本、完整前后内容、哈希、风险与 diff 后，用 `--apply` 应用。计划包含原始清单内容，不支持脱敏或 Markdown 转换后执行。

应用时复核规范化 workspace 与原始文件内容，拒绝链接文件和篡改的操作，复用暂存写入及回滚事务，再无抑制地运行根脚本检查。输入内容改变会停止修复，需要重新生成计划。重复应用已完成计划不会再改文件。文字 `fix` 建议不会作为 shell 执行，也不会自动安装依赖或修改 release workflow。

Doctor 修复在输入校验、应用、验证、回滚和清理期间持有 `.repoctl/doctor-fix.lock`，防止并发写入使成功修复被另一事务回退。进程异常退出后，先确认没有活动写入者并处理保留备份，再手动移除锁。

## `repo env check`

```bash
repo env check
repo env check build test --json --strict
repo env check --markdown --no-framework-inference
```

只读检查静态 `process.env.NAME`、`import.meta.env.NAME`、字面量属性访问与解构，并与 Turbo 环境声明对照。默认检查 `build`，包含 private 包。每个包和任务分别列出参与 hash、仅透传、框架推断、框架内置、遗漏声明及无法静态确定的访问，附源码位置。注释和普通字符串不计为引用。真实 `.env*`、`.dev.vars*` 只检查文件路径，从不读取内容；示例文件只提取键名。JSON、文本和 Markdown 不输出变量值或源码片段。

支持根与包级 `turbo.json`/`turbo.jsonc`、包专属任务、按顺序继承其他包配置、数组替换、`$TURBO_EXTENDS$` 和任务继承排除。变量通配符和否定模式采用 Turbo 语义。不支持的高级 `global` 配置及对象形式输入会返回配置失败，避免猜测覆盖结果。环境文件同时核对 `globalDependencies`、任务 `inputs`、`$TURBO_ROOT$`、显式排除和 Git 默认未忽略路径；文件存在本身不表示缓存已覆盖。`passThroughEnv` 只提供运行时变量，不把值计入 hash，报告会要求复核，不会自动提升为 `globalEnv`。全局 `*` 声明会提示检查缓存失效范围。

在 `repoctl.config` 的 `commands.env` 中配置 `tasks`、包相对路径的 `include`/`exclude` glob、`frameworkInference` 和 `suppressions`。每条豁免必须有稳定 `rule` 与非空 `reason`，可按 `package`、`task`、`variable` 和仓库相对 `path` glob 缩小范围。豁免诊断仍可见，未匹配豁免会产生警告。配置失败退出 1；`--strict` 同时阻断警告。`--dry-run` 表明命令始终只读。API 为 `checkEnvironmentCache(cwd, options)` 和 `formatEnvironmentCache(report, markdown?)`。

静态引用只是所选任务的候选输入，不能证明脚本实际执行了该源码。扫描覆盖 JS/TS 与 Vue/Svelte script block，跳过链接和大于 2 MiB 的文件；不解析别名、被遮蔽的全局变量、模板表达式、生成代码或跨包源码导入。框架推断依据包依赖估算，运行参数、自定义前缀及 shell 脚本引入的变量需要人工复核。既有可执行 repoctl 配置本身也应避免副作用。命令不运行任务、不加载真实环境值、不重写 Turbo 配置，也不扩大全局缓存输入。

参考：[Turbo 环境变量](https://turborepo.com/docs/crafting-your-repository/using-environment-variables)、[配置](https://turborepo.com/docs/reference/configuration)、[包配置继承](https://turborepo.com/docs/reference/package-configurations)。

## `repo templates`

```bash
repo templates
repo templates tsdown
repo templates --category library
repo templates --check
repo templates --json
repo templates --markdown --out docs/templates.md
```

用途：

- 查看内置模板 key、分类、默认生成目录和用途。
- 检查模板元数据和源目录健康状态。
- 给脚本读取 JSON，或生成 Markdown 文档片段。

## `repo new`

```bash
repo new
repo new sdk --template tsdown
repo new docs --template nimbus
repo new docs --template nimbus --dry-run
repo new docs --template nimbus --json --out plans/docs.json
```

用途：

- 交互式或直接创建新的 package、app、service、docs 或 CLI。
- `--dry-run` 只预览模板、目标目录、package name 和输出文件。
- `--json` 输出结构化创建计划，隐含 `--dry-run`。
- 显式传入的 `--template` 会先校验，拼错时会失败并提示相近 key。

## `repo package check`

```bash
repo package check
repo package check --filter '@scope/*' --strict
repo package check --filter my-library --keep-temp --json
```

按依赖顺序构建选中的 workspace 包及其依赖，再使用 publint 0.3.25 和 ATTW 0.18.5 校验实际 `pnpm pack` tarball。构建失败后不再打包。本地开发依赖也纳入构建，private 构建依赖可以只构建、不打包或校验。private 包默认明确标记为跳过，传入 `--include-private` 可包含它们。可重复 `--filter` 合并 pnpm 选择器；`--build-script` 可替换默认 `build` 脚本，没有该脚本的包按已经准备好的发布文件处理。

临时消费者独立安装 tarball 和本地运行时依赖的 tarball，执行包声明支持的 Node ESM/CJS 入口及 TypeScript NodeNext 消费检查。有类型声明时，消费者安装源 workspace 已安装的准确 TypeScript 版本，并在隔离目录执行编译器，保持 `skipLibCheck: false`；源项目没有安装 TypeScript 时，默认使用 ATTW 固定的编译器版本。编译器与 repoctl 受控的 Node 类型使用专用 npm alias，自动避开运行依赖闭包内的全部依赖名，包括 required peer；验证通过独立 type root 加载受控 Node 声明，保留包运行时自身的 TypeScript 和 Node peer 要求。纯 JavaScript 包不安装这套类型工具。被测运行依赖闭包中声明的 optional peer 集成会安装到消费者，保留 peer 范围交集、required peer 约束和 npm alias。若原范围能表达完整交集则保留其写法；pnpm 12 不支持的复杂 npm alias 交集通过消费者的 `pnpm view` 查询所配置 registry，选取满足交集的最高已发布版本并写成精确 alias。查询沿用消费者包管理器配置并记录到命令日志，没有匹配的已发布版本则检查失败。不复制开发依赖或无关 workspace 的集成依赖。

未声明支持的模块格式不强制通过；仅供浏览器使用的入口及非 JavaScript 资源接受清单/类型分析，不执行 Node import；JavaScript bin 做语法检查，不调用应用命令。Service Worker 等 JavaScript 资源可在发布的 `package.json` 中显式声明精确导出子路径：

```json
{
  "repoctl": {
    "packageCheck": {
      "runtimeAssets": ["./worker.js"]
    }
  }
}
```

每个资源必须对应实际打包的 JavaScript 导出。消费者验证导出解析、文件存在、包目录边界和 JavaScript 语法，不执行浏览器全局变量；缺失路径、通配符、越界链接和错误语法仍失败。包的其他入口有类型，不会强制复制资源也提供类型；资源显式声明的类型或相邻声明文件仍会校验，其他运行入口和类型声明也继续检查。Snapshot 与发布后的 nightly 消费者共用该契约；nightly 复核 tarball 完整性及 snapshot 身份后，从已校验产物读取可选集成依赖。安装可能访问 registry，依赖安装脚本默认禁用；workspace 构建与 pack 生命周期脚本正常执行。

required peer 引用本次运行依赖闭包内的 workspace 包时，消费者也会显式安装当前候选 tarball 或发布 locator，覆盖传递 peer 和 npm alias，避免自动安装 peer 时取到 registry 中的旧包。声明的版本范围仍必须接受被检查的包；外部 required peer 保持包管理器原有的解析方式。

部分 ESM 入口需要特定执行环境，可在发布的 `package.json` 中逐一声明精确导出子路径：

```json
{
  "peerDependencies": { "vitest": "^5.0.5" },
  "repoctl": {
    "packageCheck": {
      "runtimeContexts": {
        "./vitest/setup": "vitest",
        "./routes": {
          "kind": "expected-error",
          "name": "Error",
          "message": "Requires the build plugin."
        }
      }
    }
  }
}
```

`vitest` 上下文使用隔离消费者内安装的真实 Vitest，把入口作为 setup file 执行，再运行 smoke test，setup 注册的 hook 也必须成功。Vitest 必须是发布包的 dependency、optional dependency 或 peer；只在 devDependencies 中声明不足以启用该上下文。框架解析到隔离目录以外时检查失败。

`expected-error` 上下文会真实导入需要宿主或构建插件的入口，只有抛出的 `Error` 名称及完整消息与声明完全相同时才通过；意外导入成功或抛出其他错误均失败。目前仅支持 `name: "Error"`。

上下文必须对应实际打包的 ESM 导出。未知路径、通配符、非规范路径、缺失文件、仅类型或仅浏览器导出、CommonJS 或双格式导出，以及同时列入 `runtimeAssets` 的路径均会被拒绝。普通入口继续执行默认导入检查，上下文入口的声明文件也继续严格校验。Package check、snapshot 与发布后的 nightly 消费者共用该契约。编写清单元数据时，可使用公开的 `ConsumerRuntimeContext` 和 `PackageCheckManifestOptions` TypeScript 类型。

JSON 包含每个包的文件清单、稳定的诊断来源/代码、上游原始细节及子进程参数数组。`--strict` 将 warning 视为失败。`--keep-temp` 保留 tarball、消费者清单和命令工作目录，方便复现；未启用时，失败后也会清理临时文件。命令不会发布包、修改版本或写入发布状态。

接入发布门禁时，可以添加 `"package:check": "repoctl package check --strict"` 脚本，再把 `package:check` 加入 `commands.release.hooks.verify`。不要从 build/prepack 脚本调用本命令，以免循环执行。

## `repo check`

需要显式启用闲置代码及依赖分析时，参阅 [`repo check knip`](./knip.md)。

```bash
repo check
repo check --staged
repo check --full
repo check --edit-file .git/COMMIT_EDITMSG
repo check --dry-run
repo check --json --out reports/check-plan.json
repo check --markdown --redact --out reports/check-plan.md
```

用途：

- 运行推荐的本地校验入口。
- `--staged` 偏 pre-commit。
- `--full` 偏 pre-push。
- `--edit-file` 用于 commit message 校验。
- `--dry-run` 只预览将要执行的校验。

## `repo upgrade`

第三方依赖声明可用 `repo deps check` 检查，使用 `repo deps plan` 生成显式只读计划，
审阅 JSON 后再执行 `repo deps apply`。协议、版本分组及恢复方式见[依赖版本一致性](./dependencies.md)。

```bash
repo upgrade
repo upgrade --yes
repo upgrade --overwrite
repo upgrade --no-overwrite
repo upgrade --core
repo upgrade -i
repo upgrade -s
repo upgrade --dry-run
repo upgrade --json > upgrade-plan.json
repo upgrade --markdown
repo upgrade --apply upgrade-plan.json
```

用途：

- 同步仓库标准资产与脚本。
- `--core` 只同步核心配置，跳过 GitHub 相关资产。
- `-i` 交互式选择。
- `--no-overwrite` / `-s` 保留已有 drifted 文件。
- `--yes` / `--overwrite` 非交互覆盖 drifted 标准资产。

`--dry-run`、`--json` 和 `--markdown` 始终只读预览，不写入或弹出交互选择。每个选中资产都有 `add`、`modify`、`delete`、`identical`、`skip` 或 `conflict` 状态及原因。package 脚本与依赖、workspace 设置、AGENTS 章节、gitignore 规则、工具引用和旧版本迁移都进入同一计划。文本和 Markdown 提供逐文件 unified diff；二进制文件、前后内容合计超过 256 KiB 的文本会明确标注，不伪造 diff。

`--apply` 使用已审核 JSON 中的精确内容，应用全部可执行条目。普通升级仍支持交互选择语义迁移；具有历史上游基线的安全合并和已批准的新增文件可以非交互执行。所有选择都在首次写入前完成。`--no-overwrite` 和 `-s` 也保护旧版迁移元数据；自定义发布工作流需要显式 `--overwrite-release`，既有 LICENSE 始终保留。预发布 lane 迁移与元数据删除属于不可拆分的选择组；无法识别的预发布状态保留在磁盘上，等待手动迁移。

根受管资产采用三方合并：比较上次上游内容、当前本地文件和新安装模板。互不重叠的修改自动合并；同一区域的修改在计划中提供旧基线、本地、上游片段及行号。二进制文件的双边修改，以及合计超过 1 MiB 的文本，需要手动处理冲突。package/workspace 配置、AGENTS、gitignore 继续使用现有语义合并策略。本能力不升级生成的 app/package 业务目录，也不执行历史模板代码。

基线保存在 `.repoctl/baselines/root/<路径 SHA-256>.json`；应将此目录提交到仓库，让不同克隆共享升级历史。每条记录包含资产路径、模板包和版本、源文件 SHA-256，以及上游原文和哈希，不把定制后的合并结果当作上游。哈希用于内容完整性和本地来源追溯，并非发布者签名。保存的计划本身就是待审核的写入内容；修改内容并重算哈希后，需要重新审核，哈希不能证明其作者身份。没有历史基线且内容不同的旧文件标为 `baseline-missing` 冲突；审核后可使用 `--overwrite` 显式采用新模板，`--yes` 本身不能消除冲突。与上游完全相同的文件可以只登记基线，不重写资产。删除基线目录会丢失历史信息，下一次升级重新采用保守的首次处理规则。

新增 `pnpm-workspace.yaml` override 会依据**合并后**的工作区范围检查依赖声明，复用 `commands.deps.groups`，并解析 npm alias 与 catalog。全局 override 扩大现有限定选择器、或越过匹配依赖的声明范围时，该文件成为 `workspace-override-policy` 冲突，`--yes` 和 `--overwrite` 也不能绕过。JSON 的 `workspacePolicy.findings` 定位受影响的清单、声明和分组；完全不相交的版本选择器互不影响。这是离线声明检查，不能证明全部传递依赖的实际解析。新增父级限定选择器或非 semver 替换标为 `unverified`：普通升级必须显式选择文件，自动维护会拒绝；审核后的保存 JSON 计划可以显式应用。已有相同键不会反复提示。

识别到默认 Husky 到 Lefthook 的迁移时，无关且无法自动判定的新增 override 标为 `deferred`，应用后仍不写入工作区，自动 hook 迁移可以继续完成。迁移后再次预览，这些 override 会重新标为 `unverified`，可显式选择文件或应用审核后的保存计划来接受。必需文件的明确冲突或受保护跳过会阻止整个迁移组，显式选择部分文件也无法绕过，包括由 preset 管理的目标和本地已删除的受管文件。自动维护准备阶段及其独立发布器同时拒绝 `unverified` 和 `deferred`；先完成 hook 迁移并审查 override，再重试维护。

需要保留单个本地 override 或保持该键不存在时，在 `commands.upgrade.keep` 中记录决定，再**重新生成**计划：

```ts
keep: [{
  file: 'pnpm-workspace.yaml',
  path: ['overrides', 'vite'],
  reason: '保留 Taro Vite 4 与 uni-app Vite 5 的框架隔离。',
  upstreamHash: '<从 finding 复制 upstreamHash>',
  localHash: '<从 finding 复制 localHash>',
  expires: '2030-12-31', // 可选，到期当天仍有效，使用 UTC 日期。
}]
```

仅支持 `pnpm-workspace.yaml` 中精确的 `['overrides', selector]` 路径；含点号、斜线的包名仍放在一个数组元素中。决定随配置提交。SHA-256 指纹同时绑定上游值和本地值，并区分键缺失与 YAML `null`。值变化、日期无效、重复决定或到期均要求重新审查，新上游不能静默沿用旧决定；其他无冲突设置仍正常合并。应用保存计划时会复核配置、全部已检查的清单、合并后的包集合以及决定有效期。本能力补充现有文件选择、根资产基线与模板实例 `excludedPaths`，不将整个文件脱离管理，也不抑制依赖诊断。

版本化迁移显示在计划的 `migrations` 中，包含稳定 ID、版本边界、选择原因和受影响文件。首个内置迁移 `changesets-to-pnpm-versioning` 的边界为模板 `1.1.0`，对应引入 pnpm 原生版本管理的发行版。目标版本取已安装模板包的精确版本；没有历史记录时，可用 `--from-version 1.0.15` 明确提供旧模板版本，不会从 `^1.0.0` 等依赖范围推断。未知来源只收养可识别的旧格式，原因标为 `adopt-detected-legacy-format`；格式不明和降级会阻止执行。没有旧元数据的新项目不触发历史迁移，也不初始化账本。

账本创建后，应提交 `.repoctl/migrations/ledger.json`。其中 `evaluatedVersion` 仅表示迁移评估到的版本，不代表每个受管资产都已使用该模板版本。预览不写文件；完成状态以普通文件 diff 审阅，JSON 同时包含 pending/failed 中间状态的精确内容。迁移文件组成不可拆分的选择组，未选择或失败的步骤不会推进游标。执行先保存 pending，迁移文件事务最后才写 completed；完成状态写入失败会回滚并记录 failed，如果失败状态也写不进去，则保留 pending 日志供恢复。其他选中资产在迁移组之后执行，其失败不会撤销已成功完成的迁移。

中断后重新预览：日志保留已审核输出及前后哈希，恢复计划会列出已经写入和仍待写入的文件。出现第三种内容就停止恢复，保留用户修改和 `*.repoctl-upgrade-<尝试ID>.bak` 原始备份。恢复要求原安装模板版本及其他已记录输入保持一致，不执行历史脚本或网络/发布操作。独占本地进程锁阻止并发应用；强制终止进程可能留下 `.repoctl/upgrade.lock`，先确认没有活动写入者并检查待恢复备份，再移除该锁、重新预览。不会按锁龄自动抢占，正常清理同时校验自身 token 和文件系统身份。没有迁移元数据的旧保存计划仍可应用，不会补记未审核账本。

用户已删除的受管文件不会恢复，即使传入 `--overwrite` 也一样；需要手动恢复后才能继续升级。上游删除文件时，仅自动删除本地没有定制的版本，定制版本保留并报告冲突。每个选中文件与其已审核基线操作属于同一事务，统一回滚和检查重试。JSON 文件条目的可选 `baseline` 包含前后哈希和精确内容；部分选择不会推进其他文件的基线。旧版保存计划没有此字段时，不会额外创建未审核的记录。冲突文件不被应用；仍有冲突时 CLI 预览和应用均返回退出码 1，即使其他选中文件成功应用，API 结果仍通过 `conflicts` 列出待处理路径。

计划记录目标、资产和本地配置文件的原始 hash。应用持有 `.repoctl/upgrade.lock`，直到输入校验、重复应用判断、写入、回滚和清理全部完成。它拒绝并发写入或 workspace 包集合变化；完整应用过的计划再次执行不会写入。替换前会创建 `.repoctl-upgrade-*.bak` 原始备份，失败后回滚。恢复文件和本次创建的目录只有在文件系统身份仍属于当前事务时才会清理；撞名文件、被改写的恢复内容和被替换的目录均予以保留。如果并发编辑阻止安全回滚，错误会列出保留的原始备份。进程中断后，先确认没有活动写入者，核查备份与临时文件并按需恢复原文件，然后移除锁并重新生成计划。无关文件及 Git refs/index 不会被修改。

每次预览都会在内存中重新加载配置入口、继承配置和可静态解析的本地导入，包括使用字符串字面量的动态导入。这些文件也纳入输入校验，模块相对路径保持原有含义。已安装的外部包、计算生成的导入路径、环境变量及任意文件/网络读取不在此模块集合中；这些运行时输入变化后应重新生成计划。可执行配置本身也应避免副作用，才能保持预览只读。

预览不会生成缺失的模板资产。出现 `assets-not-prepared` 时先修复包安装；源码贡献者可以显式运行 `pnpm --filter @icebreakers/monorepo-templates sync:assets`。计划绑定当前工作目录、输出目录和已安装资产的位置。公共 API 为 `planUpgrade(options)`、`formatUpgradePlan(plan, 'text' | 'markdown')`、`applyUpgradePlan(cwd, plan, { files? })` 和 `upgradeMonorepo({ dryRun: true })`；`UpgradePlan` 用 base64 保存精确应用内容。`repo workspace upgrade` 与 `repo ws up` 共用这些选项。

## 工作区依赖查询

```bash
repo workspace graph
repo workspace graph --json --redact
repo workspace graph --mermaid
repo workspace graph --package @acme/shared --type dependencies
repo workspace why @acme/web @acme/shared --json
repo workspace impact @acme/shared --direct --json
```

三个命令共用清单级依赖图，全部只读。默认包含 private 应用；`--exclude-private` 排除私有包，`--include-root` 加入根包。边的方向是消费者指向依赖。`--type` 可重复指定 `dependencies`、`devDependencies`、`peerDependencies`、`optionalDependencies`；不指定时包含全部四种关系。

`graph --package <包名或目录>` 显示选中包及其直接入边、出边，可重复选择多个包。`why <from> <to>` 返回从消费者到目标包的一条确定性最短依赖路径，包含两端；没有路径仍是成功查询，JSON 中 `found` 为 `false`。`impact <package>` 返回直接与传递消费者、最小距离及每个消费者的一条路径；`--direct` 只返回直接消费者。查询能处理循环依赖，impact 不把目标自身列为消费者。

选择器接受精确包名或 workspace 相对目录，例如 `./packages/shared`。重复包名会产生诊断；使用有歧义的名称查询会失败，需用显式目录消除歧义。未命名包也可按目录查询。强制本地引用若缺失、歧义、格式无效或版本不兼容，会进入 `diagnostics`，不会猜测依赖边。

解析支持 workspace 版本范围、workspace 别名（如 `workspace:@acme/shared@^1`）、相对 workspace 路径及本地 `link:`/`file:` 目录。每条边记录 `resolution`：`workspace` 和 `local` 表示显式本地引用，`semver` 表示普通版本范围或 `npm:` 别名匹配到的本地候选。这反映清单关系，并不代表 lockfile 的实际安装结果；不解析 registry tag、catalog、远程 URL 或源码 import。catalog 引用以及存在同名本地候选但无法解析的协议会产生 `unresolved_specifier` 诊断。使用方应先检查诊断再判断图是否完整，后续 affected 校验可据此保守回退。排除 private/root 包后，指向它们的强制引用也可能无法解析。

JSON 使用 schema version `1`、目录节点 ID 和稳定排序，字段名及诊断代码不随 `--lang` 改变。Mermaid 与 JSON 共用节点和依赖边，并保留孤立包。查询只输出 stdout，可用 shell 重定向保存；`--json` 与 `--mermaid` 不能组合。

程序化调用可使用 `getWorkspaceGraph(cwd, options)`、`filterWorkspaceGraph(graph, options)`、`whyWorkspaceDependency(graph, from, to, options)` 和 `getWorkspaceImpact(graph, package, options)`。每次读取图时刷新发现缓存，查询函数使用公开图类型，不泄漏 pnpm 内部类型。

## 分组命令

在冻结的 GitHub 工作流上下文中，`repo release bootstrap --package @acme/new-library --version 0.1.0-alpha.0 --tag alpha --dry-run --json` 从默认分支提交预览单个公开工作区包的预发布计划。包名必须精确匹配，预览标签必须使用 SemVer 预发布版本。只有源码版本为 `0.0.0` 且 npm 只有预发布版本的包才能显式使用 `latest` 首发稳定版。移除 `--dry-run` 后，默认 `prepare` 阶段只构建并检查一个 tarball，不上传。普通本地终端通过受管 `release.yml` 的 `mode=bootstrap` 调度预览或真实发布，分别完成只读准备、OIDC 发布和隔离消费验证。`verify-run-id` 恢复原运行产物，只重做验收，不获取 OIDC、不重建、不上传。工作流输入、恢复步骤及 npm 首次验证时限见 [单包预览发布](/zh/tasks/release#单包预览发布与-trusted-publisher-首次验证)。

`repo release snapshot workflow --out .github/workflows --pnpm-version 12.30.1 --dry-run --json` 预览按需启用的审批 builder 与可信 publisher；移除 `--dry-run` 后整体预检并创建两份文件，保护已有不同内容。pnpm 精确版本应与 `packageManager` 一致。`snapshot prepare --plan <冻结计划.json> --output <外部目录>` 构建可移交 bundle；`snapshot publish-prepared --run-id <id> --run-attempt <attempt> --builder-sha256 <可信摘要> --output <外部目录>` 核验已完成审批的 GitHub 构建并仅发布其已检查 tarball。审批、OIDC、消费者隔离和重试见 [PR 快照工作流配置与 API 表](/zh/tasks/release#由独立可信工作流发布已准备的-pr-快照)。

可选根目录开发环境参阅 [Dev Container 预设](./devcontainer.md)：先运行 `repo tooling devcontainer --json --out ../plan.json`，审阅后使用 `repo tooling devcontainer --apply ../plan.json`。

```bash
repo ws ls
repo ws ls --json --out reports/workspaces.json
repo ws up
repo tg init --all
repo verify pre-commit
repo verify pre-push
repo env support --markdown --redact --out reports/support.md
repo config inspect
repo skills sync --codex
```

分组命令适合维护者和自动化脚本。日常开发优先使用顶层命令。

## 输出参数速查

| 参数           | 适用命令                                     | 说明                                  |
| -------------- | -------------------------------------------- | ------------------------------------- |
| `--json`       | `doctor`、`check`、`templates`、`new`、`env` | 输出机器可读数据                      |
| `--markdown`   | `doctor`、`check`、`templates`、`env`        | 输出适合 PR 和 issue 的 Markdown      |
| `--out <file>` | 多数报告和计划命令                           | 写入文件，便于 CI artifact 或脚本读取 |
| `--redact`     | `doctor`、`check`、`env`                     | 分享报告前脱敏本机路径                |
| `--strict`     | `doctor`、`env snapshot`、`env support`      | warning 也会导致失败                  |
| `--dry-run`    | `check`、`new`                               | 只看计划，不执行校验或写入文件        |

## 继续阅读

- [执行模型](./execution-model.md)
- [运行校验](/zh/tasks/checks)
- [doctor 诊断](/zh/start/diagnose)
- [把校验加入 CI](/zh/tasks/ci)
- [报告与自动化输出](/zh/tasks/reports)
- [命令别名](./aliases.md)

### 公共 API 基线

`repoctl package api check [--package <selectors...>] [--json]` 比较已构建公开声明与显式配置的 API Extractor 报告。通过 `tooling.apiReports` 声明相对包目录的声明入口和相对工作区的 `.api.md` 基线，先安装本地稳定版 `@microsoft/api-extractor >=7.52.12 <8` 并构建。`package api update --json` 只预览；审核后使用 `package api update --apply <plan.json>` 更新。执行重新验证输入并使用文件事务，保留冲突与恢复提示。签名 diff 和未消费 change intents 仅作建议，不自动推断完整 SemVer 或发布。

## `repo tooling references`

`check --json` 无需启用即可检查已有引用；`plan` 和 `sync --dry-run` 只读输出稳定 JSON。显式配置 `tooling.projectReferences.enabled: true` 后，使用 `sync` 或 `apply <plan.json>` 同步受管引用。保留手工引用及 TypeScript/Vue 原有验证入口；不兼容编译选项、循环、缺失目标和过期计划会阻止应用。[配置参考](./config#typescript-project-references)说明了发现规则、显式编译关系、归属和恢复方式。

### 增量接入 Playwright

为已有 Vue/React Vite 应用添加浏览器测试；应用需包含 `build` 和 `preview` 脚本：

```sh
repo tooling capability list --json
repo tooling capability plan playwright --target web --route / --role button --name Increment --expect-text 'Count: 1' --json > e2e-plan.json
repo tooling capability apply e2e-plan.json --json
pnpm install
pnpm --filter @repoctl-e2e/web test:e2e:install
pnpm test:e2e
```

使用 `--test-id` 可替代 `--role`/`--name`。路由、点击目标和预期文本必须对应应用中的真实交互。计划展示文件 diff、依赖、脚本、冲突和后续操作，预览不安装依赖。应用时使用已审阅的内容，检查过期输入和文件冲突；写入失败会回滚，重复应用不产生额外修改。首次接入请选择空目录（可用 `--directory` 指定）。应用业务文件及与生成内容不同的文件均受保护。

能力包生成独立 E2E 工作区、无头 Chromium 测试、Turbo 构建依赖、CI 工作流、HTML 报告及失败 trace。浏览器需显式安装。`--port` 与 `--ci-port` 分别指定本地和 CI 端口且不能相同；CI 始终启动独立服务。本地只有显式添加 `--reuse-existing-server` 才复用服务。Playwright 在成功、失败和中断后清理自己启动的服务，保留借用的服务。安装后需提交 lockfile。

公开 API：`listToolingCapabilities()`、`planToolingCapability(cwd, options)`、`applyToolingCapability(plan)`。JSON 使用 schemaVersion 1，字段名不随 CLI 语言变化。

### 可选的 Storybook 组件库能力

`repo tooling capability plan storybook --target <精确工作区名> --framework vue|react --component <命名导出> --example example.json --json` 预览独立的 `stories/<slug>` 工作区，再用 `repo tooling capability apply plan.json` 应用已审核计划。首版支持声明构建脚本、公开入口和明确运行时版本范围的 Vue 3、React 18/19 库。应用后安装依赖并提交 lockfile；发现与预览不会安装 Storybook 或浏览器。

Vue 属性切换示例：`{"kind":"prop-update","prop":"msg","initial":"Hello Storybook","updated":"Updated component"}`。React 计数器示例：`{"kind":"click","args":{"initialCount":0},"alternateArgs":{"initialCount":4},"click":{"role":"button","name":"Increase"},"expectText":"1"}`。属性值采用 JSON 基础类型；交互断言验证所选组件的实际输出。生成 `Default`、`Alternate` 两种状态和 `Interaction` play 测试。

运行 `pnpm build:storybook` 构建静态站点，再运行 `pnpm --filter @repoctl-stories/<slug> test:storybook:install` 显式安装 Chromium，最后用 `pnpm test:storybook` 执行无头交互测试。Turbo 先构建组件库依赖，并缓存 `storybook-static/**`；交互测试不缓存，输出 JUnit 报告。本地开发使用文档工作区的 `storybook` 脚本。独立的 Vitest/Vite 配置保留组件库原有测试、exports、运行时依赖与 tarball 内容。自有 stories/config 不被覆盖；生成文件出现差异会阻止应用，要求重新审核。不默认接入任何托管视觉回归服务。

## 复用发布与 hooks 自动化

- `repo release auto-changeset --repository owner/repo --pr 123 --json` 冻结 GitHub revision 并预览自动记录；`--apply --expected plan.json` 仅在可信同仓审批上下文中提交。`--workflow --out <文件>` 导出固定版本的按需工作流。
- `repo release validate-preparation --base <完整 SHA> --head <完整 SHA> --policy .github/release-validation.json --json` 在隔离元数据中重放 pnpm 原生版本准备。策略读取冻结 base；只有合法结果可以豁免普通 intent 检查。
- `repo tooling hooks install --json` 是可复用的 `prepare` 安装器，保护用户 hooksPath，支持 worktree、CI 跳过和原生领域检查。混合暂存根 tooling 与包文件时分别执行对应 typecheck。
- `repo release snapshot publish-prepared --publisher-workflow .github/workflows/release.yml` 传入可信 publisher 身份。`snapshot workflow` 支持 `--environment`、`--builder-workflow`、`--publisher-workflow`、`--builder-name`、`--publisher-name`，同步生成匹配的 builder 摘要。

API、声明式策略、审批边界及迁移步骤见 [复用发布与 hooks 自动化](/zh/tasks/adoption)。
