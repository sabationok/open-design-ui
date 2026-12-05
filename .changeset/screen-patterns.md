---
'@open_design/ui': minor
---

Screen patterns and phone sizing.

- New entry `@open_design/ui/patterns`: `AuthScreen`, `AuthCard`, `AuthActions`, `AuthDivider`, `ProviderButtons`, `AuthFooterLine`, `AuthLink`, `SignInForm`, `VerifyCodeForm` (auth), `FormCard`, `DangerZone` (forms), `SettingsOverview`, `OverviewCard`, `OverviewRow` (settings), `ErrorScreen` (states). Specs with the numbers ship in `docs/patterns/`.
- New components: `Avatar` (atoms), `CodeInput` and `ActionSheet` (molecules).
- Phone sizing across the lib (below the `sm` breakpoint, 640px): default and icon buttons, inputs, selects, `SearchSelect`, the `ChipPicker` input and `CONTROL_HEIGHT` `sm` / `md` are 40px high; `sm` buttons keep their size with a 40px hit area; fields use 16px text so iOS does not zoom; `--text-sm` is 15px and the new `--text-caption` (13px, class `text-caption`) is 14px. Desktop sizes are unchanged and a caller's `className` still wins on desktop; an explicit height becomes 40px on phones.
- `Dialog` and `AlertDialog` open as bottom sheets on phones (`DIALOG_SHEET_ON_PHONE` is exported); their headers are left-aligned at every width.
- `cn()` knows `text-caption` is a font size.
- `Checkbox` takes `description`; `PageHeader` and `Page` take `hint` (an info tooltip next to the title); on phones the page title is 20px. Header actions stay at the end of the title row on every width (they no longer wrap under the title).
- New theme mappings: `ds-green-700`, `ds-amber-700`, `ds-purple-700`, `ds-pink-700`.
