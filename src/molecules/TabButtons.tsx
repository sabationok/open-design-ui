import { type ReactNode } from 'react';
import { cn } from '../lib/utils';
import { CONTROL_BASE, CONTROL_STEP, type ControlSize } from '../lib/componentSize';

export interface TabButtonsItem<T extends string> {
  key: T;
  label: ReactNode;
  icon?: ReactNode;
}

export interface TabButtonsProps<T extends string> {
  tabs: readonly TabButtonsItem<T>[];
  value: T;
  onChange: (v: T) => void;
  /** A step of the density table. Default `sm` (28px buttons, a 34px switch at defaults). */
  size?: ControlSize;
  /** Accessible name of the group, e.g. "Period". */
  label?: string;
  className?: string;
}

// Segmented switch for 2–5 mutually exclusive views (period, source, currency). Use TabBar for routes.
export function TabButtons<T extends string>({ tabs, value, onChange, size = 'sm', label, className }: TabButtonsProps<T>) {
  return (
    <div
      role="radiogroup"
      aria-label={label}
      className={cn(
        'inline-flex max-w-full overflow-x-auto rounded-md border border-border bg-ds-background-200 p-0.5 [scrollbar-width:none]',
        className,
      )}
    >
      {tabs.map((tab) => {
        const active = value === tab.key;
        return (
          <button
            key={tab.key}
            type="button"
            role="radio"
            aria-checked={active}
            onClick={() => onChange(tab.key)}
            className={cn(
              'flex shrink-0 items-center whitespace-nowrap rounded-[5px] transition-colors',
              CONTROL_STEP[size],
              CONTROL_BASE,
              'py-(--ctl-py)', // borderless: the step's full vertical padding
              'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
              active ? 'bg-background font-medium text-foreground shadow-ds-border' : 'text-muted-foreground hover:text-foreground',
            )}
          >
            {tab.icon}
            {tab.label}
          </button>
        );
      })}
    </div>
  );
}
