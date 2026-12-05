import { clsx, type ClassValue } from 'clsx';
import { extendTailwindMerge } from 'tailwind-merge';

// The lib's own theme keys, so tailwind-merge sorts them right: `text-caption` is a font size (theme.css), not a
// colour; without this, `cn('text-caption text-muted-foreground')` drops the size as a "conflicting colour".
const twMerge = extendTailwindMerge({
  extend: {
    theme: {
      text: ['caption'],
    },
  },
});

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}
