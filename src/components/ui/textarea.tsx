import * as React from 'react';
import { cn } from '../../lib/utils';
import { CONTROL_BASE, CONTROL_FIELD_TEXT, CONTROL_STEP, type ControlSize } from '../../lib/componentSize';

export interface TextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  /** A step of the project's density table (default `md`): paddings and text, like Input of the same step. */
  size?: ControlSize;
}

// Several lines: the step's paddings with the inner gap as the top and bottom inset; at least two lines tall.
const Textarea = React.forwardRef<HTMLTextAreaElement, TextareaProps>(({ className, size = 'md', ...props }, ref) => {
  return (
    <textarea
      className={cn(
        'border-input bg-background placeholder:text-ds-gray-700 flex w-full rounded-md border transition-shadow hover:border-ds-gray-alpha-500 focus-visible:outline-none focus-visible:shadow-ds-input-focus disabled:cursor-not-allowed disabled:bg-ds-background-200 disabled:text-ds-gray-700 aria-[invalid=true]:border-ds-red-700',
        CONTROL_STEP[size],
        CONTROL_BASE,
        CONTROL_FIELD_TEXT,
        'min-h-[calc(var(--ctl-lh)*2+var(--ctl-gap)*2+0.25rem)] py-(--ctl-gap)',
        className,
      )}
      ref={ref}
      {...props}
    />
  );
});
Textarea.displayName = 'Textarea';

export { Textarea };
