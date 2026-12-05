import { Children, type ReactNode } from 'react';
import { cn } from '../../lib/utils';
import { RouterLink } from '../../router/RouterAdapter';

// An account / settings home: one card per area in a grid that has no holes. Spec: docs/patterns/settings-overview.md.

// Literal classes, so Tailwind sees them.
const XL_LAST = ['xl:[&>*:last-child]:col-span-1', 'xl:[&>*:last-child]:col-span-3', 'xl:[&>*:last-child]:col-span-2'] as const;

export interface SettingsOverviewProps {
  children: ReactNode;
  /** Most columns: 2 (md) or 3 (md 2 → xl 3, default). */
  columns?: 2 | 3;
  className?: string;
}

// 1 column on phones, 2 from md, 3 from xl (`columns={3}`). An odd last card spans the row, so no hole is left.
export function SettingsOverview({ children, columns = 3, className }: SettingsOverviewProps) {
  const count = Children.toArray(children).filter(Boolean).length;
  return (
    <div
      className={cn(
        'grid grid-cols-1 gap-4 md:grid-cols-2',
        columns === 3 && 'xl:grid-cols-3',
        // md: two columns → an odd count leaves one alone in the last row.
        count % 2 === 1 && 'md:[&>*:last-child]:col-span-2',
        // xl with three columns: one left over spans all three, two left over → the last spans two.
        columns === 3 && XL_LAST[count % 3],
        className,
      )}
    >
      {children}
    </div>
  );
}

export interface OverviewCardProps {
  title: ReactNode;
  /** The one «open» link of the card header (the area's page). Rows don't link to the same place again. */
  href?: string;
  linkLabel?: ReactNode;
  children: ReactNode;
  className?: string;
}

// Card: title 14/600 + one «Open» link, then label · value rows separated by hairlines.
export function OverviewCard({ title, href, linkLabel = 'Open', children, className }: OverviewCardProps) {
  return (
    <section className={cn('flex flex-col overflow-hidden rounded-xl border border-border bg-background', className)}>
      <header className="flex items-center justify-between gap-3 px-row pb-1 pt-3">
        <h2 className="truncate text-sm font-semibold text-foreground">{title}</h2>
        {href && (
          <RouterLink href={href} className="shrink-0 text-caption text-muted-foreground underline-offset-4 hover:text-foreground hover:underline">
            {linkLabel}
          </RouterLink>
        )}
      </header>
      <div className="flex flex-col px-row pb-1 [&>*+*]:border-t [&>*+*]:border-border">{children}</div>
    </section>
  );
}

export interface OverviewRowProps {
  label: ReactNode;
  /** One short state line under the label. */
  hint?: ReactNode;
  /** Value or a small control at the end. */
  value?: ReactNode;
}

// Label (+ one state line) at the start, the value or a control at the end.
export function OverviewRow({ label, hint, value }: OverviewRowProps) {
  return (
    <div className="flex min-h-12 items-center justify-between gap-4 py-row">
      <div className="flex min-w-0 flex-col">
        <span className="truncate text-sm text-foreground">{label}</span>
        {hint && <span className="truncate text-caption text-muted-foreground">{hint}</span>}
      </div>
      {value != null && <div className="shrink-0 text-right text-sm text-muted-foreground">{value}</div>}
    </div>
  );
}
