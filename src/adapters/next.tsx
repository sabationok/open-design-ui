'use client';

import { useCallback, type ReactNode } from 'react';
import NextLink from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  RouterAdapterProvider,
  resolvePathnameByUrl,
  useWindowHash,
  type NavigateOptions,
  type RouterAdapter,
  type RouterLinkProps,
} from '../router/RouterAdapter';

// A `#hash` alone is a plain anchor: the browser keeps path and query and fires `hashchange`, which the lib reads.
function NextAdapterLink({ href, replace, state: _state, ...rest }: RouterLinkProps) {
  if (href.startsWith('#')) return <a href={href} {...rest} />;
  return <NextLink href={href} replace={replace} {...rest} />;
}

function useNextPathname() {
  return usePathname() ?? '/';
}

function useNextNavigate() {
  const router = useRouter();
  return useCallback(
    (href: string, options?: NavigateOptions) => (options?.replace ? router.replace(href) : router.push(href)),
    [router],
  );
}

// next/link resolves a relative href against the URL, so the active check does the same.
function useNextResolvePathname() {
  const pathname = useNextPathname();
  return useCallback((href: string) => resolvePathnameByUrl(href, pathname), [pathname]);
}

export const nextAdapter: RouterAdapter = {
  Link: NextAdapterLink,
  usePathname: useNextPathname,
  useHash: useWindowHash,
  useNavigate: useNextNavigate,
  useResolvePathname: useNextResolvePathname,
};

/** Plugs the Next.js app router into `@open_design/ui`. Render it in the root `layout.tsx` around `children`. */
export function NextAdapterProvider({ children }: { children: ReactNode }) {
  return <RouterAdapterProvider adapter={nextAdapter}>{children}</RouterAdapterProvider>;
}
