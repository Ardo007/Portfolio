import { cva, type VariantProps } from 'class-variance-authority'
import { cn } from 'cn'
import { Slot } from '@radix-ui/react-slot'
import type { ComponentProps } from 'react'

const buttonVariants = cva(
  "inline-flex shrink-0 cursor-pointer items-center justify-center gap-2 rounded-control text-base font-semibold whitespace-nowrap transition-colors [&_svg]:pointer-events-none [&_svg]:size-5 [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        default: 'border border-amber bg-primary text-primary-foreground hover:bg-background hover:text-amber',
        outline: 'border border-current text-foreground hover:bg-foreground hover:text-background',
        ghost: 'text-foreground hover:bg-foreground/15',
      },
      size: { default: 'h-11 px-5', icon: 'size-11' },
    },
    defaultVariants: { variant: 'default', size: 'default' },
  },
)

function Button({
  className,
  variant,
  size,
  asChild = false,
  ...props
}: ComponentProps<'button'> & VariantProps<typeof buttonVariants> & { asChild?: boolean }) {
  const Comp = asChild ? Slot : 'button'
  return <Comp className={cn(buttonVariants({ variant, size }), className)} {...props} />
}

export { Button }
