import { rm } from 'node:fs/promises'
import { afterEach, expect, it } from 'vitest'
import { stageRegistries } from '@/commands/release/stage-check/registry'
import { fixture } from './fixture'

const roots: string[] = []
afterEach(async () => {
  await Promise.all(roots.splice(0).map(cwd => rm(cwd, { recursive: true, force: true })))
})

it('resolves publishConfig, scoped and default registries without exposing credentials', async () => {
  const h = await fixture()
  roots.push(h.cwd)
  await h.write('packages/a/package.json', JSON.stringify({ name: '@acme/a', version: '1.0.0', publishConfig: { registry: 'https://publish.example.invalid/' } }))
  await h.write('packages/b/package.json', JSON.stringify({ name: '@acme/b', version: '1.0.0' }))
  await h.write('.npmrc', `registry=${h.env.npm_config_registry}\n@acme:registry=https://scope.example.invalid/\n//scope.example.invalid/:_authToken=private-token\n`)
  const candidates = ['@acme/a', '@acme/b', 'consumer'].map(name => ({ name, version: '1.0.0' }))
  const result = await stageRegistries({ cwd: h.cwd, env: h.env }, candidates)
  expect([...result]).toEqual([
    ['@acme/a', 'https://publish.example.invalid/'],
    ['@acme/b', 'https://scope.example.invalid/'],
    ['consumer', `${h.env.npm_config_registry}/`],
  ])
  expect(JSON.stringify([...result])).not.toContain('private-token')
})

it.each(['https://user:private-token@registry.example.invalid/', 'file:///tmp/registry', 'https://registry.example.invalid/?token=private-token'])('rejects an unsafe publish registry', async (registry) => {
  const h = await fixture()
  roots.push(h.cwd)
  await h.write('packages/a/package.json', JSON.stringify({ name: 'a', version: '1.0.0', publishConfig: { registry } }))
  const result = stageRegistries({ cwd: h.cwd, env: h.env }, [{ name: 'a', version: '1.0.1' }])
  await expect(result).rejects.toThrow('Invalid publish registry for a')
  await expect(result).rejects.not.toThrow('private-token')
})
