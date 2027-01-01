import type { CSSProperties } from 'react'
import { Toaster as Sonner } from 'sonner'

function Toaster() {
  return (
    <Sonner
      theme="light"
      position="bottom-center"
      style={
        {
          '--normal-bg': 'var(--color-chalk)',
          '--normal-text': 'var(--color-night)',
          '--normal-border': 'var(--color-chalk)',
          '--border-radius': 'var(--radius-control)',
          fontFamily: 'var(--font-sans)',
        } as CSSProperties
      }
    />
  )
}

export { Toaster }
