import { clsx, type ClassValue } from 'clsx';
import { extendTailwindMerge } from 'tailwind-merge';
import { CONTROL_STEPS } from './componentSize';

// The lib's own theme keys, so tailwind-merge sorts them right:
// - `text-caption` is a font size (theme.css), not a colour; without this, `cn('text-caption text-muted-foreground')`
//   drops the size as a "conflicting colour".
// - `ctl-xs|sm|md|lg` (theme.css `@utility`) set only `--ctl-*` variables: they conflict with each other, never with
//   a single property, so `cn('ctl-md px-(--ctl-px)', 'px-6')` keeps the step and the caller's `px-6`.
// - spacing names `field form stack card dialog row` are spacing values: `gap-form` conflicts with `gap-4`.
const twMerge = extendTailwindMerge<'ctl'>({
  extend: {
    classGroups: {
      ctl: CONTROL_STEPS.map((step) => `ctl-${step}`),
    },
    theme: {
      text: ['caption'],
      spacing: ['field', 'form', 'stack', 'card', 'dialog', 'row'],
    },
  },
});

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}
