# Menu and select presentation

Set project defaults through `UIConfigProvider config={{ presentation: … }}`. A string applies at both widths.
Set `desktop` and `phone` independently with an object. Phones are viewports below `40rem`.
An omitted width inherits the next applicable setting.

| Key | Components | Values | Default at both widths |
| --- | --- | --- | --- |
| `menu` | `DropdownMenu`, `OptionsMenu` | `native`, `lib`, `sheet` | `lib` |
| `contextMenu` | `CtxMenu` | `native`, `lib`, `sheet` | `lib` |
| `select` | `Select`, `FilterSelect`, `QueueSelect` | `native`, `lib`, `sheet` | `native` for `Select` and `FilterSelect`. Inline add chips for `QueueSelect`. |
| `searchSelect` | `SearchSelect` | `lib`, `sheet` | `lib` |

For each width, the component's `presentation` prop wins, followed by the user's preference, app config, and the library default.
An unsupported value falls back to the library default and warns once per key and value in development.
Without a provider, the hooks return library defaults and the preference setters are no-ops.

`QueueSelect` keeps its inline add chips by default. It follows `select` only when the `presentation` prop,
the user's preference, or app config explicitly sets a presentation for the current width.

```tsx
<DropdownMenu items={items} presentation={{ phone: 'sheet' }} />
```

- **Native** uses the platform picker for action menus and regular selects. Action menus use a transparent select over the trigger.
  The first submenu level becomes optgroups and deeper levels become indented options. Checked rows and selected radio choices
  carry a ✓. The first current radio option is selected in the picker. Labels and separators are disabled options. Native
  pickers omit icons, shortcuts, rich hints, and danger colours. Give custom triggers and options text labels.
  Native context menus are handled by the browser. Choosing `native` for QueueSelect opens the browser picker for adding to the queue.
- **Lib** uses the library popover. SearchSelect includes a search input. QueueSelect opens a picker for options still available
  to add and keeps the ordered chips visible.
- **Sheet** uses a bottom sheet at either width. Menu sublevels drill into the same sheet and offer a back button.
  Context menus open on right click, long press, or the context-menu key on a focused trigger. SearchSelect keeps its search input.

For a settings screen, `useUIConfig().presentation` contains the effective settings at both widths.
`setPresentation('menu', { phone: 'lib' })` changes the phone preference and preserves the desktop preference.
`resetPresentation('menu')` clears the user's choices for that key. Call `resetPresentation()` to clear all choices.
An optional `storageKey` persists preferences in localStorage. Server rendering uses the desktop snapshot and loads
stored preferences after hydration.

In Storybook, use **UI tuning → Presentation** to set gallery-wide defaults. **Foundations/Presentation** shows
explicit variants at desktop and phone widths and includes a user settings example.
