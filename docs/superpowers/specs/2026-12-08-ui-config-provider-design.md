# UI config provider: how components present themselves — design

Status: direction from the owner (2026-12-08). Builds on the density spec (`2026-12-05-density-scale-size-design.md`).

## Why

Some components have more than one honest way to show on screen. A dropdown menu can be the browser's own picker,
a popover in the lib's style, or a bottom sheet on a phone. Which one is right depends on the project and on what is
inside (a long list of options, a few actions, nested levels). So the choice belongs to the project, and the person using the
app can change it too. Today it is hardcoded per component, and the only per-call knob is `nested`.

## The model

One provider, `UIConfigProvider`, holds the app's settings for how components present themselves. Every component
that has more than one presentation reads it. Order, first wins:

1. the component's own `presentation` prop (one call site);
2. the user's preference (set in the app, saved by the provider);
3. the app's config (`UIConfigProvider config`);
4. the lib default, which is today's look, so an app without the provider does not change.

Presentation is chosen per width, desktop and phone apart (phone = below 640px, the breakpoint the density tokens use).

```tsx
<UIConfigProvider
  config={{
    presentation: {
      menu: { desktop: 'lib', phone: 'sheet' },
      select: 'native',                     // one value = both widths
    },
  }}
  storageKey="my-app:ui"                    // optional: keeps the user's choices in localStorage
>
  <App />
</UIConfigProvider>

<DropdownMenu items={items} presentation="native" />   // this one menu only
```

```ts
const { presentation, setPresentation, resetPresentation } = useUIConfig();
setPresentation('menu', { phone: 'lib' });  // the user's own choice, e.g. from a settings page
```

## Presentations

| Value | What it is |
|-------|------------|
| `native` | the browser's own control (on phones the OS picker: wheel or list) |
| `lib` | the lib's own popover / panel in the lib's style |
| `sheet` | a bottom sheet in the lib's style, the phone look (also allowed on desktop) |

## Which components, which values

| Key | Components | Values | Default (desktop / phone) |
|-----|------------|--------|---------------------------|
| `menu` | `DropdownMenu`, `OptionsMenu` | `native`, `lib`, `sheet` | `lib` / `lib` |
| `contextMenu` | `CtxMenu` | `native` (the browser's own context menu, ours is off), `lib`, `sheet` | `lib` / `lib` |
| `select` | `Select`, `FilterSelect`, `QueueSelect` | `native`, `lib`, `sheet` | `native` / `native` for `Select` and `FilterSelect`. Inline add chips at both widths for `QueueSelect`. |
| `searchSelect` | `SearchSelect` | `lib`, `sheet` | `lib` / `lib` |

A component that does not support a value falls back to its default and warns once in development.

`QueueSelect` keeps its inline add chips by default. It follows `select` only when the `presentation` prop,
the user's preference, or app config explicitly sets a presentation for the current width.

`native` for an action menu: a transparent native `<select>` over the trigger, so the browser or the OS shows its
own list. A `sub` item becomes an `<optgroup>` (one level only, deeper levels are flattened with an indent).
A `check` item shows a ✓ in its label, a `radio` group becomes the options with the current one selected. `label` and
`separator` items become disabled options. Icons, shortcuts and `danger` colour are lost there, which the docs say.

`sheet` uses the lib's `Sheet` / `ActionSheet` with the same `MenuItem` list. Nested levels drill in place, the
way `nested="drill"` does today.

## Where it lives

- `src/config/UIConfigProvider.tsx`: the provider, `useUIConfig()`, `usePresentation(key, prop?)` (resolves the
  order above and the current width), types `Presentation`, `PresentationKey`, `UIConfig`. Exported from the
  package root.
- Width: one `usePhone()` hook on `matchMedia('(width < 40rem)')` via `useSyncExternalStore`, server snapshot =
  desktop, so SSR and the first client render agree.
- Without a provider `useUIConfig()` returns the lib defaults and a no-op setter. Components never require the
  provider.
- Owner: the maintainer (cross-domain). Each component's presentation code is its domain agent's (overlays for
  menus, forms for selects).

## Storybook

The **UI tuning** panel gets a "Presentation" section: one select per key and width. It writes the gallery's
config, so every story follows. A story `Foundations/Presentation` shows each component in each value at both
widths, plus a user settings example built on `useUIConfig()`.

## Non-goals

- Modal / Dialog as a sheet on phones, toasts placement, date pickers: later keys on the same provider, not now.
- Merging `RouterAdapterProvider` into this provider: stays separate.
- Density, scale and font stay `<html>` attributes and tokens, not provider settings.

## Compatibility

Minor release: a new provider and a new optional prop; no defaults change. Changeset lists the keys and values.
