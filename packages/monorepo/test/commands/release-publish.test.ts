import { readFile } from 'node:fs/promises'
import path from 'node:path'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { publishWithRetry } from '@/commands/release/publish'
import { refreshRegistry } from '@/commands/release/publish/registry'
import { PublishState } from '@/commands/release/publish/state'
import { cleanupReleaseTempRoots, createSpawnMock, createTempWorkspace } from './release-fixtures'

afterEach(async () => {
  vi.restoreAllMocks()
  await cleanupReleaseTempRoots()
})

const publishArgs = ['publish', '-r', '--report-summary', '--provenance', '--no-git-checks']

describe('publish retry', () => {
  it('retries Rekor provenance failures with bounded backoff and package filters', async () => {
    const cwd = await createTempWorkspace('main')
    const retry = vi.fn(async (_milliseconds: number) => {})
    const recursiveArgs = `pnpm ${publishArgs.join(' ')}`
    const filteredArgs = `pnpm ${[...publishArgs, '--filter', 'repoctl'].join(' ')}`
    const registryQuery = 'npm view repoctl@1.0.0 version'
    const rekorFailure = 'ERR_PNPM_PROVENANCE_SIGN: Rekor returned HTTP 500: failed to create DSSE entry\n'
    const { calls, spawn } = createSpawnMock({
      statusSequences: {
        [recursiveArgs]: [1],
        [filteredArgs]: [1, 1, 1, 0],
        [registryQuery]: [1, 1, 1, 1, 1, 1, 1, 1],
      },
      stderr: { [registryQuery]: 'E404 Not Found' },
      stdoutSequences: {
        [recursiveArgs]: [rekorFailure],
        [filteredArgs]: [rekorFailure, rekorFailure, rekorFailure, '✅ Published package repoctl@1.0.0'],
      },
    })

    await publishWithRetry(
      publishArgs,
      { cwd, sleep: retry, spawn: spawn as never, deferConfirmation: true },
      [{ name: 'repoctl', version: '1.0.0' }],
    )

    const uploadCalls = calls.filter(call => call.command === 'pnpm' && call.args[0] === 'publish')
    expect(uploadCalls).toHaveLength(5)
    expect(uploadCalls.map(call => call.args)).toEqual([
      publishArgs,
      [...publishArgs, '--filter', 'repoctl'],
      [...publishArgs, '--filter', 'repoctl'],
      [...publishArgs, '--filter', 'repoctl'],
      [...publishArgs, '--filter', 'repoctl'],
    ])
    expect(calls.filter(call => call.command === 'npm')).toHaveLength(8)
    for (const upload of uploadCalls.slice(1)) {
      const uploadIndex = calls.indexOf(upload)
      expect(calls.slice(uploadIndex - 2, uploadIndex).map(call => call.command)).toEqual(['npm', 'npm'])
    }
    expect(retry.mock.calls.map(([delay]) => delay)).toEqual([20_000, 40_000, 80_000, 160_000])
  })

  it('treats a package already present in the registry as successful', async () => {
    const cwd = await createTempWorkspace('main')
    const retry = vi.fn(async () => {})
    const { calls, spawn } = createSpawnMock({
      statusSequences: {
        'pnpm publish -r --report-summary --provenance --no-git-checks': [1],
        'npm view repoctl@1.0.0 version': [0],
      },
      stdoutSequences: {
        'pnpm publish -r --report-summary --provenance --no-git-checks': ['CA_CREATE_SIGNING_CERTIFICATE_ERROR'],
        'npm view repoctl@1.0.0 version': ['1.0.0'],
      },
    })

    await publishWithRetry(publishArgs, { cwd, sleep: retry, spawn: spawn as never }, [{ name: 'repoctl', version: '1.0.0' }])

    expect(calls).toEqual([
      { command: 'pnpm', args: publishArgs },
      { command: 'npm', args: ['view', 'repoctl@1.0.0', 'version'] },
    ])
    expect(retry).not.toHaveBeenCalled()
  })

  it('does not retry unrelated authorization failures', async () => {
    const cwd = await createTempWorkspace('main')
    const retry = vi.fn(async () => {})
    const { calls, spawn } = createSpawnMock({
      statusSequences: {
        'pnpm publish -r --report-summary --provenance --no-git-checks': [1],
        'npm view repoctl@1.0.0 version': [1],
      },
      stdoutSequences: {
        'pnpm publish -r --report-summary --provenance --no-git-checks': ['E403 forbidden to publish this package'],
      },
    })

    await expect(
      publishWithRetry(publishArgs, { cwd, sleep: retry, spawn: spawn as never }, [{ name: 'repoctl', version: '1.0.0' }]),
    ).rejects.toThrow('command failed: pnpm publish -r --report-summary --provenance --no-git-checks')
    expect(calls).toHaveLength(1)
    expect(retry).not.toHaveBeenCalled()
  })

  it('fails after exhausting transient publish attempts', async () => {
    const cwd = await createTempWorkspace('main')
    const retry = vi.fn(async (_milliseconds: number) => {})
    const recursiveArgs = `pnpm ${publishArgs.join(' ')}`
    const filteredCommand = `pnpm ${[...publishArgs, '--filter', 'repoctl'].join(' ')}`
    const { calls, spawn } = createSpawnMock({
      statuses: { 'npm view repoctl@1.0.0 version': 1 },
      stderr: { 'npm view repoctl@1.0.0 version': 'E404 Not Found' },
      statusSequences: {
        [recursiveArgs]: [1],
        [filteredCommand]: [1, 1, 1, 1],
      },
      stdoutSequences: {
        [recursiveArgs]: ['Rekor returned HTTP 500'],
        [filteredCommand]: ['Rekor returned HTTP 500', 'Rekor returned HTTP 500', 'Rekor returned HTTP 500', 'Rekor returned HTTP 500'],
      },
    })

    await expect(
      publishWithRetry(publishArgs, { cwd, sleep: retry, spawn: spawn as never }, [{ name: 'repoctl', version: '1.0.0' }]),
    ).rejects.toThrow('command failed after 5 publish attempts')
    expect(calls.filter(call => call.command === 'pnpm')).toHaveLength(5)
    expect(retry.mock.calls.map(([delay]) => delay)).toEqual([20_000, 40_000, 80_000, 160_000])
  })
})

it('classifies packages beyond the query deadline as unknown', async () => {
  const cwd = await createTempWorkspace('main')
  const packages = [{ name: 'repoctl', version: '1.0.0' }]
  const spawn = vi.fn()
  await expect(refreshRegistry(new PublishState(packages), { cwd, spawn: spawn as never }, packages, 0)).resolves.toEqual(packages)
  expect(spawn).not.toHaveBeenCalled()
  expect(JSON.parse(await readFile(path.join(cwd, 'repoctl-publish-progress.json'), 'utf8'))).toMatchObject({
    status: 'confirming',
    candidates: packages,
    acceptedPackages: [],
    confirmedPackages: [],
  })
  expect(JSON.parse(await readFile(path.join(cwd, 'pnpm-publish-summary.json'), 'utf8'))).toEqual({ publishedPackages: [] })
})
