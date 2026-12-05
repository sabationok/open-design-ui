import { forwardRef, useState } from 'react';
import { cn } from '../lib/utils';

export interface CodeInputProps {
  /** Number of cells (default 6). */
  length?: number;
  value: string;
  onChange: (value: string) => void;
  /** Called once all cells are filled (typed, pasted or autofilled), e.g. to submit. */
  onComplete?: (value: string) => void;
  /** Digits only (default) or letters and digits. */
  mode?: 'numeric' | 'alphanumeric';
  disabled?: boolean;
  invalid?: boolean;
  autoFocus?: boolean;
  /** Accessible name of the field (default "Verification code"). */
  label?: string;
  className?: string;
}

// A one-time code as separate cells over ONE real input: paste, SMS / mail autofill (`one-time-code`),
// backspace and screen readers work as in a plain field; the cells only draw its value.
// Cells 40×48 from sm up, 48×56 on phones; mono 20.
export const CodeInput = forwardRef<HTMLInputElement, CodeInputProps>(function CodeInput(
  { length = 6, value, onChange, onComplete, mode = 'numeric', disabled, invalid, autoFocus, label = 'Verification code', className },
  ref,
) {
  const [focused, setFocused] = useState(false);
  const clean = (raw: string) => {
    const kept = mode === 'numeric' ? raw.replace(/\D/g, '') : raw.replace(/[^0-9a-z]/gi, '').toUpperCase();
    return kept.slice(0, length);
  };
  const active = Math.min(value.length, length - 1);

  return (
    <div className={cn('relative inline-flex gap-2', disabled && 'opacity-50', className)}>
      {Array.from({ length }, (_, i) => (
        <span
          key={i}
          aria-hidden
          className={cn(
            'grid h-12 w-10 place-items-center rounded-md border bg-background font-mono text-xl text-foreground transition-shadow max-sm:h-14 max-sm:w-12',
            invalid ? 'border-ds-red-700' : 'border-input',
            focused && i === active && !invalid && 'border-ds-gray-alpha-600 shadow-ds-input-focus',
          )}
        >
          {value[i] ?? ''}
        </span>
      ))}
      <input
        ref={ref}
        aria-label={label}
        aria-invalid={invalid || undefined}
        value={value}
        disabled={disabled}
        autoFocus={autoFocus}
        inputMode={mode === 'numeric' ? 'numeric' : 'text'}
        autoComplete="one-time-code"
        autoCapitalize="characters"
        spellCheck={false}
        maxLength={length}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        onChange={(e) => {
          const next = clean(e.target.value);
          onChange(next);
          if (next.length === length && next !== value) onComplete?.(next);
        }}
        // Covers the cells so a tap anywhere focuses it; its own text and caret are invisible (16px: no iOS zoom).
        className="absolute inset-0 w-full cursor-text bg-transparent text-base text-transparent caret-transparent outline-none selection:bg-transparent disabled:cursor-not-allowed"
      />
    </div>
  );
});
