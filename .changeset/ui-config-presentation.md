---
"@open_design/ui": minor
---

Add `UIConfigProvider`, optional persisted user preferences, and per-width presentation overrides.

- `menu` (DropdownMenu and OptionsMenu): `native`, `lib`, `sheet`.
- `contextMenu` (CtxMenu): `native`, `lib`, `sheet`.
- `select` (Select, FilterSelect, and QueueSelect): `native`, `lib`, `sheet`.
- `searchSelect` (SearchSelect): `lib`, `sheet`.

Existing components keep their default appearance. Storybook's UI tuning panel can set presentation per width.
The Sheet × icon is now `aria-hidden`, SearchSelect's search input has an `id`, and ArrowDown clamps the active index to 0 on an empty SearchSelect list.
