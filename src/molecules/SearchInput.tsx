import { cn } from '../lib/utils';
import { CONTROL_BASE, CONTROL_FIELD_HEIGHT, CONTROL_FIELD_TEXT, CONTROL_STEP, type ControlSize } from '../lib/componentSize';

export interface SearchInputProps extends Omit<React.ComponentProps<'input'>, 'size'> {
  /** A step of the density table (default `md`), the same heights as Button and Input. */
  size?: ControlSize;
}

// A mono search field for toolbars and filter bars. With field and mode options it is `SearchBox`.
export function SearchInput({ className, size = 'md', ...props }: SearchInputProps) {
  return (
    <input
      className={cn(
        'flex-1 min-w-[160px] rounded-md border border-border font-mono placeholder:text-ds-gray-700 focus:outline-none focus-visible:shadow-ds-input-focus',
        CONTROL_STEP[size],
        CONTROL_BASE,
        CONTROL_FIELD_HEIGHT,
        CONTROL_FIELD_TEXT,
        className,
      )}
      {...props}
    />
  );
}
