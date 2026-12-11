import type { PublishedPackage, ReleaseOptions } from '../types'
import { logger } from '../../../core/logger'
import { clearWorkspaceCache, getWorkspacePackages } from '../../../core/workspace'
import { ReleaseCommandError } from '../errors'
import { readPublishSummary } from '../shared'
import { runPublishAttempt } from './command'
import { publishCommandError } from './diagnostics'
import { acceptedFromOutput, isPublishConflict, isStagedPublishConflict, isTransientPublishFailure } from './evidence'
import { confirmVisibility, refreshRegistry, sleep } from './registry'
import { packageKey, PublishState } from './state'

const retryDelays = [20_000, 40_000, 80_000, 160_000]
const publishAttempts = retryDelays.length + 1

export async function getPublishCandidates(cwd: string): Promise<PublishedPackage[]> {
  // Versioning and hooks may have updated manifests since the quality checks scanned them.
  clearWorkspaceCache()
  const packages = await getWorkspacePackages(cwd)
  const candidates = packages.flatMap(({ manifest }) => (
    typeof manifest.name === 'string' && typeof manifest.version === 'string'
      ? [{ name: manifest.name, version: manifest.version }]
      : []
  ))
  if (!candidates.length) {
    throw new ReleaseCommandError('no versioned publishable workspace packages were found')
  }
  return candidates
}

/** Only pnpm uploads; accepted versions never re-enter its retry filters. */
export async function publishWithRetry(args: string[], options: ReleaseOptions & { quiet?: boolean, deferConfirmation?: boolean, beforeAttempt?: () => Promise<void> }, candidates: PublishedPackage[], confirmAll = false, recovery?: { accepted: PublishedPackage[], save: (accepted: PublishedPackage[]) => Promise<void> }) {
  const state = new PublishState(candidates, recovery?.save)
  state.accept(recovery?.accepted ?? [])
  let attemptArgs = args
  let recovering = confirmAll
  try {
    await state.save(options.cwd, 'publishing')
    for (let attempt = 1; attempt <= publishAttempts; attempt += 1) {
      await options.beforeAttempt?.()
      const result = runPublishAttempt(attemptArgs, options)
      state.accept(acceptedFromOutput(result.output, candidates))
      state.accept(await readPublishSummary(options.cwd))
      await state.save(options.cwd, 'publishing')

      if (result.status === 0) {
        if (!options.deferConfirmation) {
          await confirmVisibility(state, options, recovering ? candidates : state.acceptedPackages)
        }
        await state.save(options.cwd, options.deferConfirmation ? 'confirming' : 'complete')
        return
      }

      recovering = true
      const transient = isTransientPublishFailure(result.output)
      const conflict = isPublishConflict(result.output)
      if (isStagedPublishConflict(result.output)) {
        throw publishCommandError('npm publish encountered a staged version conflict; reject the staged package with `npm stage list` and `npm stage reject <stage-id>`, then resume the release with source recovery', result, options)
      }
      if (!transient && !conflict) {
        throw publishCommandError(`command failed: pnpm ${args.join(' ')}`, result, options)
      }
      await refreshRegistry(state, options)
      await state.save(options.cwd, 'publishing')
      if (!state.pendingUploads.length || (conflict && !transient)) {
        await confirmVisibility(state, options, candidates, state.unconfirmed(candidates).length ? 20_000 : 0)
        await state.save(options.cwd, 'complete')
        return
      }
      if (attempt === publishAttempts) {
        throw publishCommandError(`command failed after ${publishAttempts} publish attempts: pnpm ${args.join(' ')}`, result, options)
      }

      const delay = retryDelays[attempt - 1]!
      if (!options.quiet) {
        logger.warn(`npm publish transient failure; reconciling before retry in ${delay / 1000}s (attempt ${attempt + 1}/${publishAttempts}).`)
      }
      await sleep(delay, options)
      const unknown = await refreshRegistry(state, options)
      await state.save(options.cwd, 'publishing')
      const unresolved = unknown.filter(pkg => state.pendingUploads.some(pending => packageKey(pending) === packageKey(pkg)))
      if (unresolved.length) {
        throw new ReleaseCommandError(`npm registry state is unknown; refusing to retry uploads for: ${unresolved.map(packageKey).join(', ')}`)
      }
      if (!state.pendingUploads.length) {
        await confirmVisibility(state, options, candidates)
        await state.save(options.cwd, 'complete')
        return
      }
      if (args.includes('-r') || args.includes('--recursive')) {
        const unfilteredArgs = args.filter((arg, index) => arg !== '--filter' && args[index - 1] !== '--filter')
        attemptArgs = [...unfilteredArgs, ...state.pendingUploads.flatMap(pkg => ['--filter', pkg.name])]
      }
    }
  }
  catch (error) {
    await state.save(options.cwd, 'failed')
    if (!options.quiet) {
      logger.error(`npm publish progress saved to repoctl-publish-progress.json; accepted but unconfirmed: ${state.unconfirmed().map(packageKey).join(', ') || '(none)'}; still requiring upload: ${state.pendingUploads.map(packageKey).join(', ') || '(none)'}`)
    }
    throw error
  }
}
