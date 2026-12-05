import type { ComponentType, ReactNode } from 'react';
import { RouterLink, type LinkComponent } from '../router/RouterAdapter';
import { cn } from '../lib/utils';
import { IconTile } from '../atoms/IconTile';

export interface ListRowProps {
  icon?: ComponentType<{ className?: string }>;
  /** Custom leading slot instead of an icon tile. */
  leading?: ReactNode;
  title: ReactNode;
  subtitle?: ReactNode;
  /** Right-aligned value (amount, status). */
  trailing?: ReactNode;
  /** Controls that stay independently clickable above the row's hit area. */
  actions?: ReactNode;
  /** Makes the whole row a link (the app's link from `RouterAdapterProvider`). */
  href?: string;
  /** @deprecated Use `href`. Kept as an alias. */
  to?: string;
  /** The row link's component; wins over `RouterAdapterProvider`'s `linkAs`. */
  linkAs?: LinkComponent;
  /** Makes the whole row a button (ignored when `href` is set). */
  onClick?: () => void;
  className?: string;
}

// Generic row for entity lists: icon · title/subtitle · trailing · actions.
// `href` or `onClick` makes the whole row a target via a stretched pseudo-element on the title.
export function ListRow({ icon, leading, title, subtitle, trailing, actions, href, to, linkAs, onClick, className }: ListRowProps) {
  const target = href ?? to;
  const interactive = !!(target || onClick);
  const hit = 'outline-none after:absolute after:inset-0 focus-visible:underline';
  const titleEl = <span className="truncate text-sm font-medium text-foreground">{title}</span>;
  return (
    <div
      className={cn(
        'relative flex min-h-14 items-center gap-3 px-row py-row',
        interactive && 'transition-colors hover:bg-ds-gray-alpha-100',
        className,
      )}
    >
      {leading ?? (icon && <IconTile icon={icon} className="shrink-0" />)}
      <div className="flex min-w-0 flex-1 flex-col">
        {target ? (
          <RouterLink as={linkAs} href={target} className={cn('flex min-w-0', hit)}>
            {titleEl}
          </RouterLink>
        ) : onClick ? (
          <button type="button" onClick={onClick} className={cn('flex min-w-0 text-left', hit)}>
            {titleEl}
          </button>
        ) : (
          titleEl
        )}
        {subtitle && <span className="truncate text-[13px] text-muted-foreground">{subtitle}</span>}
      </div>
      {trailing && <div className="shrink-0 text-right">{trailing}</div>}
      {actions && <div className="relative z-[1] flex shrink-0 items-center gap-1">{actions}</div>}
    </div>
  );
}
