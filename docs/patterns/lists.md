# Lists: row with actions, action sheet

Stories: `Patterns/Settings` (rows), `Molecules/ActionSheet`.

## Row with actions (`ListRow` + `RowActions`)

| Actions | Desktop | Phone |
| --- | --- | --- |
| 1 | a button | a button |
| 2 or more | buttons side by side | one ⋯ icon button (40) opening an `ActionSheet` |

Rule: on a phone the row's name keeps its width; two buttons would cut it to a few letters. The sheet runs the same
handlers; a destructive action stays red in it.

- `subject` is the sheet's title (the row's name), so the person sees what they act on.
- Buttons are outline by default, `ghost` for quiet ones, destructive for `danger`.

## Action sheet (`ActionSheet`)

A list of choices from the bottom of the screen (HIG action sheet), built on the dialog so it is a bottom sheet on a
phone and a small centred box on desktop.

| Part | Size |
| --- | --- |
| Row | 48 high, icon 16, 12 gap, 14 text |
| Cancel | its own row under a hairline, 48 high, medium weight |
| Title | 14 semibold; `showTitle={false}` keeps it for screen readers only |

Use for 2–6 choices about one thing. More choices or choices with inputs: a page or a dialog.
