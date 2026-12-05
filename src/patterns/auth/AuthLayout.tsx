import type { ComponentType, ReactNode } from 'react';
import { cn } from '../../lib/utils';
import { Button } from '../../components/ui/button';
import { RouterLink } from '../../router/RouterAdapter';

// Parts of an auth screen (sign in, sign up, reset, verify). The ready forms (`SignInForm`, `VerifyCodeForm`)
// are built from these; an app recomposes them for its own flows. Spec: docs/patterns/auth.md.

export interface AuthScreenProps {
  /** Logo / product name above the card. */
  brand?: ReactNode;
  children: ReactNode;
  className?: string;
}

// The page: grey background, a 384px column from the top (not centred vertically: the keyboard on a phone
// would push a centred card around).
export function AuthScreen({ brand, children, className }: AuthScreenProps) {
  return (
    <div className={cn('flex min-h-dvh flex-col items-center gap-6 bg-ds-background-200 px-4 pb-8 pt-8 sm:pt-16', className)}>
      {brand && <div className="flex items-center justify-center">{brand}</div>}
      <div className="flex w-full max-w-sm flex-col gap-4">{children}</div>
    </div>
  );
}

export interface AuthCardProps {
  title: ReactNode;
  /** One line under the title. */
  subtitle?: ReactNode;
  children: ReactNode;
  className?: string;
}

// The card: title + one line, then the body. 16 padding on phones, 24 from sm up.
export function AuthCard({ title, subtitle, children, className }: AuthCardProps) {
  return (
    <div className={cn('flex flex-col gap-6 rounded-xl border border-border bg-background p-6 shadow-ds-small max-sm:p-4', className)}>
      <div className="flex flex-col gap-1 text-center">
        <h1 className="text-xl font-semibold tracking-tight text-foreground">{title}</h1>
        {subtitle && <p className="text-caption text-muted-foreground">{subtitle}</p>}
      </div>
      {children}
    </div>
  );
}

// Buttons of the card, stacked full width at every width, the primary first.
export function AuthActions({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cn('flex flex-col gap-2 [&>*]:w-full', className)}>{children}</div>;
}

// «or» between the own form and the providers.
export function AuthDivider({ label = 'or', className }: { label?: ReactNode; className?: string }) {
  return (
    <div className={cn('flex items-center gap-3', className)} role="separator">
      <span className="h-px grow bg-border" />
      <span className="text-xs text-muted-foreground">{label}</span>
      <span className="h-px grow bg-border" />
    </div>
  );
}

export interface AuthProvider {
  id: string;
  /** Button text, e.g. «Google». */
  label: string;
  /** Provider icon (16px); missing: the label's first letter. */
  icon?: ComponentType<{ className?: string }>;
  /** Start URL (a full page navigation to the provider flow)… */
  href?: string;
  /** …or a handler. */
  onClick?: () => void;
  disabled?: boolean;
}

// Outline buttons, one column on phones, two from sm up; an odd last one spans the row.
export function ProviderButtons({ providers, className }: { providers: AuthProvider[]; className?: string }) {
  if (!providers.length) return null;
  return (
    <div className={cn('grid grid-cols-1 gap-2 sm:grid-cols-2', className)}>
      {providers.map(({ id, label, icon: Icon, href, onClick, disabled }) => {
        const face = (
          <>
            {Icon ? <Icon className="size-4" /> : <span aria-hidden className="grid size-4 place-items-center text-xs font-semibold">{label[0]}</span>}
            {label}
          </>
        );
        const cls = 'w-full sm:last:odd:col-span-2';
        return href && !disabled ? (
          <Button key={id} variant="outline" className={cls} asChild>
            <a href={href}>{face}</a>
          </Button>
        ) : (
          <Button key={id} type="button" variant="outline" className={cls} onClick={onClick} disabled={disabled}>
            {face}
          </Button>
        );
      })}
    </div>
  );
}

// The line under the card («No account yet? Create one»): links in the foreground colour, underlined.
export function AuthFooterLine({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <p className={cn('text-center text-caption text-muted-foreground [&_a]:text-foreground [&_a]:underline [&_a]:underline-offset-4', className)}>
      {children}
    </p>
  );
}

// A muted underlined link inside the card («Forgot password?», «Change email»).
export function AuthLink({ href, onClick, children, className }: { href?: string; onClick?: () => void; children: ReactNode; className?: string }) {
  const cls = cn('text-caption text-muted-foreground underline underline-offset-4 hover:text-foreground', className);
  if (href) return <RouterLink href={href} className={cls}>{children}</RouterLink>;
  return (
    <button type="button" onClick={onClick} className={cls}>
      {children}
    </button>
  );
}
