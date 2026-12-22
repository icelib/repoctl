import type { ReleasePlanOptions } from '../plan'
import type { PublishedPackage } from '../types'
import type { NpmStage } from './query'
import { clearWorkspaceCache, getWorkspaceData } from '../../../core/workspace'
import { queryNpm } from '../registry/cli'
import { readPlanCandidates, releaseCandidatesFromSource } from './candidates'
import { parseStages, stageListFailure } from './query'
import { stageRegistries } from './registry'

export interface ReleaseStageCheckResult {
  sourceSha?: string
  candidates: PublishedPackage[]
  matches: Array<NpmStage & { registry: string }>
}

/** 只读查询发布候选的精确 staged 版本，不修改 registry 状态。 */
export async function checkReleaseStages(options: ReleasePlanOptions & { sourceSha?: string }): Promise<ReleaseStageCheckResult> {
  clearWorkspaceCache()
  const { workspaceDir } = await getWorkspaceData(options.cwd)
  options = { ...options, cwd: workspaceDir }
  const candidates = options.sourceSha
    ? await releaseCandidatesFromSource(options, options.sourceSha)
    : await readPlanCandidates(options)

  const registries = candidates.length ? await stageRegistries(options, candidates) : new Map<string, string>()
  const stages: ReleaseStageCheckResult['matches'] = []
  for (const candidate of candidates) {
    const registry = registries.get(candidate.name)!
    const result = await queryNpm(['stage', 'list', candidate.name, '--json', '--registry', registry], 30_000, options)
    if (result.error || result.status !== 0) {
      throw stageListFailure(candidate.name, result)
    }
    stages.push(...parseStages(String(result.stdout ?? ''), candidate.name).map(stage => ({ ...stage, registry })))
  }

  const candidateVersions = new Set(candidates.map(pkg => `${pkg.name}@${pkg.version}`))
  return {
    ...(options.sourceSha ? { sourceSha: options.sourceSha } : {}),
    candidates,
    matches: stages.filter(stage => candidateVersions.has(`${stage.packageName}@${stage.version}`)),
  }
}
