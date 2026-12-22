import type { MermaidConfig } from 'mermaid'
import { createMermaid } from 'mermaid'

export function createRenderer(theme: NonNullable<MermaidConfig['theme']>) {
  const mermaid = createMermaid()
  // Each diagram owns its configuration, including concurrent theme redraws.
  mermaid.initialize({
    startOnLoad: false,
    securityLevel: 'strict',
    theme: theme === 'default' ? 'classic' : theme === 'dark' ? 'classic-dark' : theme,
  })
  return mermaid
}
