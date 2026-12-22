import type { MermaidConfig, RenderResult } from 'mermaid'

let sequence = 0

export type MermaidTheme = NonNullable<MermaidConfig['theme']>
const themes: readonly MermaidTheme[] = ['base', 'dark', 'default', 'forest', 'neutral', 'neo', 'neo-dark', 'redux', 'redux-dark', 'redux-color', 'redux-dark-color', 'null']

export function resolveMermaidTheme(dark: boolean, theme: unknown): MermaidTheme {
  if (dark) {
    return 'dark'
  }
  return typeof theme === 'string' && themes.includes(theme as MermaidTheme)
    ? theme as MermaidTheme
    : 'default'
}

export async function renderMermaid(source: string, theme: MermaidTheme): Promise<RenderResult> {
  const { createRenderer } = await import('./mermaid-engine')
  return createRenderer(theme).render(`repoctl-mermaid-${++sequence}`, source)
}
