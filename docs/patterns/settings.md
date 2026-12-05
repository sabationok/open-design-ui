# Settings: overview, form card, danger zone, consent, page header

Stories: `Patterns/Settings`.

## Settings overview (`SettingsOverview` + `OverviewCard` + `OverviewRow`)

A home page of an account or app: one card per section, each with its key values and one "Open" link.

| | Phone | From 768 | From 1280 |
| --- | --- | --- | --- |
| Columns | 1 | 2 | 3 |
| Last card | — | spans 2 when the count is odd | spans what is left in its row (1, 2 or 3) |

Rule: a grid of equal cards never has a hole; the last card takes the rest of its row.

- Card: radius 12, border, header 16 side padding with the title (14 semibold) and "Open" (`text-caption`, muted).
- Row: min height 48, label 14 with an optional `text-caption` hint under it, value on the right (text, badge or a
  switch). Rows are split by hairlines.
- One link per card, not one per row: a row is a summary, the section page is where things change.

## Form card (`FormCard`)

One setting or one small group, saved on its own (Geist's settings pattern).

| Part | Desktop | Phone | Rule |
| --- | --- | --- | --- |
| Padding | 24 | 16 | |
| Title / description | 16 semibold / 14 muted | same | |
| Field width | max 300 | full | A name field does not need 800px |
| Footer | hint left, action right, 12 vertical padding, grey ground | hint on top, full-width buttons below, primary last | The primary is nearest the thumb |

- `onSubmit` turns the card into a `<form>`, so Enter saves.
- Save stays disabled until the value changes.

## Danger zone (`DangerZone`)

A `FormCard` with `tone="danger"`: red border, red footer ground, a destructive outline button. The button opens the
shared confirm (`useDialogs().confirm`, destructive variant); `confirmText` asks the person to type a value (the
email, the project name) before the confirm button turns on. Put it last on the page.

## Consent (`Checkbox` with `description`)

The label in 14, the description under it in `text-caption` muted. The box aligns with the first line of the label,
not the middle of the block. Use for opt-ins: one checkbox, one sentence of what it means and how to undo it.

## Page header (`PageHeader` / `Page`)

| | Desktop | Phone |
| --- | --- | --- |
| Title | 24 semibold | 20 |
| Actions | right of the title, aligned to its bottom | under the title |

`hint` adds an (i) next to the title with a tooltip: for one sentence that explains the page, instead of a paragraph
that pushes the content down.
