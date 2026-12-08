---
"@open_design/ui": minor
---

Add `UIConfigProvider`, optional persisted user preferences, and per-width presentation overrides.

- `menu` (DropdownMenu and OptionsMenu): `native`, `lib`, `sheet`.
- `contextMenu` (CtxMenu): `native`, `lib`, `sheet`.
- `select` (Select, FilterSelect, and QueueSelect): `native`, `lib`, `sheet`.
- `searchSelect` (SearchSelect): `lib`, `sheet`.

Existing components keep their default appearance. Storybook's UI tuning panel can set presentation per width.
