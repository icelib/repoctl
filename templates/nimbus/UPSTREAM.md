# Upstream source

This template adapts the static empty starter from [Cloudflare Nimbus](https://github.com/cloudflare/nimbus), released under the MIT license (see `LICENSE`).

- Starter tag: `templates-v0.7.9`
- Starter commit: `aae348048a8c659f84c39696ee6b20c2ad2f5ae2`
- Nimbus package: `@cloudflare/nimbus-docs@0.17.0`
- Nimbus release commit: `1951de5cc3e420a5e672f192c334584216716c1e`
- Astro: `7.4.0`

Nimbus declares Astro `>=7.2.6 <8`; Astro `7.4.0` requires Node `>=22.22.0`. This workspace applies the stricter security baseline `^22.23.4 || ^24.22.1 || >=26.12.1` and recommends Node.js 24.22.1 LTS. The repository validates builds, Astro diagnostics and TypeScript checks with TypeScript `6.0.3` and Vite `8.3.4`. Resolved dependencies are recorded in the monorepo's root `pnpm-lock.yaml`; generated projects use their own root workspace lockfile.

The Astro checker uses a WASM runtime whose peer range also admits prerelease version 2. This template provides `@emnapi/runtime` 1.x to match its `@emnapi/core` 1.x dependency. Mixing core 1.x with runtime 2 can prevent the checker from loading while `astro check` still exits successfully. The packaged regression checks that the checker imports and rejects an invalid Astro component after a fresh installation.

Agent endpoint routes and the content-loading approach come from that starter. The bilingual layout, navigation, search interface, examples and workspace checks are repoctl adaptations. These files are maintained locally; generating a project never downloads the upstream starter.

The local head component emits page-specific language metadata because the upstream head uses the site-wide locale. Client scripts are emitted as external assets so Astro does not inline them before Vite finalizes Pagefind's dynamic import.

The package version and starter tag were checked against published package metadata. `nimbus.json` records the reviewed package API baseline. The original full starter was not copied wholesale, so upstream starter diffs are not a claim that every local file is an unmodified upstream component.

## Nimbus 0.17.0 upgrade review

The `0.16.0` → `0.17.0` review follows the installed package's `nimbus-docs migrate --dry-run --json` report and the release's [upgrade manifest](https://github.com/cloudflare/nimbus/blob/1951de5cc3e420a5e672f192c334584216716c1e/packages/nimbus-docs/src/_internal/upgrade-manifest.json).

| Required review | Template decision |
| --- | --- |
| `api-body-request-example` | No API collection or copied `ApiBody` component exists. No component replacement is needed. |
| `api-catalog-published-specs` | No API collection or versioned spec exists, so there are no specs to publish or hide. |
| `api-version-id-format` | No API versions are configured. |
| `version-switcher-keeps-query` | No query-versioned API or copied `VersionSwitcher` exists. |
| `page-collections-from-helpers` | The only collection uses `defineCollection(docsCollection())`; there are no plain-loader page collections or rendering overrides. |
| `generated-agent-discovery-routes` | Neither `public/` nor `src/pages/` owns the generated discovery paths. Nimbus generates both discovery documents and homepage Link headers; packaged regression checks validate their resources and static header rules. |

The site remains static. Its existing Markdown/MDX and LLM endpoint factories stay valid. Optional copied-sidebar, browser WebMCP and server-rendering changes are not adopted. There is no project `skills/` directory to publish. Existing `robots.txt` policy is preserved; the new starter's optional AI training Content Signals are not adopted implicitly.

For a subpath deployment, publish the generated `.well-known/` directory at the origin root and apply its header rules there. Hosts that do not consume `_headers` need equivalent native header configuration; see the [agent deployment guidance](https://nimbus-docs.com/ai/docs-for-agents/).

## repoctl channel integration

The project-owned `src/lib/deployment.ts` resolves `repoctl/docs-context` before `defineNimbusConfig`, so Nimbus 0.17.0 receives one origin for Astro metadata, baked Markdown/LLM endpoints and agent discovery. A final config assertion rejects hosting-environment origin drift. Preview disables sitemap generation but does not mark content entries noindex, preserving Nimbus discovery and Pagefind indexing. The local head adds crawler restrictions independently; explicit content `searchable: true` is honored even with authored noindex.

The channel integration follows Nimbus's build hook and merges only marked repoctl X-Robots-Tag fields into `_headers`. Nimbus's discovery markers, Link headers and owner headers remain intact across channel switches. Preview/stable is a repoctl adaptation, not an upstream version migration; the reviewed Nimbus 0.17.0 baseline is unchanged. Existing origin-root `.well-known/` hosting instructions still apply with Astro `base`.

## Nimbus 0.20.0 upgrade review

The `0.19.4` → `0.20.0` review uses the installed package's `nimbus-docs migrate --dry-run --json` and `nimbus-docs check --json` reports. The migration plan contains no automatic source edits. Its two required reviews are resolved as follows:

| Required review | Template decision |
| --- | --- |
| `dependency-runtime-requirements` | The workspace's Node range starts at 22.23.4, 24.22.1 or 26.12.1, and Astro is pinned to 7.4.12. Both exceed Nimbus's Node 22.23.4 and Astro 7.2.10 minimums. No runtime policy change is required. |
| `agent-route-shape` | Markdown and MDX factories live in `[...slug]/index.md.ts` and `[...slug]/index.mdx.ts`; LLM factories use static `llms.txt` and `llms-full.txt` filenames. No route wraps a factory GET or changes its body. The layout and head already guard optional `markdownUrl` values. The preflight reports no route-shape or TypeScript findings. |

The optional starter, layout, language, shortcut and API-component changes were reviewed. This template owns its bilingual layouts and search UI, retains its site and section LLM routes, and has no API reference components; those optional changes are not adopted. The existing page-language implementation remains in place.

After recording these decisions, `nimbus-docs migrate --yes --json` advances `lastReviewedNimbusVersion` to 0.20.0. The template keeps TypeScript 6.0.3 for Volar compatibility, Vite 8.3.8 and the existing WASM runtime isolation. Packaged regression checks cover the bilingual Markdown/MDX and LLM surfaces, agent discovery, real Pagefind search, and preview → stable → preview builds.

## Nimbus 0.20.1 upgrade review

The `0.20.0` → `0.20.1` review found no required migrations and no source changes to apply. The template's custom layout and component integrations remain compatible with the patch release, so the review baseline advances to 0.20.1 without rewriting generated files.

## Nimbus 0.20.2 upgrade review

The `0.20.1` → `0.20.2` review returned no migrations or required reviews. The template remains compatible with the patch release, so `nimbus.json` advances its review baseline to 0.20.2 without source changes.

## Nimbus 0.21.1 upgrade review

The `0.20.2` → `0.21.1` migration dry-run contains no automatic edits or required reviews. Its optional `api-field-toggles` and `framework-coordinates-route` reviews do not apply because this template has neither copied API field components nor a project-owned API coordinates route. The project-owned bilingual layouts and search remain in place.

After this review, `nimbus-docs migrate --yes --json` records 0.21.1 in `nimbus.json`. The template uses Astro 7.5.3 and retains TypeScript 6.0.3 and the workspace's existing Node support range. Static preflight cannot resolve the computed `site` value, which is validated during the production build. Packaged checks cover both languages, Markdown and MDX exports, agent endpoints, Pagefind search and preview → stable → preview builds.
