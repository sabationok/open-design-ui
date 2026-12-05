import type { ReactNode } from 'react';
import { cva } from 'class-variance-authority';
import { cn } from '../lib/utils';
import { CONTROL_BASE, CONTROL_STEP, type ControlSize } from '../lib/componentSize';

export type ToggleChipTone = 'accent' | 'warning' | 'danger';
export type ToggleChipSize = ControlSize;

const ON: Record<ToggleChipTone, string> = {
  accent: 'border-vui-accent-border bg-vui-accent-bg text-vui-accent-text',
  warning: 'border-vui-warning-border bg-vui-warning-bg text-vui-warning-text',
  danger: 'border-vui-danger-border bg-vui-danger-bg text-vui-danger-text',
};

const chipVariants = cva(
  cn(
    'inline-flex items-center whitespace-nowrap rounded-md border transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50',
    CONTROL_BASE,
  ),
  {
    variants: { size: CONTROL_STEP },
    defaultVariants: { size: 'sm' },
  },
);

export interface ToggleChipProps {
  pressed: boolean;
  onClick: () => void;
  /** Colours the chip when it is on. */
  tone?: ToggleChipTone;
  /** A step of the density table. Default `sm` (28px at defaults): a chip sits a step below the controls beside it. */
  size?: ControlSize;
  title?: string;
  disabled?: boolean;
  className?: string;
  children: ReactNode;
}

/**
 * One button that is on or off (`aria-pressed`): a filter over a list, "for this card / for all". Controlled.
 * A group of them is laid out by its caller. For one choice of 2-5 use TabButtons, for a list of options ChipMultiSelect.
 */
export function ToggleChip({ pressed, onClick, tone = 'accent', size, title, disabled, className, children }: ToggleChipProps) {
  return (
    <button
      type="button"
      aria-pressed={pressed}
      title={title}
      disabled={disabled}
      onClick={onClick}
      className={cn(
        chipVariants({ size }),
        pressed ? ON[tone] : 'border-input text-muted-foreground hover:text-foreground',
        className,
      )}
    >
      {children}
    </button>
  );
}
