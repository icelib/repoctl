import type { ReleasePlanOptions } from '../plan'
import type { PublishedPackage, ReleaseOptions } from '../types'
import { spawnSync } from 'node:child_process'
import { ReleaseCommandError } from '../errors'
import { assertReleaseLineVersions, readReleaseBranches } from '../lines'
import { createReleasePlan } from '../plan'
import { readSourceCandidates } from '../recovery/candidates'
import { getReleaseEnv, hasPendingIntents } from '../shared'

export async function readPlanCandidates(options: ReleasePlanOptions): Promise<PublishedPackage[]> {
  const plan = await createReleasePlan(options)
  if (plan.status === 'blocked') {
    throw new ReleaseCommandError(`Release plan is blocked by ${plan.blockers.map(blocker => blocker.detail).join('. ')}`)
  }
  return plan.packages
    .filter(pkg => pkg.publishCandidate)
    .map(pkg => ({ name: pkg.name, version: pkg.newVersion }))
}

export async function releaseCandidatesFromSource(options: ReleaseOptions, sourceSha: string): Promise<PublishedPackage[]> {
  if (!/^[a-f0-9]{40}$/.test(sourceSha)) {
    throw new ReleaseCommandError('source-sha must be a full lowercase commit SHA')
  }

  const spawn = options.spawn ?? spawnSync
  const commandOptions = {
    cwd: options.cwd,
    encoding: 'utf8' as const,
    env: getReleaseEnv(options),
    shell: false as const,
    stdio: ['ignore', 'pipe', 'pipe'] as ['ignore', 'pipe', 'pipe'],
  }
  const head = spawn('git', ['rev-parse', 'HEAD'], commandOptions)
  if (head.status !== 0 || String(head.stdout ?? '').trim() !== sourceSha) {
    throw new ReleaseCommandError(`Check out the prepared release commit ${sourceSha} before running stage-check --source-sha`)
  }
  const status = spawn('git', ['status', '--porcelain=v1', '--untracked-files=all'], commandOptions)
  if (status.status !== 0) {
    throw new ReleaseCommandError('Could not verify the prepared release checkout, so staged state is unknown')
  }
  if (String(status.stdout ?? '').trim()) {
    throw new ReleaseCommandError('stage-check --source-sha requires a clean checkout so package versions match the prepared commit')
  }

  const rules = await readReleaseBranches(options)
  const currentBranch = getReleaseEnv(options)['GITHUB_REF_NAME']
  const requestedBranch = options.branch ?? rules.find(rule => rule.branch === currentBranch)?.branch ?? rules[0]?.branch
  const rule = rules.find(item => item.branch === requestedBranch)
  if (!rule) {
    throw new ReleaseCommandError('Select a configured release branch with --branch')
  }

  const sourceCandidates = await readSourceCandidates(options, sourceSha)
  if (!sourceCandidates.length) {
    throw new ReleaseCommandError('Source commit introduces no prepared release versions')
  }
  if (await hasPendingIntents(options.cwd, sourceCandidates.map(pkg => pkg.name))) {
    throw new ReleaseCommandError('Source contains unconsumed release requests. Please select the merged version commit')
  }

  assertReleaseLineVersions(rule, sourceCandidates)
  return sourceCandidates
}
