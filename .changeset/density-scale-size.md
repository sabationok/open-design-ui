---
'@open_design/ui': major
---

Density, scale and font size as project tokens, and one control size scale `xs | sm | md | lg`.

Moving an app: `docs/migrations/density-scale-size.md` in the package (`node_modules/@open_design/ui/docs/migrations/`),
with the finds, the questions to ask and the steps. The rename table below is the short form.

- Four axes a project sets once on `<html>`: `data-density="compact|default|comfortable"` (desktop),
  `data-density-phone="default|comfortable"` (below 640px), `data-scale="0.875|1|1.125|1.25"`, `data-font="small|default|large"`.
  No attributes = desktop `default`, phone `comfortable`, scale 1, font `default`: today's sizes. Any token can also be
  overridden in an unlayered `:root { … }` after `theme.css` (presets live in `@layer base`).
- Inputs: `--ds-scale`, `--ds-scale-phone`, `--ds-font-scale`, `--ds-font-scale-phone`.
- Step table per density, steps `xs | sm | md | lg` (24 / 28 / 32 / 40px at defaults):
  `--ds-ctl-{step}-{px|py|gap|text|lh|icon|min}`. Utilities `ctl-xs|sm|md|lg` copy one step into `--ctl-px --ctl-py
  --ctl-gap --ctl-text --ctl-lh --ctl-icon --ctl-min` (× scale; text and line height also × font).
- Composite spacing per density: `--ds-field-gap`, `--ds-form-gap`, `--ds-stack`, `--ds-card-p`, `--ds-dialog-p`,
  `--ds-row-py`, `--ds-row-px`; spacing utilities `gap-field`, `gap-form`, `gap-stack`, `p-card`, `p-dialog` (any
  spacing utility with these names) and `py-row` / `px-row`.
- Layout tokens, never scaled: `--ds-page-gutter`, `--ds-page-gutter-phone`, `--ds-sidebar-w`, `--ds-page-max-w`.
- The type scale `--text-xs … --text-2xl` and `--text-caption` follow the font size; `--radius` follows the scale.
  Phones keep 15px body and 14px caption (the old phone `--text-sm` override now goes through the font scale).
- New exports `CONTROL_STEPS` and `ControlSize` (`'xs' | 'sm' | 'md' | 'lg'`).
- `cn()` knows the `ctl-*` group (steps conflict with each other, not with single properties) and the spacing names.

Controls on the step table (breaking):

- One size vocabulary `xs | sm | md | lg`, default `md`, on Button, Input, Textarea, Select, IconButton, IconLink,
  ToggleChip, TabsGroup, TabsList, SearchInput, SearchBox, PagerButtons (SearchSelect: `sm | md`; ActionButton: `xs | md`).
- Renames: Button `sm` → `xs`, `default` → `md`, `icon` → boolean `iconOnly`; `ComponentSize` → `ControlSize`
  (`sm`/`md` → `md`, the 36px step is gone); `CONTROL_HEIGHT` / `CONTROL_SQUARE` → `CONTROL_STEP` + `CONTROL_BASE` /
  `CONTROL_ICON_ONLY`; Select `sm` → `xs`, `default` → `md`; ToggleChip `sm` → `xs`, `md` → `sm` (new default `sm`);
  TabsGroup `xs` → `sm`, `sm` → `md`, `md` → `lg` (new default `lg`); TabButtons `sm` → `xs`, `md` → `sm` (new default
  `sm`, `lg` is new); NavTabs follows TabsGroup (it passes `size` on); ActionButton `sm` (the default, 32px) → `md`, `xs` stays;
  JSONPathPicker gets `size` (default `md`).
- Controls use `min-height` from the step instead of a fixed height, and no `max-sm:` size classes: the phone block
  of the density table does that (Button `xs` keeps its 40px phone hit area).
- Field text is never below 16px on phones (`--ds-input-text-min`, `CONTROL_FIELD_TEXT`), and a field keeps the step's
  line height (20px at the defaults, 24px on phones). Typecheck does not catch most renames (`sm`, `md`, `xs` stay valid
  with new pixels): use the greps in the migration guide.
- A fixed `h-*` on a lib control: below the step's min height it has no effect, at or above it sets the exact height.
- New exports `CONTROL_STEP`, `CONTROL_BASE`, `CONTROL_ICON_ONLY`, `CONTROL_FIELD_TEXT`, `CONTROL_FIELD_HEIGHT`.
- Look changes at the defaults: `lg` controls 44px on phones (were 40, same as `md`); menu rows 40px on phones; CodeInput cells square (44); standalone SearchInput 32 / 40;
  SearchSelect `sm` text 13px (was 12); TabButtons 34 on desktop (was 33.5) and 38 on phones (was 33.5), `xs` about +2px,
  gap 8px (was 6); Select `lg` left padding 16px (was 12); StatPanelView edit / delete buttons 32px on phones (were 40) with a
  14px icon on desktop (was 16); SearchSelect `md` trigger text 15px on phones (was 16), its dropdown search field 13px on
  desktop (was 12) and 32px / 16px text on phones (were 28 / 12); JSONPathPicker button 32 / 40, level with SearchInput; TabsList 13px text on desktop and 40px on phones (was 14px, fixed 36).

Composite spacing from the density tokens:

- `FormField` (`gap-field`), `FormCard` (`p-card`, `gap-form`, footer `px-card`), `AuthCard` (`p-card`), `Section`
  and `ErrorScreen` (`gap-stack`), `PageHeader` toolbar (`gap-stack`), `ListRow`, `SettingsGroup`, `OverviewCard` rows
  (`px-row py-row`), `SettingsRow` and table cells (`px-row`), `Modal` / `Sheet` (`p-dialog`, `px-dialog`), `Dialog`,
  `AlertDialog` (`p-card`), `DialogBody` (`gap-form`). No `max-sm:` padding left in them.

Layout tokens in use: `AppShell` sidebar width reads `--ds-sidebar-w`; `Page` gutters (and the sticky bar bleed) read `--ds-page-gutter` /
`--ds-page-gutter-phone`; `width="lg"` reads `--ds-page-max-w`. Defaults equal the old classes; none follows scale or font.

Tuning of the new presets (defaults and phone comfortable unchanged):

- Compact `lg` has 18px side padding; comfortable `sm` has a 20px line and 8px padding (same 36px height).
- Compact `sm` stays 22px so that compact reads xs 20 < sm 22 < md 26 < lg 34.
