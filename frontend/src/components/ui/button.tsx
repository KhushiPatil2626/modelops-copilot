import * as React from 'react'
import { Slot } from '@radix-ui/react-slot'
import { cva, type VariantProps } from 'class-variance-authority'
import { cn } from '@/lib/utils'

const buttonVariants = cva(
  'inline-flex items-center justify-center whitespace-nowrap rounded-lg text-sm font-medium transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500/50 disabled:pointer-events-none disabled:opacity-40 select-none',
  {
    variants: {
      variant: {
        default:
          'bg-white/[0.08] text-white/80 border border-white/[0.08] hover:bg-white/[0.12] hover:text-white',
        primary:
          'bg-violet-600 text-white border border-violet-500/50 hover:bg-violet-500 shadow-sm',
        destructive:
          'bg-rose-500/15 text-rose-400 border border-rose-500/20 hover:bg-rose-500/25',
        outline:
          'border border-white/[0.1] bg-transparent text-white/60 hover:bg-white/[0.05] hover:text-white/80',
        secondary:
          'bg-white/[0.05] text-white/60 border border-white/[0.07] hover:bg-white/[0.08] hover:text-white/80',
        ghost:
          'text-white/40 hover:bg-white/[0.05] hover:text-white/70',
        link:
          'text-violet-400 underline-offset-4 hover:underline hover:text-violet-300',
        violet:
          'bg-violet-600 text-white border border-violet-500/40 hover:bg-violet-500 shadow-[0_0_16px_rgba(139,92,246,0.25)]',
        cyan:
          'bg-cyan-500/90 text-[#08090D] font-semibold border border-cyan-400/40 hover:bg-cyan-400 shadow-[0_0_16px_rgba(34,211,238,0.2)]',
      },
      size: {
        default: 'h-8 px-3.5 text-[13px]',
        sm:      'h-7 px-3 text-xs rounded-md',
        lg:      'h-10 px-5 text-sm',
        xl:      'h-11 px-6 text-sm',
        icon:    'h-8 w-8',
        'icon-sm': 'h-7 w-7',
      },
    },
    defaultVariants: { variant: 'default', size: 'default' },
  }
)

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : 'button'
    return <Comp className={cn(buttonVariants({ variant, size, className }))} ref={ref} {...props} />
  }
)
Button.displayName = 'Button'

export { Button, buttonVariants }
