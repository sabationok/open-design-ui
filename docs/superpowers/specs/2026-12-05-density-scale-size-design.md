# Density, scale, font size and component size — design

Status: approved direction from the owner (2026-12-05), mockup `docs/mockups/density-tokens.{html,png}`.

## Why

`@open_design/ui` is a design system that each project tunes, not one look every app copies. A data-heavy admin
needs small, dense controls to fit a lot on screen; an app with little data wants big, easy targets and readable
text. Today the sizes are hardcoded in the components (`h-8 max-sm:h-10`, `text-sm`, `px-3`, `gap-1.5`), and on
phones everything is forced to the large touch size. No project can change that without overriding classes.

## The model: four independent axes, plus layout

None of them replaces another.

| Axis | Who sets it | What it changes |
|------|-------------|-----------------|
| **Density** | the project, once (desktop and phone apart) | the project's step table: for each step `xs` / `sm` / `md` / `lg` its paddings, inner gap (text to icon) and font size; plus the spacing inside composite pieces: label to input, between fields of a form, card and dialog padding, list and table row padding, between blocks of a section |
| **Scale** | the project (desktop and phone apart) | a zoom of everything in a component: min size, paddings, gaps, icon, radius, font. At scale 1.25 a `sm` button gets other pixels |
| **Font size** | the project (desktop and phone apart) | text only (size + line height). Paddings stay; bigger text pushes the control from inside, so it grows a little |
| **Component size** | the call site, `size` prop | which step of the density table this one component uses (`<Button size="lg">` in one dialog) |
| **Layout** | the project, separate tokens | page gutters to the screen edge, sidebar width, grid. Not touched by density, scale or font size |

Consequences:

- Controls have **no fixed height**. Height = content (line height of the text, or the icon) + vertical padding,
  with a `min-height` per step only for icon-only and empty controls. Font size can therefore grow a control.
- Density desktop has three presets: `compact`, `default`, `comfortable`. Phone has two: `default`, `comfortable`.
- On phones, text inside inputs is never below 16px whatever the settings (iOS zooms the page on focus below that).
- A project can pick a preset and still override any single token in CSS.

## How a project sets it

```html
<html data-density="compact" data-density-phone="default"
      data-scale="1" data-font="default">
```

```css
:root { --ds-scale: 1.125; --ds-page-gutter: 20px; --ds-ctl-md-px: 14px; }   /* any token, after theme.css */
```

```tsx
<Button size="lg">Refund</Button>
```

Phone = below the `sm` breakpoint (640px), the same breakpoint the lib already uses.
Defaults (no attributes): desktop `default`, phone `comfortable`, scale 1, font `default` — this is what the lib
renders today, so existing apps do not change.

## Tokens

All in `src/styles/theme.css`. Names are final shape; numbers are placeholders to tune in Storybook.

**Axes (inputs):**

- `--ds-scale` (number, default 1), `--ds-scale-phone` (default = `--ds-scale`).
- `--ds-font-scale` (number; presets `small` 0.93, `default` 1, `large` 1.143), `--ds-font-scale-phone`.
  `data-scale` / `data-font` attributes are sugar that set these numbers; a raw number in CSS is also fine.
- Density preset = a block of base values selected by `[data-density=…]` (and the phone block inside
  `@media (width < 40rem)` by `[data-density-phone=…]`).

**Step table (per density, per step `xs` / `sm` / `md` / `lg`), base values before scale:**
`--ds-ctl-{step}-px`, `--ds-ctl-{step}-py`, `--ds-ctl-{step}-gap`, `--ds-ctl-{step}-text`, `--ds-ctl-{step}-lh`,
`--ds-ctl-{step}-icon`, `--ds-ctl-{step}-min`.

**Steps are an open list (owner, 2026-12-05).** Four ship: `xs` (dense rows, 24px at defaults), `sm` (28),
`md` (32, default), `lg` (40). One list in the lib (`CONTROL_STEPS` in `src/lib/componentSize.ts`, mirrored by
the `ctl-*` utilities and the tailwind-merge group) defines them; adding a fifth (`xl`) is that list plus its
token block per density, no component edits. A component that makes sense only in some steps types its prop as
`Extract<ControlSize, 'sm' | 'md'>` (Badge, Kbd); controls (Button, Input, Select, IconButton…) take all.
A project can retune any step's tokens but cannot add a step without a lib release.

**Composite spacing (per density):** `--ds-field-gap` (label to input, input to hint), `--ds-form-gap` (between
fields), `--ds-stack` (between blocks), `--ds-card-p`, `--ds-dialog-p`, `--ds-row-py`, `--ds-row-px`.

**Derived (what components read):** every length above × `--ds-scale`; every text and line-height also ×
`--ds-font-scale`. Radius `--radius` × `--ds-scale`. Borders stay 1px.

**Layout (never scaled):** `--ds-page-gutter`, `--ds-page-gutter-phone`, `--ds-sidebar-w`, `--ds-page-max-w`.

## How components use the tokens

- Tailwind v4 custom utilities in `theme.css`: `ctl-xs`, `ctl-sm`, `ctl-md`, `ctl-lg` set **only variables** (`--ctl-px`,
  `--ctl-py`, `--ctl-gap`, `--ctl-text`, `--ctl-lh`, `--ctl-min`, `--ctl-icon`); one base class list per control
  reads them (`px-(--ctl-px) py-(--ctl-py) min-h-(--ctl-min) text-(length:--ctl-text) …`). So a caller's single
  `px-6` or `text-xs` overrides one property cleanly, and `ctl-lg` from `className` swaps the whole step (my call). `button`, `input`, `select`, `textarea`,
  `IconButton`, `ToggleChip`, tabs, menu items, `SearchInput`, `CodeInput` cells map their `size` variant to one of
  them. `size` stays a cva variant, so the public prop is unchanged; default is `md`.
- Spacing values registered in `@theme inline` under the spacing namespace (`--spacing-field`, `--spacing-form`,
  `--spacing-stack`, `--spacing-card`, `--spacing-dialog`, `--spacing-row`) give utilities like `gap-form`,
  `p-card`, `py-row`. Composite pieces (`FormField`, `FormCard`, `Modal`, `Sheet`, `Card`/`SectionCard`,
  `ListRow`, table cells, `SettingsGroup`, `PageHeader`, `EmptyState`) use them instead of `gap-2`, `p-4`, `p-6`.
- Layout pieces (`AppShell`, `Page`) use the layout tokens.
- `cn` (tailwind-merge) learns: one new class group `ctl` (`ctl-xs|sm|md|lg` conflict with each other), and
  `theme.spacing: ['field','form','stack','card','dialog','row']` so `gap-form` conflicts with `gap-4`.
- Presets and the phone block live in `@layer base` (as the phone block does today), so a project's unlayered
  `:root { --ds-… }` always beats a preset.
- All `max-sm:` size overrides in components are removed; the phone preset does that job. The phone `--text-sm`
  override in `theme.css` becomes `--ds-font-scale-phone`.
- **Font scale reaches the whole type scale** (`--text-xs` … `--text-2xl`, `--text-caption`), not only lib
  components, so app body text follows the project's choice; the phone default keeps today's 15px body (my call:
  the font axis is the project's, and "existing apps do not change" must hold for app text too).

## Approaches considered

1. **Presets of tokens + size prop + scale/font multipliers (chosen).** One switch per project, any token
   overridable, local size at the call site. Matches how the owner described the axes.
2. Free tokens only, no presets. Rejected: every project would tune dozens of values from zero.
3. Size prop only, no project tokens. Rejected by the owner's model: the prop picks a step, it must not define
   what the step is; a project could not make all its controls denser in one place.
4. Global `zoom` / root `font-size` for scale. Rejected: `zoom` breaks pointer maths and popover positioning;
   a root font-size change also scales layout gutters and every app class, which layout must not follow.

## Storybook

- Toolbar globals: Density (compact / default / comfortable), Density phone (default / comfortable), Scale
  (0.875 / 1 / 1.125 / 1.25), Font (small / default / large). A decorator writes them as `data-*` / CSS variables
  on `<html>`.
- `Foundations/Density` page: the matrices from the mockup (step × density, step × scale, step × font) rendered
  with real components, and the admin example at compact and comfortable.
- Existing stories keep working at defaults; the check is done at compact desktop and both phone presets.

## Non-goals

- No new components here (dropdown sheet on phones, toasts, menus, 404 and so on come after, on these tokens).
- No per-subtree density (`data-density` on a dialog). The local tool is the `size` prop. The CSS cascade would
  allow it, but it is not documented or tested.
- Data table internals beyond row padding and cell text.

## Compatibility

- Defaults reproduce today's sizes within a pixel, for consumers that do not set attributes (apart from the renamed sizes). Controls switch from `height` to `min-height`: a caller's `h-9` is a floor-and-ceiling only where it is at least
  the step's min height; on a phone preset whose min is 40px it renders 40px.
- **One size vocabulary (owner, 2026-12-05):** every control takes `size?: ControlSize` (`'xs' | 'sm' | 'md' | 'lg'`),
  default `md`. Button `sm` → `xs` (same 24px), `default` → `md`, `lg` → `lg`, `icon` → boolean `iconOnly`;
  `ComponentSize` `xs` → `xs`, `sm`/`md` → `md` (the 36px step goes); the type becomes `ControlSize`. This makes the release **major**.
- Changeset: major, with the attributes, token names and the rename table.
- Skill `~/.claude/skills/open-design-ui` and the integrator agent learn the axes (the integrator picks density
  and scale per app during integrate mode).

## Left to the builder

- Exact numbers of every token (tune against the mockup in Storybook).
- Whether `Badge`, `Avatar`, `Kbd` follow the step table or only scale (default: only scale).
- Order of component migration inside a phase.
