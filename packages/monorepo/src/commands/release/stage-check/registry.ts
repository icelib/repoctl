import type { PublishedPackage, ReleaseOptions } from '../types'
import { createRequire } from 'node:module'
import path from 'node:path'
import Config from '@npmcli/config'
import definitionsModule from '@npmcli/config/lib/definitions/index.js'
import { getWorkspacePackages } from '../../../core/workspace'
import { ReleaseCommandError } from '../errors'
import { getReleaseEnv } from '../shared'

const require = createRequire(import.meta.url)

/** 对齐 pnpm publish 的 registry 优先级，凭据始终由 npm 自行读取。 */
export async function stageRegistries(options: ReleaseOptions, candidates: PublishedPackage[]) {
  const config = new Config({ ...definitionsModule, npmPath: path.dirname(require.resolve('@npmcli/config/package.json')), argv: [], cwd: options.cwd, env: getReleaseEnv(options) })
  try {
    await config.load()
    if (!config.validate()) {
      throw new Error('Invalid npm configuration')
    }
  }
  catch {
    throw new ReleaseCommandError('Could not read valid npm configuration. Please check registry and authentication in .npmrc')
  }

  const packages = await getWorkspacePackages(options.cwd)
  return new Map(candidates.map((candidate) => {
    const pkg = packages.find(pkg => pkg.manifest.name === candidate.name)
    if (!pkg) {
      throw new ReleaseCommandError(`Cannot resolve the publish registry for ${candidate.name}, so staged state is unknown`)
    }
    const { publishConfig } = pkg.manifest as typeof pkg.manifest & { publishConfig?: { registry?: unknown } }
    const scope = candidate.name.startsWith('@') ? candidate.name.split('/')[0] : undefined
    const selected = publishConfig?.registry ?? (scope ? config.flat[`${scope}:registry`] : undefined) ?? config.flat['registry']
    try {
      if (typeof selected !== 'string') {
        throw new TypeError('Invalid registry')
      }
      const registry = new URL(selected)
      if (!['https:', 'http:'].includes(registry.protocol) || registry.username || registry.password || registry.search || registry.hash) {
        throw new Error('Invalid registry')
      }
      return [candidate.name, registry.href] as const
    }
    catch {
      throw new ReleaseCommandError(`Invalid publish registry for ${candidate.name}. Please use an HTTP(S) URL without embedded credentials, queries or fragments`)
    }
  }))
}
