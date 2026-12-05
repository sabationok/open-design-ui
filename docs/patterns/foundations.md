# Foundations: phone vs desktop

One switch point: the `sm` breakpoint. Below 640px is a phone, from 640px up is everything else. Classes are written
desktop-first with `max-sm:` overrides (`h-8 max-sm:h-10`), not `h-10 sm:h-8`: tailwind-merge removes a plain base
class when a caller passes `className="h-6"`, but would leave an `sm:` class standing and break the caller's desktop
size. With `max-sm:` the caller's value wins on desktop; on a phone it still becomes the phone size.

## Sizes

| What | Desktop | Phone (< 640) | Rule |
| --- | --- | --- | --- |
| Button `default`, Input, Select, SearchSelect, ChipPicker input | 32 | 40 | A finger needs ~40–44; 40 keeps rows dense enough for forms |
| Button `icon` | 32 | 40 | Same |
| Button `sm` | 28 visible | 28 visible, 40 hit area | A pseudo-element (`before:-inset-2`) grows the tap target without changing the layout |
| `CONTROL_HEIGHT` `sm` / `md` | 32 / 36 | 40 / 40 | `xs` stays 24 (chips, inline tags) |
| Input / Select / Textarea text | 14 | 16 | iOS Safari zooms into any field under 16px on focus |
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
| Two or more row actions as buttons | One ⋯ button opening an `ActionSheet` | The row's name keeps its width; one action stays a button |
| Page header: title left, actions right | Actions under the title | A 390 width cannot fit both without truncating the title |
| Form card footer: hint left, button right | Hint on top, full-width buttons below, primary at the bottom | The primary action sits nearest the thumb |
| Provider buttons in two columns | One column | Labels like "Continue with Google" do not fit half of 358 |
| Field width capped at 300 | Full width | A capped field on a phone looks broken |

## Flex or grid

- A row of things of unknown count and width (actions, chips, badges): flex with wrap and a gap.
- A set of equal cards (settings overview, provider buttons): grid with fixed columns per breakpoint, and the last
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
