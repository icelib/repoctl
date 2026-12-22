import type { Command } from '@icebreakers/monorepo-templates'
import process from 'node:process'
import { checkReleaseStages } from '../../../commands/release/stage-check'
import { logger } from '../../../core/logger'
import { localize } from '../../../i18n'

function inspectionCommand(stage: { id: string, registry: string }) {
  const registry = `'${stage.registry.replaceAll('\'', '\'\\\'\'')}'`
  return `npm stage view ${stage.id} --registry ${registry}`
}

export function registerReleaseStageCheck(release: Command, cwd: string) {
  release.command('stage-check')
    .description(localize('Read-only check for staged npm versions in the release batch', '只读检查本次发布候选版本是否已存在 npm stage'))
    .option('--branch <branch>', localize('Select the configured release line', '选择已配置的发布线'))
    .option('--source-sha <sha>', localize('Check a prepared release commit currently checked out at HEAD', '检查当前检出的 prepared release commit'))
    .action(async (options: { branch?: string, sourceSha?: string }) => {
      try {
        const result = await checkReleaseStages({
          cwd,
          ...(options.branch ? { branch: options.branch } : {}),
          ...(options.sourceSha ? { sourceSha: options.sourceSha } : {}),
        })
        if (result.matches.length) {
          logger.error(localize(
            `Staged versions already exist in this release batch.\n${result.matches.map(stage => `- ${stage.packageName}@${stage.version}\n  stage ${stage.id}\n  ${inspectionCommand(stage)}`).join('\n')}\nReview each stage manually before publishing.`,
            `本次发布批次已有 staged 版本。\n${result.matches.map(stage => `- ${stage.packageName}@${stage.version}\n  stage ${stage.id}\n  ${inspectionCommand(stage)}`).join('\n')}\n请先人工检查对应 stage，再决定后续操作。`,
          ))
          process.exitCode = 1
          return
        }

        if (!result.candidates.length) {
          logger.info(localize('The release plan is empty. To check a prepared release, check out its commit and pass --source-sha.', '发布计划为空。检查已准备的发布时，请检出对应版本提交并传入 --source-sha。'))
          return
        }

        logger.success(localize(
          `No staged versions match the ${result.candidates.length} release candidate(s).`,
          `${result.candidates.length} 个发布候选版本均未发现匹配的 stage。`,
        ))
      }
      catch (error) {
        logger.error(error instanceof Error ? error.message : String(error))
        process.exitCode = 1
      }
    })
}
