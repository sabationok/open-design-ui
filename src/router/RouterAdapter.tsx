import {
  createContext,
  useCallback,
  useContext,
  useSyncExternalStore,
  type AnchorHTMLAttributes,
  type ComponentType,
  type ReactNode,
  type Ref,
} from 'react';

/**
 * Router seam. Library components never import a router: they read links, the current path and navigation from
 * this context. An app plugs its router in with an adapter provider (`@open_design/ui/react-router`,
 * `@open_design/ui/next`) or its own `RouterAdapterProvider`; without one, the fallback renders plain `<a>` and
 * reads `window.location`, so every component still renders (links do full page loads).
 */

export interface RouterLinkProps extends Omit<AnchorHTMLAttributes<HTMLAnchorElement>, 'href'> {
  /** Target: an absolute path, a path relative to the current route, a full URL or a `#hash` on this page. */
  href: string;
  /** Replace the current history entry instead of pushing one. */
  replace?: boolean;
  /** Router state the navigation carries (react-router only; other adapters ignore it). */
  state?: unknown;
  ref?: Ref<HTMLAnchorElement>;
  children?: ReactNode;
}

export interface NavigateOptions {
  replace?: boolean;
}

/**
 * What a router gives the library. A static object: `Link` is a component, the `use*` members are hooks the
 * library calls during render (so they may call the router's own hooks).
 */
export interface RouterAdapter {
  Link: ComponentType<RouterLinkProps>;
  /** Current pathname, without query or hash. */
  usePathname(): string;
  /** Current hash with its `#`, or `''`. */
  useHash(): string;
  /** A stable `navigate(href)` for the calling component. */
  useNavigate(): (href: string, options?: NavigateOptions) => void;
  /** Turns a link's `href` into an absolute pathname as the router would (relative to the calling route). */
  useResolvePathname(): (href: string) => string;
}

export interface IsActiveOptions {
  /** Match the exact path only (react-router `end`). Without it, nested paths count as active too. */
  end?: boolean;
}

export interface RouterApi {
  Link: ComponentType<RouterLinkProps>;
  pathname: string;
  hash: string;
  navigate: (href: string, options?: NavigateOptions) => void;
  /** NavLink rule: the link's path equals the current one, or (without `end`) is a parent segment of it. */
  isActive: (href: string, options?: IsActiveOptions) => boolean;
}

// ── fallback: plain <a> + window.location ─────────────────────────────────────

const subscribeLocation = (onChange: () => void) => {
  window.addEventListener('popstate', onChange);
  window.addEventListener('hashchange', onChange);
  return () => {
    window.removeEventListener('popstate', onChange);
    window.removeEventListener('hashchange', onChange);
  };
};

/** `window.location.hash`, updated on `hashchange` / `popstate`; `''` on the server. */
export function useWindowHash(): string {
  return useSyncExternalStore(
    subscribeLocation,
    () => window.location.hash,
    () => '',
  );
}

function useWindowPathname(): string {
  return useSyncExternalStore(
    subscribeLocation,
    () => window.location.pathname,
    () => '/',
  );
}

function FallbackLink({ href, replace, state: _state, onClick, ...rest }: RouterLinkProps) {
  return (
    <a
      href={href}
      onClick={(e) => {
        onClick?.(e);
        if (!replace || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
        e.preventDefault();
        window.location.replace(href);
      }}
      {...rest}
    />
  );
}

function useFallbackNavigate() {
  return useCallback((href: string, options?: NavigateOptions) => {
    if (options?.replace) window.location.replace(href);
    else window.location.assign(href);
  }, []);
}

/** Resolves `href` against `pathname` with URL rules (`a` from `/x/y` is `/x/a`, `./a` likewise, `../a` is `/a`). */
export function resolvePathnameByUrl(href: string, pathname: string): string {
  try {
    return new URL(href, `http://adapter.local${pathname}`).pathname;
  } catch {
    return href;
  }
}

function useFallbackResolvePathname() {
  const pathname = useWindowPathname();
  return useCallback((href: string) => resolvePathnameByUrl(href, pathname), [pathname]);
}

export const fallbackRouterAdapter: RouterAdapter = {
  Link: FallbackLink,
  usePathname: useWindowPathname,
  useHash: useWindowHash,
  useNavigate: useFallbackNavigate,
  useResolvePathname: useFallbackResolvePathname,
};

// ── context ───────────────────────────────────────────────────────────────────

const RouterAdapterContext = createContext<RouterAdapter>(fallbackRouterAdapter);

export interface RouterAdapterProviderProps {
  /** Keep it stable (module-level constant): its hooks are called during render. */
  adapter: RouterAdapter;
  children: ReactNode;
}

export function RouterAdapterProvider({ adapter, children }: RouterAdapterProviderProps) {
  return <RouterAdapterContext.Provider value={adapter}>{children}</RouterAdapterContext.Provider>;
}

/** NavLink rule on plain pathnames: equal, or (without `end`) `pathname` is inside `target`. Case-insensitive. */
export function matchPathname(target: string, pathname: string, end = false): boolean {
  const norm = (p: string) => (p.length > 1 ? p.replace(/\/+$/, '') : p).toLowerCase();
  const to = norm(target);
  const at = norm(pathname);
  if (at === to) return true;
  if (end || to === '/') return false;
  return at.startsWith(`${to}/`);
}

/** The router seam for the calling component: `Link`, `pathname`, `hash`, `navigate`, `isActive`. */
export function useRouterAdapter(): RouterApi {
  const adapter = useContext(RouterAdapterContext);
  const pathname = adapter.usePathname();
  const hash = adapter.useHash();
  const navigate = adapter.useNavigate();
  const resolve = adapter.useResolvePathname();
  const isActive = useCallback(
    (href: string, options?: IsActiveOptions) => matchPathname(resolve(href), pathname, options?.end),
    [resolve, pathname],
  );
  return { Link: adapter.Link, pathname, hash, navigate, isActive };
}

/** Current pathname from the router adapter. */
export function usePathname(): string {
  return useContext(RouterAdapterContext).usePathname();
}

/** The adapter's link as a component, for places that render outside a component body (table cell renderers). */
export function RouterLink(props: RouterLinkProps) {
  const { Link } = useContext(RouterAdapterContext);
  return <Link {...props} />;
}
