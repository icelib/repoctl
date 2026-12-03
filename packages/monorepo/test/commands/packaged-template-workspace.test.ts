import { describe, expect, it } from 'vitest'
import { pnpmInstallOptions, registry } from '../../../../scripts/packaged-template/workspace.mjs'

describe('packaged template dependency installation', () => {
  it('reuses local package data and retries transient registry failures', () => {
    expect(pnpmInstallOptions()).toEqual({
      args: ['install', '--ignore-scripts', '--prefer-offline', '--registry', registry],
      env: {
        npm_config_fetch_retries: '5',
        npm_config_fetch_retry_factor: '2',
        npm_config_fetch_retry_mintimeout: '1000',
        npm_config_fetch_retry_maxtimeout: '60000',
        npm_config_fetch_timeout: '120000',
      },
    })
  })
})
