# States: empty, not ready, error, confirm

Stories: `Patterns/States`.

## Empty and not ready (`EmptyState`)

Icon, one-line title, one sentence of what to do, one action. "Nothing here yet" and "not set up yet" are the same
shape; the action differs (create vs connect). Centred in the block it replaces, never a full page of its own.

## Error (`ErrorScreen`)

| Part | Value |
| --- | --- |
| Icon tile | 44, radius 8, border, icon 20 |
| Title | 20 semibold |
| Description | 14 muted, max 384 wide |
| Action | one; full width up to 320 on a phone |
| Vertical padding | 64 |

- `role="alert"`; `fullScreen` fills the screen for a route-level error, otherwise it fills its block.
- Words only: what happened and what to do. No codes, stack traces or paths; those go to logs.

## Confirm (`useDialogs().confirm`)

Desktop: a centred dialog, title left, buttons right (cancel, then the action). Phone: a bottom sheet, buttons full
width and stacked, the action on top. Destructive actions use the destructive variant; irreversible ones add
`confirmText` (type the name to confirm).
