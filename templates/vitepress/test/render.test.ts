import { afterEach, describe, expect, it, vi } from 'vitest'

const engine = vi.hoisted(() => ({ createMermaid: vi.fn() }))
vi.mock('mermaid', () => engine)

afterEach(() => {
  vi.unstubAllGlobals()
  vi.resetAllMocks()
})

describe('Mermaid rendering isolation', () => {
  it('isolates concurrent themes and failed diagrams without creating DOM containers', async () => {
    vi.stubGlobal('document', undefined)
    const first = Promise.withResolvers<{ svg: string }>()
    const instances = [
      { initialize: vi.fn(), render: vi.fn().mockReturnValue(first.promise) },
      { initialize: vi.fn(), render: vi.fn().mockRejectedValue(new Error('Invalid diagram')) },
      { initialize: vi.fn(), render: vi.fn().mockResolvedValue({ svg: '<svg />' }) },
    ]
    for (const instance of instances) {
      engine.createMermaid.mockReturnValueOnce(instance)
    }
    const { renderMermaid } = await import('../.vitepress/mermaid/render')
    const one = renderMermaid('flowchart LR; A-->B', 'forest')
    const two = renderMermaid('invalid', 'dark')
    const failure = expect(two).rejects.toThrow('Invalid diagram')
    const three = renderMermaid('flowchart LR; B-->C', 'neutral')

    await failure
    await expect(three).resolves.toEqual({ svg: '<svg />' })
    first.resolve({ svg: '<svg />' })
    await expect(one).resolves.toEqual({ svg: '<svg />' })
    expect(instances.map(instance => instance.initialize.mock.calls[0]?.[0])).toEqual([
      { theme: 'forest', startOnLoad: false, securityLevel: 'strict' },
      { theme: 'classic-dark', startOnLoad: false, securityLevel: 'strict' },
      { theme: 'neutral', startOnLoad: false, securityLevel: 'strict' },
    ])
    expect(new Set(instances.map(instance => instance.render.mock.calls[0]?.[0])).size).toBe(3)
    for (const instance of instances) {
      expect(instance.render.mock.calls[0]).toHaveLength(2)
    }
  })

  it('keeps the existing default palette', async () => {
    const instance = { initialize: vi.fn(), render: vi.fn().mockResolvedValue({ svg: '<svg />' }) }
    engine.createMermaid.mockReturnValueOnce(instance)
    const { renderMermaid } = await import('../.vitepress/mermaid/render')
    await renderMermaid('flowchart LR; A-->B', 'default')
    expect(instance.initialize).toHaveBeenCalledWith(expect.objectContaining({ theme: 'classic' }))
  })
})
