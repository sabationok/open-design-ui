import { forwardRef, type ReactNode } from 'react';
import { Button, type ButtonProps } from '../components/ui/button';
import { cn } from '../lib/utils';
import type { ControlSize } from '../lib/componentSize';

export interface IconButtonProps
  extends Omit<ButtonProps, 'aria-label' | 'size' | 'iconOnly' | 'variant' | 'children' | 'asChild'> {
  /** The button's only name: `aria-label`, and the tooltip unless `title` is given. */
  label: string;
  /** The icon. Sized by the step (`--ctl-icon`: 14px at xs, 16 above at defaults). */
  children: ReactNode;
  /** A step of the density table (default `md`): a square of the step's height. */
  size?: ControlSize;
  /** Destructive action (delete): reddens on hover. */
  danger?: boolean;
}

// A quiet square icon-only button (edit, delete, add in a row or a heading): the library `Button`, ghost, `iconOnly`.
// A text button is `Button`; an icon-only route link is `IconLink`.
export const IconButton = forwardRef<HTMLButtonElement, IconButtonProps>(function IconButton(
  { label, title, size = 'md', danger, className, children, type = 'button', ...rest },
  ref,
) {
  return (
    <Button
      ref={ref}
      type={type}
      variant="ghost"
      size={size}
      iconOnly
      aria-label={label}
      title={title ?? label}
      className={cn(
        'shrink-0 text-muted-foreground hover:text-foreground',
        danger && 'hover:bg-vui-danger-bg hover:text-vui-danger-text',
        className,
      )}
      {...rest}
    >
      {children}
    </Button>
  );
});
