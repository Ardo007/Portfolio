import type { CSSProperties } from 'react'
import { Toaster as Sonner } from 'sonner'

function Toaster() {
  return (
    <Sonner
      theme="dark"
      position="bottom-center"
      style={
        {
          '--normal-bg': 'var(--color-paper)',
          '--normal-text': 'var(--color-ink)',
          '--normal-border': 'var(--color-paper)',
          '--border-radius': 'var(--radius-control)',
          fontFamily: 'var(--font-sans)',
        } as CSSProperties
      }
    />
  )
}

export { Toaster }
