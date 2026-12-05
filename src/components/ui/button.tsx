import * as React from 'react';
import { Slot } from '@radix-ui/react-slot';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '../../lib/utils';
import { CONTROL_BASE, CONTROL_ICON_ONLY, CONTROL_STEP } from '../../lib/componentSize';

// Bordered variants keep the base padding (the step's minus the border); borderless ones take the step's full
// vertical padding, so every variant of one step is the same height and as wide as before.
const BORDERLESS = 'py-(--ctl-py)';

const buttonVariants = cva(
  cn(
    'inline-flex items-center justify-center whitespace-nowrap rounded-md font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:pointer-events-none disabled:opacity-50 [&_svg]:shrink-0',
    CONTROL_BASE,
  ),
  {
    variants: {
      variant: {
        default: cn(BORDERLESS, 'bg-primary text-primary-foreground hover:bg-primary/90'),
        destructive: 'border border-ds-red-400 bg-background text-ds-red-900 hover:bg-ds-red-100',
        outline: 'border border-border bg-background text-foreground hover:bg-ds-gray-alpha-100 disabled:text-ds-gray-600',
        secondary: cn(BORDERLESS, 'bg-secondary text-secondary-foreground hover:bg-ds-gray-200'),
        ghost: cn(BORDERLESS, 'text-foreground hover:bg-ds-gray-alpha-100'),
        link: cn(BORDERLESS, 'text-primary underline-offset-4 hover:underline'),
      },
      // A step of the project's density table (24 / 28 / 32 / 40px at defaults; 24 / 32 / 40 / 40 on phones).
      // `xs` lives in dense rows: on phones its hit area grows to 40px without growing the button.
      size: {
        xs: cn(CONTROL_STEP.xs, "max-sm:relative max-sm:before:absolute max-sm:before:-inset-2 max-sm:before:content-['']"),
        sm: CONTROL_STEP.sm,
        md: CONTROL_STEP.md,
        lg: CONTROL_STEP.lg,
      },
      /** Only an icon: a square of the step (give it `aria-label`). */
      iconOnly: {
        true: CONTROL_ICON_ONLY,
        false: '',
      },
    },
    defaultVariants: {
      variant: 'default',
      size: 'md',
      iconOnly: false,
    },
  },
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean;
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, iconOnly, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : 'button';
    return <Comp className={cn(buttonVariants({ variant, size, iconOnly, className }))} ref={ref} {...props} />;
  },
);
Button.displayName = 'Button';

export { Button, buttonVariants };
