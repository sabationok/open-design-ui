import type { ElementType } from 'react';
import { RouterLink, useRouterAdapter, type LinkComponent } from '../router/RouterAdapter';
import { cn } from '../lib/utils';
import { CONTROL_BASE, CONTROL_ICON_ONLY, CONTROL_STEP, type ControlSize } from '../lib/componentSize';

export interface IconLinkProps {
  /** Target path. */
  href?: string;
  /** @deprecated Use `href`. Kept as an alias. */
  to?: string;
  /** The link's only name: `aria-label` and tooltip. */
  label: string;
  /** Any icon component taking `className` (lucide). */
  icon: ElementType;
  /** Mark it only on this exact path (NavLink `end`). */
  end?: boolean;
  /** Forces the active state; without it the lib compares `href` with the current pathname. */
  active?: boolean;
  /** This link's component; wins over `RouterAdapterProvider`'s `linkAs`. */
  as?: LinkComponent;
  /** A step of the density table (default `md`): a square of the step's height, like IconButton. */
  size?: ControlSize;
  className?: string;
}

// A quiet square icon-only link, filled while its route is open: shortcuts in a top bar. A button is `IconButton`.
export function IconLink({ href, to, label, icon: Icon, end, active: activeProp, as, size = 'md', className }: IconLinkProps) {
  const { isActive } = useRouterAdapter();
  const target = href ?? to ?? '';
  const active = activeProp ?? isActive(target, { end });
  return (
    <RouterLink
      as={as}
      href={target}
      aria-current={active ? 'page' : undefined}
      aria-label={label}
      title={label}
      className={cn(
        'inline-flex shrink-0 items-center rounded-md transition-colors hover:bg-ds-gray-100 hover:text-foreground',
        'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
        CONTROL_STEP[size],
        CONTROL_BASE,
        CONTROL_ICON_ONLY,
        active ? 'bg-ds-gray-100 text-foreground' : 'text-muted-foreground',
        className,
      )}
    >
      <Icon aria-hidden />
    </RouterLink>
  );
}
