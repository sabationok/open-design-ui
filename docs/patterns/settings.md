# Settings: overview and page header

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

## Page header (`PageHeader` / `Page`)

| | Desktop | Phone |
| --- | --- | --- |
| Title | 24 semibold | 20 |
| Actions | at the end of the title row, aligned to its bottom | at the end of the title row, aligned to its top |

Rule: the action never wraps under the title; the title truncates instead. A button that drops to the start of a new
line reads as part of the content and jumps when the title length changes.

`hint` adds an (i) next to the title with a tooltip: for one sentence that explains the page, instead of a paragraph
that pushes the content down.
