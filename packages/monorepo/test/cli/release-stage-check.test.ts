import { spawnSync } from 'node:child_process'
import path from 'node:path'
import process from 'node:process'
import { Command } from 'commander'
import { afterEach, expect, it, vi } from 'vitest'
import { registerReleaseStageCheck } from '@/cli/commands/release/stage-check'

const mocks = vi.hoisted(() => ({ checkReleaseStages: vi.fn(), success: vi.fn(), error: vi.fn(), info: vi.fn() }))
vi.mock('@/commands/release/stage-check', () => ({ checkReleaseStages: mocks.checkReleaseStages }))
vi.mock('@/core/logger', () => ({ logger: { success: mocks.success, error: mocks.error, info: mocks.info } }))

const initialExitCode = process.exitCode
afterEach(() => {
  vi.resetAllMocks()
  process.exitCode = initialExitCode
})

async function run(args: string[] = []) {
  process.exitCode = undefined
  const program = new Command()
  registerReleaseStageCheck(program.command('release'), '.')
  await program.parseAsync(['release', 'stage-check', ...args], { from: 'user' })
}

it('registers release stage-check with prepared-source options in the built CLI', () => {
  const cli = path.resolve(import.meta.dirname, '../../bin/repo.js')
  const result = spawnSync(process.execPath, [cli, 'release', 'stage-check', '--help'], {
    cwd: path.resolve(import.meta.dirname, '../../../..'),
    encoding: 'utf8',
    env: { ...process.env, NODE_ENV: 'production', NO_COLOR: '1', FORCE_COLOR: '0' },
    timeout: 30_000,
  })

  expect(result.error).toBeUndefined()
  expect(result.status, result.stderr).toBe(0)
  expect(result.stdout).toContain('stage-check')
  expect(result.stdout).toContain('--source-sha <sha>')
  expect(result.stdout).toContain('--branch <branch>')
})

it('reports a conflicting stage with exact inspection guidance and exits nonzero', async () => {
  mocks.checkReleaseStages.mockResolvedValue({
    candidates: [{ name: 'a', version: '1.0.1' }],
    matches: [{ id: 'stage-a', packageName: 'a', version: '1.0.1', registry: 'https://registry.example.invalid/' }],
  })
  const sourceSha = 'a'.repeat(40)
  await run(['--branch', 'main', '--source-sha', sourceSha])
  expect(mocks.checkReleaseStages).toHaveBeenCalledExactlyOnceWith({ cwd: '.', branch: 'main', sourceSha })
  expect(mocks.error).toHaveBeenCalledWith(expect.stringContaining('a@1.0.1'))
  expect(mocks.error).toHaveBeenCalledWith(expect.stringContaining('npm stage view stage-a --registry \'https://registry.example.invalid/\''))
  expect(mocks.success).not.toHaveBeenCalled()
  expect(process.exitCode).toBe(1)
})

it('quotes registry paths in the POSIX inspection command', async () => {
  mocks.checkReleaseStages.mockResolvedValue({
    candidates: [{ name: 'a', version: '1.0.1' }],
    matches: [{ id: 'stage-a', packageName: 'a', version: '1.0.1', registry: 'https://registry.example.invalid/a\'$(command)/' }],
  })
  await run()
  expect(mocks.error).toHaveBeenCalledWith(expect.stringContaining('npm stage view stage-a --registry \'https://registry.example.invalid/a\'\\\'\'$(command)/\''))
  expect(process.exitCode).toBe(1)
})

it('reports successful candidate checks only when there are no matching stages', async () => {
  mocks.checkReleaseStages.mockResolvedValue({ candidates: [{ name: 'a', version: '1.0.1' }], matches: [] })
  await run()
  expect(mocks.success).toHaveBeenCalledExactlyOnceWith(expect.stringContaining('1'))
  expect(mocks.error).not.toHaveBeenCalled()
  expect(process.exitCode).toBeUndefined()
})

it('distinguishes an empty plan and suggests prepared-source inspection', async () => {
  mocks.checkReleaseStages.mockResolvedValue({ candidates: [], matches: [] })
  await run()
  expect(mocks.info).toHaveBeenCalledExactlyOnceWith(expect.stringContaining('--source-sha'))
  expect(mocks.success).not.toHaveBeenCalled()
  expect(process.exitCode).toBeUndefined()
})

it('exits nonzero when stage state is unknown', async () => {
  mocks.checkReleaseStages.mockRejectedValue(new Error('staged state is unknown'))
  await run()
  expect(mocks.error).toHaveBeenCalledExactlyOnceWith('staged state is unknown')
  expect(mocks.success).not.toHaveBeenCalled()
  expect(process.exitCode).toBe(1)
})
