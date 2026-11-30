import type { ReleaseBranchesConfig } from '../commands/release/lines/types'

export interface ReleaseAfterPublishHookConfig {
  /** 执行结果未知时是否允许重试；仅适用于可安全重复执行的脚本。默认 false。 */
  idempotent?: boolean
  /** package.json 中要通过 `pnpm run` 执行的脚本名。 */
  script: string
  /**
   * 脚本失败时是否只记录警告并继续。
   * @default false
   */
  continueOnError?: boolean
}

export interface ReleaseRegistryConfig {
  /** Maximum simultaneous registry queries. @default 4 */
  concurrency?: number
  /** Per-request timeout, bounded by the remaining visibility budget. @default 10000 */
  requestTimeoutMs?: number
  /** Total visibility confirmation budget. @default 900000 */
  visibilityTimeoutMs?: number
}

export interface ReleaseNotesConfig {
  /** 发布正文默认使用聚合摘要和折叠式完整说明；使用 full 保留逐包条目。 @default 'summary' */
  mode?: 'summary' | 'compact' | 'full'
}

export type NightlyProvider = 'npm' | 'pkg-pr-new'
export type NightlyVersioning = 'date' | 'snapshot'

export interface ReleaseNightlyConfig {
  /** Nightly publication backend. @default 'npm' */
  provider?: NightlyProvider
  /** npm defaults to date (<base>-dev.YYYYMMDD.N, UTC); pkg-pr-new only supports snapshot. */
  versioning?: NightlyVersioning
  /** Five-field UTC cron. Omit for manual nightly only; synchronize with repo upgrade. */
  schedule?: string
  /** Timeout for each nightly quality script and verify hook, in positive safe integer milliseconds. @default 2700000 */
  qualityTimeoutMs?: number
}

export interface ReleaseCommandConfig {
  nightly?: ReleaseNightlyConfig
  registry?: ReleaseRegistryConfig
  notes?: ReleaseNotesConfig
  /** Stable, maintenance and prerelease branch mappings. */
  branches?: ReleaseBranchesConfig
  /**
   * version 与 publish 阶段执行的根 package.json 校验脚本。
   * 配置后完整替换内置的 build、lint、test。
   * @default ['build', 'lint', 'test']
   */
  qualityScripts?: string[]
  hooks?: {
    /**
     * qualityScripts 通过后追加执行的校验脚本。
     * 任一脚本失败都会中止版本或发布流程。
     * @default []
     */
    verify?: string[]
    /**
     * pnpm version 前执行的根 package.json 脚本。
     * @default []
     */
    beforeVersion?: string[]
    /**
     * pnpm version 后执行的根 package.json 脚本。
     * @default []
     */
    afterVersion?: string[]
    /**
     * pnpm publish 前执行的根 package.json 脚本。
     * @default []
     */
    beforePublish?: string[]
    /**
     * npm metadata 与 GitHub Release 处理完成后执行的根 package.json 脚本。
     * 在新发布或恢复未完成发布时执行；跨 runner 恢复会跳过已完成的脚本。
     * @default []
     */
    afterPublish?: ReleaseAfterPublishHookConfig[]
  }
}

export type { ReleaseBranchesConfig, ReleaseBranchRule } from '../commands/release/lines/types'
