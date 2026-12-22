import type { ReleasePlanOptions } from '@icebreakers/monorepo'
import { spawnSync } from 'node:child_process'
import { readFile, rm, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { afterEach, describe, expect, it } from 'vitest'
import { checkReleaseStages } from '@/commands/release/stage-check'
import { fixture, snapshot } from './fixture'

const roots: string[] = []

async function workspace() {
  const result = await fixture()
  roots.push(result.cwd)
  return result
}

afterEach(async () => {
  await Promise.all(roots.splice(0).map(cwd => rm(cwd, { recursive: true, force: true })))
})

function npmSpawn(
  calls: string[][],
  respond: (packageName: string) => { status: number, stdout?: string, stderr?: string },
) {
  return ((command: string, args: string[], options: Parameters<typeof spawnSync>[2]) => {
    if (command === 'npm') {
      calls.push(args)
      return { ...respond(args[2] ?? ''), error: undefined }
    }
    return spawnSync(command, args, options)
  }) as NonNullable<ReleasePlanOptions['spawn']>
}

async function preparedSource(firstRelease = false) {
  const h = await workspace()
  const manifestPath = path.join(h.cwd, 'packages/a/package.json')
  const manifest = JSON.parse(await readFile(manifestPath, 'utf8')) as Record<string, unknown>
  const version = firstRelease ? '1.0.0' : '2.0.0'
  await writeFile(manifestPath, JSON.stringify({ ...manifest, version }))
  await h.write('packages/b/package.json', JSON.stringify({ name: 'b', version: '1.0.1' }))
  await h.write('packages/private-lib/package.json', JSON.stringify({ name: 'private-lib', version: '1.0.1', private: true }))
  await rm(path.join(h.cwd, '.changeset/test.md'))
  await h.write('.changeset/ledger.yaml', `a@${version}:\n  dir: packages/a\n  intents: [test]\n`)
  h.git('add', '.')
  h.git('-c', 'commit.gpgsign=false', 'commit', '-qm', 'chore(release): version packages')
  return { ...h, sourceSha: h.git('rev-parse', 'HEAD') }
}

describe('read-only npm staged-version preflight', () => {
  it('queries only public release candidates and matches exact package versions', async () => {
    const h = await workspace()
    const before = await snapshot(h.cwd)
    const calls: string[][] = []
    const result = await checkReleaseStages({
      cwd: h.cwd,
      env: h.env,
      spawn: npmSpawn(calls, packageName => packageName === 'a'
        ? { status: 0, stdout: JSON.stringify([{ id: 'stage-a', packageName: 'a', version: '2.0.0', status: 'staged' }]) }
        : { status: 0, stdout: '[]' }),
    })

    expect(result.candidates).toContainEqual({ name: 'a', version: '2.0.0' })
    expect(result.candidates.some(pkg => pkg.name === 'private-lib')).toBe(false)
    expect(result.matches).toEqual([{ id: 'stage-a', packageName: 'a', version: '2.0.0', registry: `${h.env.npm_config_registry}/` }])
    expect(calls).toEqual(result.candidates.map(pkg => ['stage', 'list', pkg.name, '--json', '--registry', `${h.env.npm_config_registry}/`]))
    expect(calls.flat()).not.toContain('approve')
    expect(calls.flat()).not.toContain('reject')
    expect(calls.flat()).not.toContain('publish')
    expect(await snapshot(h.cwd)).toEqual(before)
  }, 60_000)

  it('ignores staged versions for a different exact version', async () => {
    const h = await workspace()
    const calls: string[][] = []
    const result = await checkReleaseStages({
      cwd: h.cwd,
      env: h.env,
      spawn: npmSpawn(calls, packageName => packageName === 'a'
        ? { status: 0, stdout: JSON.stringify([{ id: 'stage-a', packageName: 'a', version: '2.0.1' }]) }
        : { status: 0, stdout: '[]' }),
    })
    expect(result.matches).toEqual([])
  }, 60_000)

  it('reports an empty plan without querying npm', async () => {
    const h = await workspace()
    await rm(path.join(h.cwd, '.changeset/test.md'))
    const calls: string[][] = []
    const result = await checkReleaseStages({ cwd: h.cwd, env: h.env, spawn: npmSpawn(calls, () => ({ status: 0, stdout: '[]' })) })
    expect(result).toEqual({ candidates: [], matches: [] })
    expect(calls).toEqual([])
  }, 60_000)

  it.each([
    ['malformed JSON', { status: 0, stdout: '{' }, /invalid JSON.*staged state is unknown/],
    ['unknown response shape', { status: 0, stdout: '{"items":[]}' }, /unsupported response.*staged state is unknown/],
    ['different package', { status: 0, stdout: '[{"id":"stage-b","packageName":"b","version":"2.0.0"}]' }, /different package.*staged state is unknown/],
    ['invalid stage item', { status: 0, stdout: '[{"packageName":"a","version":"2.0.0"}]' }, /invalid stage entry.*staged state is unknown/],
    ['registry failure', { status: 1, stderr: 'E503 service unavailable' }, /registry access and authentication.*staged state is unknown/],
    ['authentication failure', { status: 1, stderr: 'E401 Unauthorized' }, /authentication failed.*staged state is unknown/],
    ['unsupported npm command', { status: 1, stderr: 'Unknown command: "stage"' }, /install a supported npm CLI version/],
  ])('fails closed for %s', async (_name, response, expected) => {
    const h = await workspace()
    const calls: string[][] = []
    await expect(checkReleaseStages({
      cwd: h.cwd,
      env: h.env,
      spawn: npmSpawn(calls, () => response),
    })).rejects.toThrow(expected)
    expect(calls[0]).toEqual(['stage', 'list', 'a', '--json', '--registry', `${h.env.npm_config_registry}/`])
  }, 60_000)

  it.each([false, true])('recovers source candidates including propagated bumps and initial versions (first release %s)', async (firstRelease) => {
    const h = await preparedSource(firstRelease)
    const calls: string[][] = []
    const result = await checkReleaseStages({
      cwd: h.cwd,
      env: h.env,
      branch: 'main',
      sourceSha: h.sourceSha,
      spawn: npmSpawn(calls, () => ({ status: 0, stdout: '[]' })),
    })
    expect(result).toMatchObject({ sourceSha: h.sourceSha, candidates: [{ name: 'a', version: firstRelease ? '1.0.0' : '2.0.0' }, { name: 'b', version: '1.0.1' }], matches: [] })
    expect(calls).toEqual(['a', 'b'].map(name => ['stage', 'list', name, '--json', '--registry', `${h.env.npm_config_registry}/`]))
  }, 60_000)

  it('does not query npm when a release plan is blocked', async () => {
    const h = await workspace()
    await h.write('.changeset/test.md', '---\na: invalid\n---\nInvalid intent.\n')
    const calls: string[][] = []
    await expect(checkReleaseStages({ cwd: h.cwd, env: h.env, spawn: npmSpawn(calls, () => ({ status: 0, stdout: '[]' })) })).rejects.toThrow('Release plan is blocked')
    expect(calls).toEqual([])
  }, 60_000)

  it('rejects a source that still has unconsumed release intents', async () => {
    const h = await preparedSource()
    await h.write('.changeset/later.md', '---\na: patch\n---\nLater change.\n')
    await h.write('packages/a/package.json', JSON.stringify({ name: 'a', version: '2.0.1' }))
    h.git('add', '.')
    h.git('-c', 'commit.gpgsign=false', 'commit', '-qm', 'later intent')
    const calls: string[][] = []
    await expect(checkReleaseStages({ cwd: h.cwd, env: h.env, sourceSha: h.git('rev-parse', 'HEAD'), spawn: npmSpawn(calls, () => ({ status: 0, stdout: '[]' })) })).rejects.toThrow('Source contains unconsumed release requests')
    expect(calls).toEqual([])
  }, 60_000)

  it('rejects a source SHA that is not the clean checked-out commit', async () => {
    const h = await preparedSource()
    const calls: string[][] = []
    await expect(checkReleaseStages({
      cwd: h.cwd,
      env: h.env,
      branch: 'main',
      sourceSha: 'a'.repeat(40),
      spawn: npmSpawn(calls, () => ({ status: 0, stdout: '[]' })),
    })).rejects.toThrow('Check out the prepared release commit')
    await h.write('uncommitted.txt', 'dirty')
    await expect(checkReleaseStages({
      cwd: h.cwd,
      env: h.env,
      branch: 'main',
      sourceSha: h.sourceSha,
      spawn: npmSpawn(calls, () => ({ status: 0, stdout: '[]' })),
    })).rejects.toThrow('requires a clean checkout')
    expect(calls).toEqual([])
  }, 60_000)
})
