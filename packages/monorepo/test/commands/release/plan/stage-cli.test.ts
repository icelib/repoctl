import { chmod, rm } from 'node:fs/promises'
import path from 'node:path'
import process from 'node:process'
import { spawnSync } from 'cross-spawn'
import { afterEach, expect, it } from 'vitest'
import { fixture } from './fixture'

const roots: string[] = []
afterEach(async () => {
  await Promise.all(roots.splice(0).map(cwd => rm(cwd, { recursive: true, force: true })))
})

it.each(['match', 'empty', 'auth'])('runs the built preflight through an npm launcher with a %s response', async (mode) => {
  const h = await fixture()
  roots.push(h.cwd)
  const bin = path.join(h.cwd, 'test bin')
  await h.write('test bin/npm.cjs', `
    const args = process.argv.slice(2)
    if (args[0] !== 'stage' || args[1] !== 'list' || !args.includes('--json') || !args.includes('--registry')) {
      throw new Error('Only read-only stage list queries are allowed')
    }
    if (process.env.STAGE_FIXTURE_MODE === 'auth') {
      process.stderr.write('E401 Unauthorized private-fixture-token')
      process.exit(1)
    }
    const items = process.env.STAGE_FIXTURE_MODE === 'match' && args[2] === 'a'
      ? [{id: 'stage-a', packageName: 'a', version: '2.0.0'}]
      : []
    process.stdout.write(JSON.stringify(items))
  `)
  await h.write('test bin/npm', `#!/bin/sh\nexec ${JSON.stringify(process.execPath)} "$(dirname "$0")/npm.cjs" "$@"\n`)
  await chmod(path.join(bin, 'npm'), 0o755)
  await h.write('test bin/npm.cmd', `@echo off\r\n@"${process.execPath}" "%~dp0npm.cjs" %*\r\n`)
  const inheritedEnv: NodeJS.ProcessEnv = h.env
  const pathKey = Object.keys(inheritedEnv).find(key => key.toLowerCase() === 'path') ?? 'PATH'
  const env = {
    ...inheritedEnv,
    [pathKey]: `${bin}${path.delimiter}${inheritedEnv[pathKey] ?? ''}`,
    NODE_ENV: 'production',
    NO_COLOR: '1',
    FORCE_COLOR: '0',
    CONSOLA_LEVEL: '3',
    STAGE_FIXTURE_MODE: mode,
  }
  const result = spawnSync(process.execPath, [path.resolve(import.meta.dirname, '../../../../bin/repo.js'), 'release', 'stage-check'], {
    cwd: h.cwd,
    env,
    encoding: 'utf8',
    timeout: 60_000,
  })
  expect(result.error).toBeUndefined()
  expect(result.status, result.stderr).toBe(mode === 'empty' ? 0 : 1)
  const output = result.stdout + result.stderr
  expect(output).not.toContain('private-fixture-token')
  if (mode === 'match') {
    expect(output).toContain('a@2.0.0')
    expect(output).toContain(`npm stage view stage-a --registry '${h.env.npm_config_registry}/'`)
  }
  else if (mode === 'auth') {
    expect(output).toContain('npm authentication failed')
    expect(output).toContain('staged state is unknown')
  }
  else {
    expect(output).toMatch(/No staged versions match|均未发现匹配的 stage/)
  }
}, 90_000)
