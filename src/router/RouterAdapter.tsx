import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useSyncExternalStore,
  type AnchorHTMLAttributes,
  type ComponentType,
  type ReactNode,
  type Ref,
} from 'react';

/**
 * Router seam. The library knows no router: an app hands it plain values through `RouterAdapterProvider` — its own
 * link component (`linkAs`: NavLink wrapper, `next/link`, anything), the current `pathname` / `hash` and a
 * `navigate` function. Every missing value falls back to plain `<a>` and `window.location`, so components render
 * without a provider (links then do full page loads). Active state (`isActive`, `end`) is computed here from
 * `pathname`; relative hrefs resolve against `pathname` with URL rules.
 */

/** What a link component receives: `href` (absolute when the lib could resolve it) plus anchor props. */
export interface RouterLinkProps extends Omit<AnchorHTMLAttributes<HTMLAnchorElement>, 'href'> {
  /** Target: an absolute path, a path relative to the current one, a full URL or a `#hash` on this page. */
  href: string;
  /** Replace the current history entry instead of pushing one. Passed to the link only when set. */
  replace?: boolean;
  /** Router state the navigation carries. Passed to the link only when set; the app's link decides what to do. */
  state?: unknown;
  ref?: Ref<HTMLAnchorElement>;
  children?: ReactNode;
}

/** The app's link: a component taking `RouterLinkProps` (`next/link` fits as is), or `'a'`. */
export type LinkComponent = ComponentType<RouterLinkProps> | 'a';

export interface NavigateOptions {
  replace?: boolean;
}

export type NavigateFn = (href: string, options?: NavigateOptions) => void;

export interface IsActiveOptions {
  /** Match the exact path only. Without it, nested paths count as active too (NavLink rule). */
  end?: boolean;
}

export interface RouterAdapterProviderProps {
  /** The app's link component. Missing: a plain `<a>` (full page load). */
  linkAs?: LinkComponent;
  /** Current pathname, without query or hash. Missing: `window.location.pathname`. */
  pathname?: string;
  /** Current hash with its `#`. Missing: `window.location.hash` (kept in sync on `hashchange` / `popstate`). */
  hash?: string;
  /** Programmatic navigation. Missing: `window.location.assign` / `replace`. */
  navigate?: NavigateFn;
  children: ReactNode;
}

export interface RouterApi {
  /** `RouterLink`: renders the provider's `linkAs` (or its own `as`). */
  Link: ComponentType<RouterLinkComponentProps>;
  pathname: string;
  hash: string;
  /** Navigates to `href` (relative ones resolved against `pathname`). */
  navigate: NavigateFn;
  /** NavLink rule: the link's path equals the current one, or (without `end`) is a parent segment of it. */
  isActive: (href: string, options?: IsActiveOptions) => boolean;
}

// ── window.location fallback ──────────────────────────────────────────────────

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

// ── hrefs ─────────────────────────────────────────────────────────────────────

const SAFE_PROTOCOLS = new Set(['http:', 'https:', 'mailto:', 'tel:']);

/**
 * True when `href` resolves (against the current page) to `http:`, `https:`, `mailto:` or `tel:`. Relative paths and
 * `#hash` resolve to the page's own protocol. `javascript:`, `data:`, `vbscript:` and anything unparsable are unsafe.
 */
export function isSafeHref(href: string): boolean {
  const base = typeof window === 'undefined' ? 'http://router.local/' : window.location.href;
  try {
    return SAFE_PROTOCOLS.has(new URL(href, base).protocol);
  } catch {
    return false;
  }
}

// Bundlers replace `process.env.NODE_ENV`; declared here so the lib needs no Node types.
declare const process: { env: { NODE_ENV?: string } } | undefined;

function warnUnsafe(what: string, href: string) {
  if (typeof process !== 'undefined' && process.env.NODE_ENV === 'production') return;
  console.warn(`[@open_design/ui] ${what}: blocked unsafe href ${JSON.stringify(href)} (allowed: http, https, mailto, tel).`);
}

const EXTERNAL = /^(?:[a-z][a-z\d+.-]*:|\/\/)/i;

/** A full URL (`https:`, `mailto:`, `//host`): never resolved, never active. */
export function isExternalHref(href: string): boolean {
  return EXTERNAL.test(href);
}

/** Resolves `href` against `pathname` with URL rules (`a` from `/x/y` is `/x/a`, `./a` likewise, `../a` is `/a`). */
export function resolvePathnameByUrl(href: string, pathname: string): string {
  try {
    return new URL(href, `http://router.local${pathname}`).pathname;
  } catch {
    return href;
  }
}

/** A relative `href` made absolute against `pathname` (query and hash kept); absolute, external and `#hash` as is. */
export function resolveHref(href: string, pathname: string): string {
  if (!href || href.startsWith('/') || href.startsWith('#') || isExternalHref(href)) return href;
  try {
    const url = new URL(href, `http://router.local${pathname}`);
    return url.pathname + url.search + url.hash;
  } catch {
    return href;
  }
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

// ── context ───────────────────────────────────────────────────────────────────

type RouterValues = Omit<RouterAdapterProviderProps, 'children'>;

const RouterAdapterContext = createContext<RouterValues>({});

/**
 * Hands the app's router to the library as plain values. A nested provider overrides only the values it sets.
 * A react-router app passes a small wrapper mapping `href` → `to` as `linkAs` (see README → Routing).
 */
export function RouterAdapterProvider({ linkAs, pathname, hash, navigate, children }: RouterAdapterProviderProps) {
  const parent = useContext(RouterAdapterContext);
  const value = useMemo<RouterValues>(
    () => ({
      linkAs: linkAs ?? parent.linkAs,
      pathname: pathname ?? parent.pathname,
      hash: hash ?? parent.hash,
      navigate: navigate ?? parent.navigate,
    }),
    [linkAs, pathname, hash, navigate, parent],
  );
  return <RouterAdapterContext.Provider value={value}>{children}</RouterAdapterContext.Provider>;
}

/** Current pathname: the provider's, or `window.location.pathname`. */
export function usePathname(): string {
  const fromWindow = useWindowPathname();
  return useContext(RouterAdapterContext).pathname ?? fromWindow;
}

export interface RouterLinkComponentProps extends RouterLinkProps {
  /** This link's own component; wins over the provider's `linkAs`. */
  as?: LinkComponent;
}

/**
 * The library's link. Renders `as`, else the provider's `linkAs`, else a plain `<a>`. A relative `href` reaches the
 * link already resolved against the current pathname. A bare `#hash` stays a plain `<a>` (unless `as` is given):
 * the browser keeps path and query and fires `hashchange`.
 */
export function RouterLink({ as, href, replace, state, ...rest }: RouterLinkComponentProps) {
  const { linkAs, pathname } = useContext(RouterAdapterContext);
  const fromWindow = useWindowPathname();
  const target = resolveHref(href, pathname ?? fromWindow);
  // A `javascript:` / `data:` href from data never reaches the DOM or the app's link: an inert anchor instead.
  if (!isSafeHref(target)) {
    warnUnsafe('RouterLink', href);
    return <a {...rest} />;
  }
  const Link = as ?? (href.startsWith('#') ? undefined : linkAs);
  if (!Link) return <FallbackLink href={target} replace={replace} {...rest} />;
  if (Link === 'a') return <a href={target} {...rest} />;
  const extra = { ...(replace !== undefined && { replace }), ...(state !== undefined && { state }) };
  return <Link href={target} {...extra} {...rest} />;
}

/** The router seam for the calling component: `Link`, `pathname`, `hash`, `navigate`, `isActive`. */
export function useRouterAdapter(): RouterApi {
  const ctx = useContext(RouterAdapterContext);
  const windowPathname = useWindowPathname();
  const windowHash = useWindowHash();
  const pathname = ctx.pathname ?? windowPathname;
  const hash = ctx.hash ?? windowHash;
  const appNavigate = ctx.navigate;

  const navigate = useCallback<NavigateFn>(
    (href, options) => {
      const target = resolveHref(href, pathname);
      if (!isSafeHref(target)) return warnUnsafe('navigate', href);
      if (appNavigate && !isExternalHref(href)) return appNavigate(target, options);
      if (options?.replace) window.location.replace(target);
      else window.location.assign(target);
    },
    [appNavigate, pathname],
  );

  const isActive = useCallback(
    (href: string, options?: IsActiveOptions) =>
      !!href &&
      !href.startsWith('#') &&
      !isExternalHref(href) &&
      matchPathname(resolvePathnameByUrl(href, pathname), pathname, options?.end),
    [pathname],
  );

  return { Link: RouterLink, pathname, hash, navigate, isActive };
}
