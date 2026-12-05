import { cn } from '../lib/utils';

export type AvatarSize = 'sm' | 'md' | 'lg';

export interface AvatarProps {
  /** Name or email: gives the initial and picks the tone, so one person keeps one colour. */
  text: string;
  /** Picture URL; the initial is drawn when it is missing. */
  src?: string | null;
  /** sm 24 · md 32 · lg 40. */
  size?: AvatarSize;
  className?: string;
}

const SIZE: Record<AvatarSize, string> = { sm: 'size-6 text-[11px]', md: 'size-8 text-sm', lg: 'size-10 text-base' };

// Literal classes (Tailwind sees them) on tokens mapped in theme.css, so no tone resolves to transparent.
const TONES = [
  'bg-ds-green-700',
  'bg-ds-amber-700',
  'bg-ds-blue-700',
  'bg-ds-purple-700',
  'bg-ds-pink-700',
  'bg-ds-red-700',
] as const;

function toneOf(text: string) {
  let sum = 0;
  for (const ch of text) sum += ch.codePointAt(0) ?? 0;
  return TONES[sum % TONES.length];
}

// Round avatar: the picture when given, else the first letter (white on a saturated tone, both themes).
export function Avatar({ text, src, size = 'md', className }: AvatarProps) {
  if (src) return <img src={src} alt="" className={cn('shrink-0 rounded-full object-cover', SIZE[size], className)} />;
  const initial = [...text.trim()][0]?.toUpperCase() ?? '?';
  return (
    <span
      aria-hidden
      className={cn('inline-flex shrink-0 select-none items-center justify-center rounded-full font-medium text-white', SIZE[size], toneOf(text), className)}
    >
      {initial}
    </span>
  );
}
