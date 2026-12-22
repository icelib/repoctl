import type { queryNpm } from '../registry/cli'
import { valid } from 'semver'
import { ReleaseCommandError } from '../errors'

export interface NpmStage {
  id: string
  packageName: string
  version: string
}

export function parseStages(output: string, packageName: string): NpmStage[] {
  let parsed: unknown
  try {
    parsed = JSON.parse(output)
  }
  catch {
    throw new ReleaseCommandError(`npm stage list returned invalid JSON for ${packageName}, so staged state is unknown`)
  }

  if (!Array.isArray(parsed)) {
    throw new ReleaseCommandError(`npm stage list returned an unsupported response for ${packageName}, so staged state is unknown`)
  }

  return parsed.map((item) => {
    if (!item || typeof item !== 'object' || Array.isArray(item)
      || typeof (item as { id?: unknown }).id !== 'string' || !/^[a-z0-9][\w-]*$/i.test((item as { id: string }).id)
      || typeof (item as { packageName?: unknown }).packageName !== 'string' || !(item as { packageName: string }).packageName
      || typeof (item as { version?: unknown }).version !== 'string' || valid((item as { version: string }).version) !== (item as { version: string }).version) {
      throw new ReleaseCommandError(`npm stage list returned an invalid stage entry for ${packageName}, so staged state is unknown`)
    }
    const value = item as NpmStage
    if (value.packageName !== packageName) {
      throw new ReleaseCommandError(`npm stage list returned a different package while querying ${packageName}, so staged state is unknown`)
    }
    return { id: value.id, packageName: value.packageName, version: value.version }
  })
}

export function stageListFailure(packageName: string, result: Awaited<ReturnType<typeof queryNpm>>) {
  const output = `${String(result.stdout ?? '')}\n${String(result.stderr ?? '')}`
  if (/\b(?:E401|E403|ENEEDAUTH|EOTP)\b|not logged in|authentication required/i.test(output)) {
    return new ReleaseCommandError(`npm authentication failed while checking ${packageName}, so staged state is unknown`)
  }
  if (/unknown command|unknown subcommand|not a command|invalid command/i.test(output)) {
    return new ReleaseCommandError(`npm stage list is unavailable while checking ${packageName}. Please install a supported npm CLI version`)
  }
  if ((result.error as NodeJS.ErrnoException | undefined)?.code === 'ENOENT') {
    return new ReleaseCommandError('npm was not found in PATH, so staged state is unknown')
  }
  if ((result.error as NodeJS.ErrnoException | undefined)?.code === 'ETIMEDOUT' || /timed out|timeout/i.test(result.error?.message ?? '')) {
    return new ReleaseCommandError(`npm stage list timed out for ${packageName}, so staged state is unknown`)
  }
  return new ReleaseCommandError(`npm stage list failed for ${packageName}. Please check registry access and authentication because staged state is unknown`)
}
