---
'@open_design/ui': minor
---

Router seam: the library no longer imports `react-router-dom`. Links, active states and navigation in `SidebarNavLink` / `NavItem`, `IconLink`, `TabsGroup` (`url` and `hash`) / `NavTabs`, `ListRow`, `Breadcrumbs`, `MonoChip`, `LinkColumn` and `AppShell` go through a router adapter: `RouterAdapterProvider`, `useRouterAdapter()` (`Link`, `pathname`, `hash`, `navigate(href)`, `isActive(href, { end })`), `usePathname()` and `RouterLink`, all from `@open_design/ui`. Without a provider a fallback renders plain `<a>` and reads `window.location`, so every component renders without a router. Two new entry points plug a router in: `@open_design/ui/react-router` (`ReactRouterAdapterProvider`) and `@open_design/ui/next` (`NextAdapterProvider`, a client module for the app router). `react-router-dom` and `next` are now optional peers. Package `exports` carry `types` conditions, and the build shares chunks between entry points so a context is one instance across them.

Link props take `href`; the old `to` still works as a deprecated alias (`SidebarNavLink`, `IconLink`, `ListRow`, `MonoChip`, `BreadcrumbItem`, `TabsGroupLink` / `NavTabItem`). `marks` on url tabs are keyed by the tab's `href` (or `to`, as before).

`DialogProvider`: the destructive confirm compares the typed text and `confirmText` trimmed, and Enter in the input confirms once the text matches (only once).

**Migration (breaking for react-router apps):** without the adapter, links become full page loads and the active state follows `window.location`. Render `ReactRouterAdapterProvider` inside the router, for example in the root layout route element: `<ReactRouterAdapterProvider><Outlet /></ReactRouterAdapterProvider>`. Next.js apps wrap `children` in `NextAdapterProvider` in `app/layout.tsx`. `Breadcrumbs` item `state` is carried only by the react-router adapter.
