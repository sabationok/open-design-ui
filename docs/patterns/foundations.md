# Foundations: phone vs desktop

One switch point: the `sm` breakpoint. Below 640px is a phone, from 640px up is everything else. Control sizes do
not use `max-sm:` classes any more: the phone block of the density table (`theme.css`, `@media (width < 40rem)`)
gives every step its phone values, so a control follows the phone by its `ctl-*` step alone. `max-sm:` stays for
layout that moves (dialog → sheet, a title size, a row that wraps), written desktop-first (`max-sm:…`, not `sm:…`)
so a caller's plain class still wins on desktop.

## Sizes

Every control takes `size?: ControlSize` (`xs | sm | md | lg`, default `md`) and reads one step of the density table
(`CONTROL_STEP` + `CONTROL_BASE`, see `src/lib/componentSize.ts`). Steps at the defaults (desktop `default`, phone
`comfortable`, scale 1, font `default`):

| What | Desktop | Phone (< 640) | Rule |
| --- | --- | --- | --- |
| step `xs` (Button `xs`, PagerButtons, SelectAllBar, dense rows) | 24 | 24 visible, 40 hit area on Button | A pseudo-element (`before:-inset-2`) grows the tap target without changing the layout |
| step `sm` (ToggleChip default, TabsList, SearchSelect `sm`) | 28 | 32 | A step below the controls beside it |
| step `md` (Button, Input, Select, IconButton, SearchInput, menu rows: the default) | 32 | 40 | A finger needs ~40–44; 40 keeps rows dense enough for forms |
| step `lg` (TabsGroup default, CodeInput cells) | 40 | 40 | |
| `iconOnly` / IconButton / IconLink | a square of the step | same | `CONTROL_ICON_ONLY` |
| Input / Select / Textarea text | the step's text (14 at `md`) | never below 16 | iOS Safari zooms into any field under 16px on focus (`CONTROL_FIELD_TEXT`, `--ds-input-text-min`) |
| Body text `text-sm` | 14 | 15 | Phones are read at arm's length; 15 matches the HIG body size class |
| `text-caption` (hints, footers, links under fields) | 13 | 14 | A token, not `text-[13px]`, so it scales with the phone rule |
| Page title (`PageHeader`) | 24 | 20 | A 24 title wraps on 390 with any action next to it |
| Action sheet row | 48 | 48 | A list of choices for a thumb; HIG's 44 plus a margin |

`--text-sm` and `--text-caption` are overridden in `theme.css` under `@media (width < 40rem)` inside `@layer base`, so
the whole app follows without per-component classes. `cn()` knows `text-caption` is a font size (tailwind-merge
extension), so `text-caption text-muted-foreground` keeps both.

## What moves on a phone

| Desktop | Phone | Rule |
| --- | --- | --- |
| Dialog / AlertDialog centred | Bottom sheet: full width, top corners 12, max 90% of the screen height, scrolls inside, bottom padding respects the home indicator | Thumbs reach the bottom; a centred box on a phone wastes the reachable area (`DIALOG_SHEET_ON_PHONE`) |
| Page header: title left, actions right | Same; the title truncates | An action never wraps under the title |
| Form card footer: hint left, button right | Same, button at its own width | One footer shape everywhere; buttons right (or centred in a centred card like sign in) |
| Provider buttons in two columns | One column | Labels like "Continue with Google" do not fit half of 358 |
| Field width capped at 300 | Full width | A capped field on a phone looks broken |

## Flex or grid

- A row of things of unknown count and width (actions, chips, badges): flex with wrap and a gap.
- A set of equal cards (settings overview, sign in providers): grid with fixed columns per breakpoint, and the last
  odd card spans the row so the grid has no holes.
- A form: one column always. Two short fields side by side only when they are one value (first + last name).

## Spacing

| What | Desktop | Phone |
| --- | --- | --- |
| Page side padding | 24 | 16 |
| Card padding | 24 | 16 |
| Gap between cards | 16 | 16 |
| Gap between fields | 16 | 16 |
| Card radius | 12 | 12 |

## Motion

Every animation takes its classes from `MOTION` (`src/lib/motion.ts`, exported from the package); never write
`animate-in`, `duration-200`, `slide-in-…` or `transition-transform` by hand in a component.

| Preset | Use |
| --- | --- |
| `fade` | overlays, scrims (Radix `data-state`) |
| `pop` | centred dialogs, popovers: fade plus zoom from 95% |
| `sheetBottom` / `drawerRight` | sheets and drawers: fade plus a short 2rem slide, whatever the height |
| `sheetBottomOnPhone` | a dialog that is a bottom sheet below `sm` (part of `DIALOG_SHEET_ON_PHONE`) |
| `appear` / `rise` | play once on mount: a veil, a panel popping up inside a view |
| `transition` / `transitionOpacity` | a state you toggle by class |
| `rotate` | chevrons and carets |
| `collapse` | height collapse on a `grid` wrapper (`grid-rows-[0fr]` ↔ `grid-rows-[1fr]`) |
| `spin` | spinners (they keep spinning under reduced motion) |

Speed and curve are tokens: `--ds-motion-fast` (150ms), `--ds-motion-base` (200ms), `--ds-motion-ease`. An app
overrides them to change the whole UI. All presets are off under `prefers-reduced-motion`, except `spin`. Colour
hovers (`transition-colors`) stay plain Tailwind. The gallery page is Foundations / Motion.
