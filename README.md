# @open_design/ui

Shared React UI component library — atoms, molecules, and a DataTable system, extracted from the webhooks-proxy dashboard.

> This package is under active migration. Source is being ported over incrementally; expect gaps until the extraction is complete.

## Setup

Install the peer dependencies (only the ones for components you use are needed at runtime):

```bash
pnpm add @open_design/ui @radix-ui/react-alert-dialog @radix-ui/react-collapsible @radix-ui/react-context-menu @radix-ui/react-dialog @radix-ui/react-dropdown-menu @radix-ui/react-label @radix-ui/react-separator @radix-ui/react-slot @radix-ui/react-switch @radix-ui/react-tabs @tanstack/react-table class-variance-authority clsx lucide-react react react-dom recharts tailwind-merge tw-animate-css
```

Tailwind v4 app. In the CSS entry:

```css
@import 'tailwindcss';
@import 'tw-animate-css'; /* enter/exit animations of Dialog, Sheet, TreePicker */
@import '@open_design/ui/styles/theme.css'; /* Geist tokens + @theme mappings */
@import '@fontsource-variable/geist';
@import '@fontsource-variable/geist-mono';
@source '../node_modules/@open_design/ui/dist';

@custom-variant dark (&:is(.dark *));

@layer base {
  * { @apply border-border outline-ring/50; }
  body { @apply bg-background text-foreground font-sans; }
}
```

Keep app-wide defaults (`* { border-color }`, `body { font-family }`) **inside `@layer base`**. An unlayered rule beats
every `@layer utilities` class, so a bare `* { border-color: … }` silently cancels `border-ds-red-700`, `border-vui-*`
and every other border color in the library, and a bare `body { font-family }` replaces Geist.

Re-theme by overriding the semantic tokens (`--background`, `--border`, `--ring`, `--vui-*`) after the import. The
`--ds-*` scales are Geist primitives.

## Tuning a project

Sizes are tokens, not hardcoded classes. A project sets them once; with nothing set the lib looks as it always did, apart from the look changes listed in the changeset and the migration guide.

To pick the values, open the lib's Storybook: the toolbar switches the presets, and the **UI tuning** panel overrides any
single token (control steps, spacing, scale, font, layout) for desktop and phone apart, across every story. Its
**Copy** button gives the `<html>` attributes and the CSS block below, ready for the project.

Four attributes on `<html>` (all optional):

| Attribute | Values | What it changes |
|-----------|--------|-----------------|
| `data-density` | `compact` / `default` / `comfortable` | desktop step table and spacing |
| `data-density-phone` | `default` / `comfortable` (below 640px) | the same on phones |
| `data-scale` | `0.875` / `1` / `1.125` / `1.25` | zoom of every component size |
| `data-font` | `small` / `default` / `large` | text only |

Tokens (all `--ds-*`, defined in `theme.css`):

- **Step table**, per step `xs | sm | md | lg`: `--ds-ctl-{step}-{px|py|gap|text|lh|icon|min}`. The `ctl-xs|sm|md|lg` utilities copy one step into `--ctl-*` for a control.
- **Composite spacing**: `--ds-field-gap`, `--ds-form-gap`, `--ds-stack`, `--ds-card-p`, `--ds-dialog-p`, `--ds-row-py`, `--ds-row-px`; used as `gap-field`, `gap-form`, `gap-stack`, `p-card`, `p-dialog`, `px-row` / `py-row`.
- **Layout** (never scaled): `--ds-page-gutter`, `--ds-page-gutter-phone`, `--ds-sidebar-w`, `--ds-page-max-w`.
- **Axes**: `--ds-scale`, `--ds-scale-phone`, `--ds-font-scale`, `--ds-font-scale-phone`.

Any token can be overridden in an unlayered block after the theme import (the presets are in `@layer base`):

```css
@import '@open_design/ui/styles/theme.css';

/* An unlayered :root block applies to every width, phones included, because it also beats the phone preset. */
:root {
  --ds-page-gutter: 1.25rem;
  --ds-card-p: 1.25rem;
  --ds-ctl-md-min: 2.25rem; /* desktop md = 36px ... */
}
@media (width < 40rem) {
  :root {
    --ds-card-p: 1rem;
    --ds-ctl-md-min: 2.5rem; /* ... and phones keep their 40px touch size */
  }
}
```

The `size` prop picks a step at one call site: `xs | sm | md | lg`, default `md`. Never write `max-sm:` classes for
sizes (the phone block of the density table does it) and never a fixed `h-*` on a control. `iconOnly` makes a control a
square of its step. Moving an app from the old sizes: [`docs/migrations/density-scale-size.md`](docs/migrations/density-scale-size.md).

### Choosing how menus and selects open

Use `UIConfigProvider` to choose browser pickers, library popovers, or bottom sheets across the app:

```tsx
<UIConfigProvider
  config={{ presentation: { menu: { desktop: 'lib', phone: 'sheet' }, select: 'native' } }}
  storageKey="my-app:ui"
>
  <App />
</UIConfigProvider>
```

A component's `presentation` prop takes priority over user preferences, app config, and library defaults, in that order.
Use `useUIConfig()` to set or reset user choices. The **Presentation** section of Storybook's **UI tuning** panel sets
gallery defaults per width. See the [presentation pattern](docs/patterns/presentation.md) for all keys and values.

## Routing

The library imports no router. Links, active states and navigation read plain values the app hands to
`RouterAdapterProvider` (from `@open_design/ui`):

| Prop | Type | Without it |
|---|---|---|
| `linkAs` | `ComponentType<RouterLinkProps> \| 'a'` — the app's link; gets `href` (relative ones already resolved) and anchor props, plus `replace` / `state` when set | plain `<a>` (full page load) |
| `pathname` | `string` | `window.location.pathname` |
| `hash` | `string` | `window.location.hash` (synced on `hashchange` / `popstate`) |
| `navigate` | `(href, opts?: { replace?: boolean }) => void` | `window.location.assign` / `replace` |

Active state (`end`, NavLink rule) is computed by the library from `pathname`. Relative hrefs resolve against
`pathname` with URL rules (`rules` from `/wallets/1` is `/wallets/rules`; prefer absolute hrefs). A bare `#hash` link
stays a plain `<a>`. Only `http:`, `https:`, `mailto:` and `tel:` hrefs are rendered or navigated to: a `javascript:` /
`data:` / `vbscript:` href becomes an inert `<a>` without `href` (and `navigate` ignores it). Every link component also takes its own link (`as` on `SidebarNavLink`, `IconLink`, `MonoChip`;
`linkAs` on `ListRow`, `Breadcrumbs`, `TabsGroup` / `NavTabs`, `LinkColumn`), which wins over the provider's, and an
explicit `active` where it has an active state. Copy one of these into your app:

```tsx
// react-router: the root layout route element, inside the router
import { Link, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { RouterAdapterProvider, type RouterLinkProps } from '@open_design/ui';

const AppLink = ({ href, ...rest }: RouterLinkProps) => <Link to={href} {...rest} />;

export function RootLayout() {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  return (
    <RouterAdapterProvider linkAs={AppLink} pathname={pathname} navigate={(href, opts) => navigate(href, opts)}>
      <Outlet />
    </RouterAdapterProvider>
  );
}
```

```tsx
// Next.js app router: a client component rendered in app/layout.tsx around {children}
'use client';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { RouterAdapterProvider } from '@open_design/ui';

export function UiRouter({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  return (
    <RouterAdapterProvider
      linkAs={Link}
      pathname={usePathname()}
      navigate={(href, opts) => (opts?.replace ? router.replace(href) : router.push(href))}
    >
      {children}
    </RouterAdapterProvider>
  );
}
```

Keep `AppLink` at module level (a new component per render remounts every link). `Link` is enough for react-router:
the library sets `aria-current` itself, so `NavLink` adds nothing. No provider at all is valid too: links are plain
anchors and the active state follows `window.location`. Components use `useRouterAdapter()` (`Link`, `pathname`,
`hash`, `navigate`, `isActive`) and `RouterLink` from `@open_design/ui` for their own links.

## Screen patterns

`@open_design/ui/patterns` holds ready screens shared across apps, grouped by module (auth: sign in, verify code;
forms: form card, danger zone; settings: overview; states: error screen), each built from exported parts the app can recompose. The rules and numbers,
including what changes on a phone (below the `sm` breakpoint: 40px controls, 16px inputs, 15px body text, dialogs as
bottom sheets), are in [`docs/patterns/`](docs/patterns/README.md), shipped in the package.

## DataTable

`ShadcnDataTable` (from `@open_design/ui/data-table`) renders `DataTableColumn`s — `key`, `header`, `getValue`,
`render`, or the factories (`IdColumn`, `DateColumn`, `MonoColumn`, `LinkColumn`, `TableColumn`) — on TanStack Table v8.
Everything below is opt-in; without these props the table renders as before.

| Prop | Effect |
| --- | --- |
| `sortable` | Header click sorts (asc → desc → off) every column with a value; `column.sortable` overrides. |
| `filterable` | Excel-style funnel on every column with a value; a row-count bar («Showing X of Y», «Reset filters») above. |
| `resizable` / `storageKey` | Drag a header edge to resize, double-click for the default. `storageKey` remembers widths in `localStorage['<storageKey>:sizing']` (written when the drag ends; storage errors are ignored) and turns resizing on. |
| `virtual`, `rowHeight` (40), `height` (70vh) | Renders only the rows in view: fixed-height rows inside a scrolling body, so 5000+ rows stay smooth. |
| `rowClassName(row)`, `toolbar`, `labels` | Per-row classes; content next to the row count; UI texts (English by default). |

Column options: `filter` — `'values'` (distinct values with counts, «Select all», search), `'text'` (+ «contains»),
`'range'` (+ from/to: number inputs for numbers, date inputs for ISO strings), `false` (off); `size` — default width in px
when resizable; `align: 'right'` — right-aligned mono digits. A column sorts and filters on its `getValue` (or `ancestor`)
value, so return something plain (a number, an ISO date, a joined path) and format it in `render`.

```tsx
<ShadcnDataTable
  rows={rows}
  sortable
  filterable
  storageKey="app:table:ledger"
  virtual
  columns={[
    DateColumn({ key: 'date', header: 'Date', ancestor: 'date', size: 170, filter: 'range' }),
    { key: 'amount', header: 'Amount', ancestor: 'amount', align: 'right', filter: 'range', render: ({ value }) => fmt(value) },
    { key: 'account', header: 'Account', ancestor: 'account', filter: 'text', render: ({ value }) => value as string },
  ]}
/>
```

Why virtualization, not memoization alone: sorting or filtering re-renders every row anyway. With a fixed row height
the visible slice is arithmetic (`scrollTop / rowHeight` ± overscan) — no measuring, no dependency. The trade-off is
one-line cells (clipped, full value in `title`). The filter popover lists at most 200 values and asks to narrow by search.
