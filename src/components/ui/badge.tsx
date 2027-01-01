import { cn } from 'cn'
import type { ComponentProps } from 'react'

function Badge({ className, ...props }: ComponentProps<'span'>) {
  return (
    <span
      className={cn(
        'inline-flex w-fit items-center rounded-control border border-border px-2.5 py-1 text-sm font-medium whitespace-nowrap text-foreground',
        className,
      )}
      {...props}
    />
  )
}

export { Badge }
