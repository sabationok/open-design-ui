import * as React from 'react';
import { ChevronDown } from 'lucide-react';
import { cn } from '../../lib/utils';
import { CONTROL_BASE, CONTROL_FIELD_HEIGHT, CONTROL_FIELD_TEXT, CONTROL_STEP, type ControlSize } from '../../lib/componentSize';

export interface SelectProps extends Omit<React.SelectHTMLAttributes<HTMLSelectElement>, 'size'> {
  /** A step of the project's density table (default `md`), the same heights as Button and Input. */
  size?: ControlSize;
  /** Classes for the wrapper (width, margins). `className` goes to the <select> itself. */
  wrapperClassName?: string;
}

// Native <select> styled as a Geist control: keyboard, mobile pickers and autofill work out of the box.
// The step class sits on the wrapper, so the select and its chevron read the same step.
const Select = React.forwardRef<HTMLSelectElement, SelectProps>(
  ({ className, wrapperClassName, size = 'md', children, ...props }, ref) => (
    <div className={cn('relative inline-flex w-full', CONTROL_STEP[size], wrapperClassName)}>
      <select
        ref={ref}
        className={cn(
          'border-input bg-background text-foreground w-full appearance-none truncate rounded-md border transition-shadow',
          'hover:border-ds-gray-alpha-500 focus-visible:outline-none focus-visible:shadow-ds-input-focus',
          'disabled:cursor-not-allowed disabled:bg-ds-background-200 disabled:text-ds-gray-700',
          'aria-[invalid=true]:border-ds-red-700',
          CONTROL_BASE,
          CONTROL_FIELD_HEIGHT,
          CONTROL_FIELD_TEXT,
          // Room for the chevron: its inset + its size + a gap. Comes after CONTROL_BASE on purpose, but a caller's `px-*`
          // in className drops it through tailwind-merge (the chevron then overlaps long text).
          'pr-[calc(var(--ctl-px)+var(--ctl-icon)+0.25rem*var(--ds-k))]',
          className,
        )}
        {...props}
      >
        {children}
      </select>
      <ChevronDown
        aria-hidden
        className="pointer-events-none absolute right-[calc(var(--ctl-gap)+0.125rem*var(--ds-k))] top-1/2 size-(--ctl-icon) -translate-y-1/2 text-ds-gray-700"
      />
    </div>
  ),
);
Select.displayName = 'Select';

export { Select };
