import { useCallback, type ReactNode } from 'react';
import { Link, resolvePath, useLocation, useNavigate, useResolvedPath } from 'react-router-dom';
import {
  RouterAdapterProvider,
  type NavigateOptions,
  type RouterAdapter,
  type RouterLinkProps,
} from '../router/RouterAdapter';

// `#hash` alone keeps the current path and query (react-router would drop the query).
function ReactRouterLink({ href, replace, state, ...rest }: RouterLinkProps) {
  const { pathname, search } = useLocation();
  const to = href.startsWith('#') ? { pathname, search, hash: href } : href;
  return <Link to={to} replace={replace} state={state} {...rest} />;
}

function useReactRouterNavigate() {
  const navigate = useNavigate();
  return useCallback((href: string, options?: NavigateOptions) => navigate(href, { replace: options?.replace }), [navigate]);
}

// Relative to the calling route, as react-router's own Link / NavLink resolve it.
function useReactRouterResolvePathname() {
  const base = useResolvedPath('.').pathname;
  return useCallback((href: string) => resolvePath(href, base).pathname, [base]);
}

export const reactRouterAdapter: RouterAdapter = {
  Link: ReactRouterLink,
  usePathname: () => useLocation().pathname,
  useHash: () => useLocation().hash,
  useNavigate: useReactRouterNavigate,
  useResolvePathname: useReactRouterResolvePathname,
};

/** Plugs react-router-dom into `@open_design/ui`. Render it inside the router (under `RouterProvider` / `BrowserRouter`). */
export function ReactRouterAdapterProvider({ children }: { children: ReactNode }) {
  return <RouterAdapterProvider adapter={reactRouterAdapter}>{children}</RouterAdapterProvider>;
}
