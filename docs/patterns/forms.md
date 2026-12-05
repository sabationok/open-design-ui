# Forms: form card, danger zone, consent

Stories: `Patterns/Forms`.

## Form card (`FormCard`)

One setting or one small group, saved on its own (Geist's settings pattern).

| Part | Desktop | Phone | Rule |
| --- | --- | --- | --- |
| Padding | 24 | 16 | |
| Title / description | 16 semibold / 14 muted | same | |
| Field width | max 300 | full | A name field does not need 800px |
| Footer | hint left, action right at its own width, 12 vertical padding, grey ground | same | One footer for every card; the action is always at the end |

- `onSubmit` turns the card into a `<form>`, so Enter saves.
- Save stays disabled until the value changes.

## Danger zone (`DangerZone`)

The same `FormCard` (same border, same footer) with a destructive button: only the button says it is dangerous. The button opens the
shared confirm (`useDialogs().confirm`, destructive variant); `confirmText` asks the person to type a value (the
email, the project name) before the confirm button turns on. Put it last on the page.

## Consent (`Checkbox` with `description`)

The label in 14, the description under it in `text-caption` muted. The box aligns with the first line of the label,
not the middle of the block. Use for opt-ins: one checkbox, one sentence of what it means and how to undo it.
