# Migration: density, scale, font and one size scale

Design: `docs/superpowers/specs/2026-12-05-density-scale-size-design.md` in the lib repo. The lib's `theme.css` on
the installed version is the truth for token names and numbers.

## What changed and why

Sizes are no longer hardcoded in components. Each app tunes them once:

- **Density** (`data-density` on `<html>`: `compact` / `default` / `comfortable`; phone `data-density-phone`:
  `default` / `comfortable`) is the app's step table: paddings, inner gap and text per size step, and the spacing
  in forms, cards, dialogs and rows.
- **Scale** (`data-scale`: `0.875` / `1` / `1.125` / `1.25`) zooms every size of every component.
- **Font** (`data-font`: `small` / `default` / `large`) changes text only.
- **Size prop** picks a step at one call site. One scale for all controls: `xs | sm | md | lg`, default `md`.
- **Layout** (page gutters, sidebar, page width) has its own tokens and follows none of the above.

With no attributes the app looks as before, except the renames below.

Breaking:

| Before | After |
|--------|-------|
| `<Button size="sm">` (24px) | `size="xs"` |
| `<Button size="default">` | drop the prop (`md`) |
| `<Button size="icon">` | `<Button iconOnly>` (with `size` if not `md`) |
| `ComponentSize`, `CONTROL_HEIGHT`, `CONTROL_SQUARE` | `ControlSize`, `CONTROL_STEP` + `CONTROL_BASE` (+ `CONTROL_ICON_ONLY` for a square) |
| `size="sm"` on `IconButton`, `SearchBox`, `PagerButtons`, `IconLink` (32px) | `size="md"` or drop |
| `size="md"` on the same (36px) | drop (renders 32px) or `size="lg"` (40px): look at the screen |
| `size="xs"` on the same | unchanged |
| `<Select size="sm">` (24px) / `size="default"` / `size="lg"` | `size="xs"` / drop / unchanged |
| `<ToggleChip size="sm">` (22px) / `size="md"` (default, 29.5px) | `size="xs"` (24) / drop (default is now `sm`, 28) |
| `<TabButtons size="sm">` (28) / `size="md"` (default, 33.5) | `size="xs"` (30) / drop (default is now `sm`, 34) |
| `<TabsGroup size="xs">` (28) / `size="sm"` (36) / `size="md"` (default, 40) | `size="sm"` (28) / `size="md"` (32) / drop (default is now `lg`, 40) |
| the same `size` values on `<NavTabs>` (it passes `size` to `TabsGroup`) | the same renames as `TabsGroup` |
| `<ActionButton size="sm">` (default, 32px) / `size="xs"` | drop (default is now `md`, 32) / unchanged; no other steps |
| `<JSONPathPicker>` had no size | takes `size` (default `md`); nothing to change unless a call site wants another step |
| `Input`, `Textarea`, `SearchInput`, `TabsList` had no size | take `size` (default `md`; `TabsList` default `sm`) |
| controls are fixed `height` | `min-height` from the step: an `h-*` below the step's min height has no effect; at or above it, it sets the exact height (`<Button className="h-7">` is now 32, not 28). Drop it and pick a `size` |
| a field's text made smaller with `text-xs` | `[--ctl-text:var(--text-xs)]`, so the 16px phone floor still holds (on any control a font-size class such as `text-xs` also makes `cn` drop the step's line height) |

Look changes at the defaults, on purpose:

- `size="lg"` controls on phones: 44px (were 40, the same as `md`).
- Menu rows (`Menu`, `OptionsMenu`): 40px on phones (were 32).
- `CodeInput` cells: squares of the `lg` step (44, were 40×48 desktop / 48×56 phone).
- Standalone `SearchInput`: 32 / 40 (was ~36 / 40).
- `SearchSelect size="sm"`: 32 on phones (was 28), text 13px on desktop (was 12). `size="md"` trigger text on phones is
  15px (was 16). The search field inside its dropdown is the `sm` field step: 13px text on desktop (was 12), 32px and
  16px text on phones (were 28 and 12).
- `Select size="lg"`: left padding 16px (was 12).
- `StatPanelView` edit and delete buttons: 32px on phones (were 40); the icon is 14px on desktop (was 16: the button's
  own icon rule used to beat the icon's class).
- `xs` field: text 16px on phones (was 12).
- `TabButtons`: 34 on desktop (was 33.5), 38 on phones (was 33.5; the `sm` step is 32 there); `xs` is about +2px; the
  gap between buttons is 8px (was 6).
- `JSONPathPicker`: button and field are the `md` step, 32 / 40 (the button was ~34 with 12px text).
- `TabsList` (default `sm`): 36 on desktop with 13px text and 10px side padding (was 14px and 12px, so ~15px
  narrower), 40 on phones (was a fixed 36). The old trigger matched no step (the `sm` height with the `md` text);
  pass `size="md"` for the `md` text at 40 / 48.

Table cells take their side padding from `--ds-row-px`; their vertical padding stays 16px (`--ds-row-py` is 10).

Tokens, for apps that tune: step table `--ds-ctl-{xs|sm|md|lg}-{px|py|gap|text|lh|icon|min}`; spacing
`--ds-field-gap`, `--ds-form-gap`, `--ds-stack`, `--ds-card-p`, `--ds-dialog-p`, `--ds-row-py`, `--ds-row-px`
(utilities `gap-field|form|stack`, `p-card`, `p-dialog`, `px-row` / `py-row`); layout `--ds-page-gutter`,
`--ds-page-gutter-phone`, `--ds-sidebar-w`, `--ds-page-max-w`; axes `--ds-scale`, `--ds-scale-phone`,
`--ds-font-scale`, `--ds-font-scale-phone`.

New for local controls: `CONTROL_STEP`, `CONTROL_BASE`, `CONTROL_ICON_ONLY`, `CONTROL_FIELD_TEXT`,
`CONTROL_FIELD_HEIGHT` (one-line fields), and the token `--ds-input-text-min` (16px on phones, 0 elsewhere).

## Find

Prettier-style JSX puts props on their own lines, and arrow functions (`onChange={(k) => …}`) come before `size`, so
plain `grep` (one line at a time, `[^>]*` stopping at `=>`) misses real call sites. The component finds below use
`rg -U --multiline-dotall` (ripgrep, multi-line) and a tag body that tolerates `=>`: `(?:[^>]|=>)*?`. Each pattern is
one component group; run them from the app root.

```bash
# Button with an old size (sm 24px -> xs, default -> md, icon -> iconOnly)
rg -U --multiline-dotall -n '<Button\b(?:[^>]|=>)*?\ssize="(sm|default|icon)"' src --glob '*.tsx'
# Steps that were renamed or re-measured: Select, ToggleChip, TabsGroup, NavTabs (forwards size to TabsGroup), TabButtons, ActionButton
rg -U --multiline-dotall -n '<(Select|ToggleChip|TabsGroup|NavTabs|TabButtons|ActionButton)\b(?:[^>]|=>)*?\ssize=' src --glob '*.tsx'
# 32 / 36px steps: sm and md changed meaning
rg -U --multiline-dotall -n '<(IconButton|IconLink|SearchBox|PagerButtons)\b(?:[^>]|=>)*?\ssize="(sm|md)"' src --glob '*.tsx'
# Dynamic sizes on any renamed control: check every value the expression can return
rg -U --multiline-dotall -n '<(Button|IconButton|IconLink|SearchBox|PagerButtons|Select|ToggleChip|TabsGroup|NavTabs|TabButtons|ActionButton)\b(?:[^>]|=>)*?\ssize=\{' src --glob '*.tsx'
# Gets a size now; check the look
rg -n '<JSONPathPicker' src --glob '*.tsx'
# Removed names
grep -rnE 'ComponentSize|CONTROL_HEIGHT|CONTROL_SQUARE' src
# Catch-all, one line at a time: variant maps, wrappers and props of the app's own components passing an old size.
# It also matches `size="sm"` on components that were never renamed (Badge, Avatar): read each hit.
grep -rnE "size: *'(sm|default|icon)'|size=\{?['\"](sm|default|icon)" src
# App-side phone size hacks and fixed control sizes
grep -rnE 'max-sm:(h|size|px|py|p|text)-' src
grep -rnE '\b(h|size)-(6|7|8|9|10)\b' src --include='*.tsx'
grep -rnE 'text-\[1[1-6]px\]' src                                  # raw text sizes outside the type scale
```

The multi-line patterns stop at the first `>` that is not part of `=>`, so a `>` earlier in the tag (a generic like
`useState<X>()`, a nested element `icon={<X />}`, a comparison `a > b`) hides a later `size`. Run the IDE's structural
search too (WebStorm: Search Structurally, `<Select $attrs$ size="$v$" />`), or WebStorm MCP `search_symbol`, and treat
any component that forwards `size` to one of these (a wrapper of your own) the same way.

Prefer WebStorm MCP `search_symbol` for `Button`, `ComponentSize` and the size props when the IDE has the app open.

## Questions

Ask only what the app has not answered already. Look first, in this order:

1. The app's `CLAUDE.md` (a "UI", "design" or "who owns what" section) and `.claude/skills/*`.
2. The app's owner agent (`.claude/agents/*` in the app repo, e.g. `<app>-ui`, `<app>-maintainer`): read its file
   for the app's patterns and the owner's wishes; if it is the owner of the UI, the questions go through it.
3. The app itself: how much data its main screens show (tables with many columns, dashboards) vs a few big
   actions; existing `max-sm:` overrides and fixed heights tell what the app already forces.

Then ask the user the rest, one question at a time, each with your recommendation and why:

| Question | Default to propose |
|----------|--------------------|
| Desktop density | `compact` for admins / data-heavy apps, `default` otherwise, `comfortable` for consumer apps with few actions |
| Phone density | `comfortable` (today's touch size); `default` for tools used on phones a lot with long lists |
| Scale (desktop / phone) | `1` |
| Font | `default` |
| Local tweaks: any token the app wants different (e.g. page gutter 20px, card padding) | none |
| Screens where one control must be bigger or smaller | none; mark the call sites with `size` |

Record the answers in the app's `CLAUDE.md` (a short "UI tuning" section: the four attributes, overridden tokens,
and why), so the next upgrade does not ask again.

## Steps

1. **Bump** to the major (`latest`, or `dev` only on purpose) and read the CHANGELOG between versions.
   Check: install ok.
2. **Renames** from the table. Typecheck does not catch most of them: `sm`, `md` and `xs` stay valid names on
   Button, Select, IconButton, ToggleChip, TabsGroup, TabButtons and more, with new pixels (Button `sm` 24 → 28,
   IconButton `md` 36 → 32). It only fails on `default` and `icon`. So the Find greps are mandatory: go through every
   hit, not just the typecheck errors. Check: greps clean and typecheck clean.
3. **Attributes** on the root element (`<html>` in Next `app/layout.tsx`, `index.html` in Vite) from the answers;
   overridden tokens in one unlayered `:root { --ds-… }` block after the theme import (phone values inside
   `@media (width < 40rem)`). Layout tokens go in the same block when the app wants other values (`--ds-page-gutter`,
   `--ds-page-gutter-phone`, `--ds-sidebar-w`, `--ds-page-max-w`); they are never multiplied by scale or font.
   Check: the app renders; devtools show the attributes.
4. **App's own controls** (found by the greps): local buttons, inputs, chips with fixed `h-*` / `px-*` / `text-*`
   move onto the lib component, or onto the step utilities (`ctl-md` + the lib base classes, see the lib skill)
   when they must stay local. Delete the app's `max-sm:` size hacks: the phone preset does that now. A missing
   prop or token goes to `open-design-ui-maintainer` as a request with the file and line, never a fork.
5. **App's own spacing** in forms and cards that should follow density: `gap-4` between fields → `gap-form`,
   label to input → `gap-field`, blocks of a section → `gap-stack`, card padding (`p-6 max-sm:p-4`) → `p-card`,
   dialog padding → `p-dialog` / `px-dialog`, list row padding → `px-row py-row` (no `p-row`). Leave page layout alone (gutters are layout tokens).
6. **Look** at the main screens at desktop and phone (390) width, light and dark: a table, a form, a dialog, the
   navigation. Fix what reads wrong with `size` at the call site or a token, not with class overrides.

## Done when

- the Find greps show no old size left (typecheck alone does not prove it); typecheck, build and lint pass; no `ComponentSize` / `size="icon"` / `size="default"` left;
- no `max-sm:` size classes in the app (layout switches may stay);
- the app's `CLAUDE.md` has the "UI tuning" section;
- screens checked at both widths, and the report lists what stayed local and the requests sent to the maintainer.

## Tuned in this release

- Compact: `sm` keeps 22px (it must stay above `xs` at 20), `lg` has 18px side padding. Comfortable `sm`: 8px padding,
  20px line. Desktop default and phone comfortable are the old sizes.

## Known limits

- Table cells and dialog headers keep a fixed `py-4` (16px): `py-row` (10px at the defaults) would shrink them. They
  do not follow density or scale. If an app needs that, override with a class at the call site; a pair of tokens
  with a 1rem default is the lib's way to add it later.
- Per-subtree density (`data-density` on a wrapper) works for the step table only; composite spacing, `--ds-k`
  and the type scale are resolved on `:root`. It is a showcase trick (Storybook `Foundations/Density`), not an
  app feature.
