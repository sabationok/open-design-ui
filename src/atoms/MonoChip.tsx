import { RouterLink, type LinkComponent } from '../router/RouterAdapter';
import { cn } from '../lib/utils';

const BASE =
  'inline-flex items-center rounded-[4px] bg-vui-accent-bg px-1.5 py-0.5 font-mono text-[11px] text-vui-accent-text';

export function MonoChip({
  children,
  className,
  onClick,
  href,
  to,
  as,
}: {
  children: React.ReactNode;
  className?: string;
  onClick?: React.MouseEventHandler;
  /** Makes the chip a link (the app's link from `RouterAdapterProvider`). */
  href?: string;
  /** @deprecated Use `href`. Kept as an alias. */
  to?: string;
  /** The link's component when `href` is set; wins over `RouterAdapterProvider`'s `linkAs`. */
  as?: LinkComponent;
}) {
  const target = href ?? to;
  const cls = cn(BASE, (onClick || target) && 'cursor-pointer hover:underline', className);

  if (target) {
    return (
      <RouterLink as={as} href={target} className={cls} onClick={onClick} style={{ whiteSpace: 'nowrap' }}>
        {children}
      </RouterLink>
    );
  }

  return (
    <span className={cls} onClick={onClick}>
      {children}
    </span>
  );
}
