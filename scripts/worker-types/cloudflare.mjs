import assert from 'node:assert/strict'
import { existsSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { createServer } from 'node:net'
import path from 'node:path'
import process from 'node:process'
import { setTimeout as delay } from 'node:timers/promises'
import { execa } from 'execa'
import { run } from './workspace.mjs'

async function availablePort() {
  const server = createServer()
  await new Promise((resolve, reject) => {
    server.once('error', reject)
    server.listen(0, '127.0.0.1', resolve)
  })
  const { port } = server.address()
  await new Promise(resolve => server.close(resolve))
  return port
}

async function withServer(cwd, args, check, port) {
  // Launch cf directly so termination reaches its dev-server delegate on every OS.
  const command = args[0] === 'exec'
    ? [path.join(cwd, 'node_modules/cf/bin/cf'), ...args.slice(2)]
    : [path.join(cwd, 'dist/node-entry.mjs')]
  const child = execa(process.execPath, command, {
    cwd,
    reject: false,
    env: { WRANGLER_SEND_METRICS: 'false', BROWSER: 'none', NO_COLOR: '1' },
    timeout: 90_000,
    forceKillAfterDelay: 3000,
  })
  let log = ''
  child.stdout.on('data', (data) => {
    log += data
  })
  child.stderr.on('data', (data) => {
    log += data
  })
  console.log(`Checking ${path.basename(cwd)} ${args.join(' ')}...`)
  const base = `http://127.0.0.1:${port}`
  try {
    let ready = false
    for (let attempt = 0; attempt < 120; attempt++) {
      assert.ok(child.exitCode === null || child.exitCode === undefined, `Dev server exited: ${log}`)
      try {
        const response = await fetch(base, { signal: AbortSignal.timeout(500) })
        await response.arrayBuffer()
        if (response.ok) {
          ready = true
          break
        }
      }
      catch {}
      await delay(250)
    }
    assert.ok(ready, `Dev server did not become ready: ${log}`)
    await check(base)
  }
  finally {
    if (process.platform === 'win32') {
      await execa('taskkill', ['/pid', String(child.pid), '/T', '/F'], { reject: false })
    }
    else {
      child.kill('SIGTERM')
    }
    await child
  }
}

export async function checkCloudflareWorkflows(workspace) {
  console.log('Checking packaged Cloudflare deployment and development workflows...')
  for (const name of ['client', 'server']) {
    console.log(`Checking ${name} deployment output...`)
    const cwd = path.join(workspace, 'apps', name)
    // Cold output catches scripts that accidentally deploy stale static assets.
    rmSync(path.join(cwd, '.cloudflare/output'), { recursive: true, force: true })
    const dryRun = run('pnpm', ['run', 'deploy:dry-run'], cwd, { includeStderr: true })
    assert.match(dryRun, /--dry-run: exiting now/)
    const preview = run('pnpm', ['run', 'deploy:preview', '--dry-run'], cwd, { includeStderr: true })
    assert.match(preview, /--dry-run: exiting now/)
    assert.ok(existsSync(path.join(cwd, '.cloudflare/output/v1')))
    const config = JSON.parse(readFileSync(path.join(cwd, '.cloudflare/output/v1/workers/default/worker.config.json'), 'utf8'))
    assert.deepEqual(config.compatibilityFlags, ['nodejs_compat'])
    assert.equal(config.compatibilityDate, '2025-10-16')
    assert.equal(config.observability.enabled, true)
    if (name === 'client') {
      assert.equal(config.name, 'monorepo-client')
      assert.deepEqual(config.assets, { notFoundHandling: 'single-page-application', runWorkerFirst: ['/api', '/api/*'] })
    }
    else {
      assert.equal(config.name, 'monorepo-service')
    }
  }

  const client = path.join(workspace, 'apps/client')
  const clientPort = await availablePort()
  await withServer(client, ['exec', 'cf', 'dev', '--', '--port', String(clientPort)], async (base) => {
    assert.match(await (await fetch(base)).text(), /<div id="app">/)
    assert.deepEqual(await (await fetch(`${base}/api`)).json(), { message: 'Hello World' })
  }, clientPort)

  const server = path.join(workspace, 'apps/server')
  const serverPort = await availablePort()
  await withServer(server, ['exec', 'cf', 'dev', '--', '--port', String(serverPort)], async (base) => {
    assert.match(await (await fetch(base)).text(), /<h1>/)
  }, serverPort)
  // Keep the Node default unchanged, using a free port only in this fixture.
  const configPath = path.join(server, 'src/config.ts')
  const nodeConfig = readFileSync(configPath, 'utf8')
  assert.match(nodeConfig, /8787/)
  const nodePort = await availablePort()
  try {
    writeFileSync(configPath, nodeConfig.replace('8787', String(nodePort)))
    run('pnpm', ['node:build'], server)
    await withServer(server, ['run', 'node:start'], async (base) => {
      assert.match(await (await fetch(base)).text(), /<h1>/)
    }, nodePort)
  }
  finally {
    writeFileSync(configPath, nodeConfig)
  }

  const rollback = run('pnpm', ['exec', 'cf', 'workers', 'deployments', 'create', '--worker', 'monorepo-service', '--strategy', 'percentage', '--versions', '[{"version_id":"00000000-0000-4000-8000-000000000001","percentage":100}]', '--dry-run'], server)
  const request = JSON.parse(rollback)
  assert.equal(request.method, 'POST')
  assert.match(request.url, /\/workers\/scripts\/monorepo-service\/deployments/)
  assert.equal(request.body.versions[0].percentage, 100)
  assert.equal(request.body.versions[0].version_id, '00000000-0000-4000-8000-000000000001')
  assert.equal(request.query?.force, undefined)
  console.log(`Cloudflare workflow checks passed on ${process.platform}.`)
}
