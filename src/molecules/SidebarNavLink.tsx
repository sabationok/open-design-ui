import type { ElementType, ReactNode } from 'react';
import { useRouterAdapter } from '../router/RouterAdapter';
import { cn } from '../lib/utils';

export type SidebarNavLinkProps = {
  /** Target path. */
  href?: string;
  /** @deprecated Use `href`. Kept as an alias. */
  to?: string;
  /** Active on this exact path only (react-router `end`). */
  end?: boolean;
  /** Optional leading icon (any component taking `className`). */
  icon?: ElementType;
  disabled?: boolean;
  /** Label; may include trailing extras (badge, count) — they lay out in a flex row. */
  children: ReactNode;
  className?: string;
};

const BASE = 'flex min-h-8 items-center gap-2.5 rounded-md px-2.5 py-[7px] text-sm';

// Sidebar link: gray pill when active, no accent colour (Geist navigation).
export function SidebarNavLink({ href, to, end, icon: Icon, disabled, children, className }: SidebarNavLinkProps) {
  const { Link, isActive } = useRouterAdapter();
  const target = href ?? to ?? '';
  const content = (
    <>
      {Icon && <Icon className="h-4 w-4 shrink-0" aria-hidden />}
      <span className="flex min-w-0 flex-1 items-center gap-2">{children}</span>
    </>
  );
  const active = isActive(target, { end });
  if (disabled) {
    return (
      <span aria-disabled="true" className={cn(BASE, 'cursor-not-allowed select-none text-ds-gray-700', className)}>
        {content}
      </span>
    );
  }
  return (
    <Link
      href={target}
      aria-current={active ? 'page' : undefined}
      className={cn(
        BASE,
        'transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
        active
          ? 'bg-ds-gray-100 font-medium text-foreground'
          : 'text-muted-foreground hover:bg-ds-gray-alpha-100 hover:text-foreground',
        className,
      )}
    >
      {content}
    </Link>
  );
}

/** App-facing alias (fintrack `NavItem`): identical component and props. */
export const NavItem = SidebarNavLink;
export type NavItemProps = SidebarNavLinkProps;
