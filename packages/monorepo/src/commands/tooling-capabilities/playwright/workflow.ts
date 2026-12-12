import type { CapabilitySettings } from './files'
import YAML from 'yaml'
import { defaultNodeVersion } from '../../../core/runtime/node'

export function playwrightWorkflow({ workspace }: CapabilitySettings) {
  // Names and paths come from normalized settings, never arbitrary shell snippets.
  const filter = `'${workspace.name}'`
  const run = `pnpm --filter ${filter}`
  return YAML.stringify({
    name: `E2E ${workspace.name}`,
    on: { pull_request: {}, workflow_dispatch: {} },
    permissions: { contents: 'read' },
    jobs: {
      e2e: {
        'runs-on': 'ubuntu-latest',
        'timeout-minutes': 15,
        'env': { CI: 'true' },
        'steps': [
          { uses: 'actions/checkout@3d3c42e5aac5ba805825da76410c181273ba90b1' },
          { uses: 'pnpm/action-setup@73e46992e05b19abd31f2f3c20e0e7370d762115' },
          { uses: 'actions/setup-node@8fccf151e3ba8038c300f83b40c8fd1e94f9c5ce', with: { 'node-version': defaultNodeVersion } },
          { name: 'Install workspace dependencies', run: 'pnpm install --frozen-lockfile' },
          { name: 'Build application dependencies', run: `pnpm exec turbo run build --filter=${filter}...` },
          { name: 'Lint E2E configuration and tests', run: `${run} run lint` },
          { name: 'Check E2E types', run: `${run} run typecheck` },
          { name: 'Install Chromium explicitly', run: `${run} exec playwright install --with-deps chromium` },
          { name: 'Run headless E2E', run: `${run} run test:e2e` },
          { name: 'Upload report and failure traces', if: ['$', '{{ always() }}'].join(''), uses: 'actions/upload-artifact@cf430e030ddbb5b0abf93d22962f4752f3646cd9', with: { 'name': workspace.name.replace(/[^a-z0-9-]/gi, '-'), 'path': `${workspace.directory}/playwright-report\n${workspace.directory}/test-results`, 'retention-days': 7 } },
        ],
      },
    },
  })
}
