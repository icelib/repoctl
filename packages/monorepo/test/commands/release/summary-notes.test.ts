import type { ReleaseNoteDocument, ReleaseNoteEntry } from '@/commands/release'
import { describe, expect, it } from 'vitest'
import { renderGitHubRelease, renderReleasePullRequest } from '@/commands/release'
import { buildEntries } from '@/commands/release/notes/entries'

function entry(overrides: Partial<ReleaseNoteEntry> = {}): ReleaseNoteEntry {
  return {
    packageName: 'weapp-vite',
    version: '1.2.3',
    category: 'fixes',
    summary: 'fix: 修复发布说明中的重复展示。',
    details: 'fix: 修复发布说明中的重复展示。\n\n保留完整的多段说明。',
    commits: [],
    pullRequests: [],
    issues: [],
    authors: [],
    ...overrides,
  }
}

function document(entries: ReleaseNoteEntry[], packages: ReleaseNoteDocument['packages'] = []): ReleaseNoteDocument {
  return { entries, packages, contributors: [], compareUrls: [] }
}

describe('summary release notes', () => {
  it('groups repeated cross-package summaries and keeps every package version and changelog link', () => {
    const packages = Array.from({ length: 320 }, (_, index) => ({
      name: `@weapp-vite/package-${index}`,
      version: '1.2.3',
      previousVersion: '1.2.2',
      changelogPath: `packages/package-${index}`,
    }))
    const entries = packages.map((pkg, index) => entry({
      packageName: pkg.name,
      version: pkg.version,
      commits: [{ sha: `${String(index).padStart(7, '0')}abcdef`, subject: 'fix: shared release change', packages: [pkg.name] }],
      pullRequests: [1374],
    }))
    const body = renderReleasePullRequest(document(entries, packages), {
      summary: true,
      locale: 'zh-CN',
      repository: 'weapp-vite/weapp-vite',
    })

    expect(body.length).toBeLessThan(65536)
    expect(body.match(/^- .*修复发布说明中的重复展示。/gm)).toHaveLength(1)
    expect(body).toContain('影响 320 个包')
    expect(body).toContain('[#1374](https://github.com/weapp-vite/weapp-vite/pull/1374)')
    expect(body).toContain('`@weapp-vite/package-0`')
    expect(body).toContain('`@weapp-vite/package-319`')
    expect(body).toContain('1.2.2')
    expect(body).toContain('1.2.3')
    expect(body).toContain('[CHANGELOG](packages/package-0/CHANGELOG.md)')
  })

  it('removes conventional prefixes and keeps summary metadata on the summary line', () => {
    const body = renderReleasePullRequest(document([
      entry({
        category: 'features',
        summary: 'feat(constants): 新增 Web Runtime 派生目标与共享判定函数名契约 新增共享契约详情。',
        details: 'feat(constants): 新增 Web Runtime 派生目标与共享判定函数名契约\n新增共享契约详情。',
        commits: [{ sha: 'ec8226319cfa23340dc0ea51b96de3e026b311ed', subject: 'feat(constants): add runtime contract' }],
      }),
    ]), { summary: true, locale: 'zh-CN', repository: 'weapp-vite/weapp-vite' })

    expect(body).toContain('- **新增 Web Runtime 派生目标与共享判定函数名契约** · [`ec82263`](https://github.com/weapp-vite/weapp-vite/commit/ec8226319cfa23340dc0ea51b96de3e026b311ed)')
    expect(body).not.toMatch(/^- \*\*feat\(constants\):/mu)
    expect(body).not.toContain('新增共享契约详情。**')
    expect(body).not.toContain('(影响 1 个包)')
    expect(body).not.toContain('影响 1 个包')
  })

  it('shortens long summaries while preserving the full release details', () => {
    const details = `feat(constants): 新增 Web Runtime 派生目标与共享判定函数名契约 ${'新增共享运行时契约'.repeat(20)}`
    const entryWithLongSummary = entry({ category: 'features', summary: details, details })
    const body = renderReleasePullRequest(document([entryWithLongSummary]), { summary: true, locale: 'zh-CN' })
    const summaryLine = body.split('\n').find(line => line.startsWith('- **'))
    const summary = summaryLine?.match(/^- \*\*(.+)\*\*/)?.[1]

    expect(summary).toBeDefined()
    expect(Array.from(summary ?? '')).toHaveLength(120)
    expect(summary).toMatch(/\.\.\.$/u)
    expect(body).toContain(details)

    const release = renderGitHubRelease(document([entryWithLongSummary]), { summary: true, locale: 'zh-CN' })
    expect(release).toMatch(/<summary>[^<]{117}\.\.\.<\/summary>/u)
    expect(release).toContain(details)
  })

  it('uses the original first line as the summary title when details continue on later lines', () => {
    const headline = 'feat(constants): 新增 Web Runtime 派生目标与共享判定函数名契约'
    const details = `${headline}\n新增共享契约详情与依赖展开规则。`
    const entryWithDetails = entry({
      category: 'features',
      summary: details.replace(/\n/g, ' '),
      details,
    })
    const pullRequest = renderReleasePullRequest(document([entryWithDetails]), { summary: true, locale: 'zh-CN' })
    const release = renderGitHubRelease(document([entryWithDetails]), { summary: true, locale: 'zh-CN' })

    expect(pullRequest).toContain('- **新增 Web Runtime 派生目标与共享判定函数名契约**')
    expect(pullRequest).not.toContain('新增共享契约详情。**')
    expect(pullRequest).toContain('新增共享契约详情与依赖展开规则。')
    expect(release).toContain('<summary>新增 Web Runtime 派生目标与共享判定函数名契约</summary>')
    expect(release).toContain('新增共享契约详情与依赖展开规则。')
  })

  it('keeps category and source-reference boundaries when grouping equal summaries', () => {
    const sameSummary = 'fix: 同步一项公共修复。'
    const entries = [
      entry({ packageName: 'a', summary: sameSummary, pullRequests: [10] }),
      entry({ packageName: 'b', summary: sameSummary, pullRequests: [10] }),
      entry({ packageName: 'c', summary: sameSummary, pullRequests: [11] }),
      entry({ packageName: 'd', summary: sameSummary, category: 'features', pullRequests: [10] }),
      entry({ packageName: 'e', summary: 'fix: 独立修复。', pullRequests: [10] }),
    ]
    const body = renderReleasePullRequest(document(entries), { summary: true, locale: 'zh-CN' })

    expect(body.match(/同步一项公共修复。/g)).toHaveLength(3)
    expect(body.match(/新功能[\s\S]*同步一项公共修复。/)).not.toBeNull()
    expect(body).toContain('影响 2 个包')
    expect(body).not.toContain('影响 1 个包')
    expect(body).toContain('独立修复。')
  })

  it('separates consecutive detail blocks so GitHub parses the following summary as Markdown', () => {
    const body = renderReleasePullRequest(document([
      entry({ packageName: 'first', summary: 'fix: 第一条修复。' }),
      entry({ packageName: 'second', summary: 'fix: 第二条修复。' }),
    ]), { summary: true, locale: 'zh-CN' })

    expect(body).toContain('</details>\n\n- **第二条修复。**')
    expect(body).not.toContain('</details>\n- **第二条修复。**')
  })

  it('shows the first Chinese sentence and folds the exact full GitHub Release text with links and emoji', () => {
    const details = 'fix: 修复中文调用边界。\n\n第二段保留 **完整格式**、[参考链接](https://example.test/docs) 和 🚀。'
    const release = renderGitHubRelease(document([
      entry({
        summary: details,
        details,
        commits: [{ sha: 'abcdef0123456789', subject: 'fix: preserve complete release text' }],
        pullRequests: [1374],
        issues: [81],
      }),
    ]), { summary: true, locale: 'zh-CN', repository: 'weapp-vite/weapp-vite' })

    expect(release).toContain('<summary>修复中文调用边界。</summary>')
    expect(release).toContain(details)
    expect(release).toContain('[#1374](https://github.com/weapp-vite/weapp-vite/pull/1374)')
    expect(release).toContain('[#81](https://github.com/weapp-vite/weapp-vite/issues/81)')
    expect(release).toContain('[`abcdef0`](https://github.com/weapp-vite/weapp-vite/commit/abcdef0123456789)')
    expect(release.match(/<details>/g)).toHaveLength(1)
    expect(release.match(/<\/details>/g)).toHaveLength(1)
  })

  it('uses summary rendering by default and preserves full rendering as an explicit fallback', () => {
    const defaultBody = renderReleasePullRequest(document([
      entry({ packageName: 'weapp-vite', summary: 'fix: keep the complete entry visible.' }),
    ]), { locale: 'en' })
    const summaryBody = renderReleasePullRequest(document([
      entry({ packageName: 'weapp-vite', summary: 'fix: keep the complete entry visible.' }),
    ]), { summary: true, locale: 'en' })
    const fullBody = renderReleasePullRequest(document([
      entry({ packageName: 'weapp-vite', summary: 'fix: keep the complete entry visible.' }),
    ]), { summary: false, locale: 'en' })

    expect(defaultBody).toBe(summaryBody)
    expect(defaultBody).toContain('- **keep the complete entry visible.**')
    expect(defaultBody).not.toContain('weapp-vite@1.2.3')
    expect(fullBody).toContain('- **weapp-vite@1.2.3**: fix: keep the complete entry visible.')
    expect(fullBody).not.toContain('Complete notes')
    expect(fullBody).not.toContain('<details>')
  })

  it('keeps summary maintenance notes inside one collapsed section', () => {
    const body = renderReleasePullRequest(document([
      entry({ category: 'maintenance', summary: 'chore: 更新依赖锁文件。', details: 'chore: 更新依赖锁文件。\n\n保留依赖升级明细。' }),
    ]), { summary: true, locale: 'zh-CN' })

    expect(body).toContain('保留依赖升级明细。')
    expect(body.match(/<details>/g)).toHaveLength(1)
    expect(body.match(/<\/details>/g)).toHaveLength(1)
    expect(body).not.toContain('<summary>完整说明</summary>')
  })

  it('indents multiline maintenance details so nested dependency lists stay attached', () => {
    const body = renderReleasePullRequest(document([
      entry({
        category: 'maintenance',
        summary: 'chore: 自动补充依赖升级发布记录。',
        details: 'chore: 自动补充依赖升级发布记录。\n涉及包：\n- @mpcore/vitest：devDependencies.@vitest/browser\n- @weapp-vite/ast-native：devDependencies.vitest',
      }),
    ]), { locale: 'zh-CN' })

    expect(body).toContain('  涉及包：\n  - @mpcore/vitest：devDependencies.@vitest/browser\n  - @weapp-vite/ast-native：devDependencies.vitest')
    expect(body).not.toMatch(/^- @mpcore\/vitest：/mu)
    expect(body).not.toMatch(/^- @weapp-vite\/ast-native：/mu)
  })

  it('preserves nested dependency indentation from changelog entries', () => {
    const entries = buildEntries({
      name: '@release-fixture/dependencies',
      version: '1.2.3',
      content: [
        '### Patch Changes',
        '',
        '- chore(deps): 自动补充依赖升级发布记录。',
        '  涉及包：',
        '  - @mpcore/vitest：devDependencies.@vitest/browser',
        '  - @weapp-vite/ast-native：devDependencies.vitest',
      ].join('\n'),
    }, [])
    const body = renderReleasePullRequest(document(entries), { locale: 'zh-CN' })

    expect(entries).toHaveLength(1)
    expect(entries[0]?.details).toContain('\n  - @mpcore/vitest：devDependencies.@vitest/browser')
    expect(body).toContain('  涉及包：\n  - @mpcore/vitest：devDependencies.@vitest/browser\n  - @weapp-vite/ast-native：devDependencies.vitest')
    expect(body).not.toMatch(/^- @mpcore\/vitest：/mu)
    expect(body).not.toMatch(/^- @weapp-vite\/ast-native：/mu)
  })
})
