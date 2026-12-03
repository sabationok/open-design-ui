import { useCallback, useState, type ReactNode } from 'react';
import {
  RouterAdapterProvider,
  resolvePathnameByUrl,
  useRouterAdapter,
  type NavigateFn,
  type RouterLinkProps,
} from '../../router/RouterAdapter';

/**
 * The app's link in these stories. Like an app's own wrapper it gets an already resolved `href` and navigates with
 * the provider's `navigate`; modified clicks (new tab) are left to the browser.
 */
export function MemoryLink({ href, replace, state: _state, onClick, ...rest }: RouterLinkProps) {
  const { navigate } = useRouterAdapter();
  return (
    <a
      href={href}
      onClick={(e) => {
        onClick?.(e);
        if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
        e.preventDefault();
        navigate(href, { replace });
      }}
      {...rest}
    />
  );
}

/**
 * Stories with links: an in-memory router made of a pathname state and a setter, plugged in through
 * `RouterAdapterProvider` exactly as an app plugs in its own router. `showPath` adds an address bar.
 */
export function MemoryRouterStory({
  initialPath = '/',
  showPath = false,
  children,
}: {
  initialPath?: string;
  showPath?: boolean;
  children: ReactNode;
}) {
  const [pathname, setPathname] = useState(initialPath);
  const navigate = useCallback<NavigateFn>((href) => setPathname((at) => resolvePathnameByUrl(href, at)), []);
  return (
    <RouterAdapterProvider linkAs={MemoryLink} pathname={pathname} navigate={navigate}>
      {showPath && (
        <div className="mb-4 flex h-8 items-center gap-2 rounded-md border border-border bg-ds-background-200 px-3 text-[13px] text-muted-foreground">
          <span>Path</span>
          <span className="font-mono text-foreground">{pathname}</span>
        </div>
      )}
      {children}
    </RouterAdapterProvider>
  );
}

/** Stand-in for the routed page under a tab row: shows which path is open. */
export function RouteContent() {
  const { pathname } = useRouterAdapter();
  return (
    <p className="p-4 text-sm text-muted-foreground">
      Page for <span className="font-mono text-foreground">{pathname}</span>
    </p>
  );
}
