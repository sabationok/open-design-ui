# Density, scale, font and size — migration plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** every size in `@open_design/ui` comes from project tokens (density step table, composite spacing,
layout) times two multipliers (scale, font), and the `size` prop only picks a step.

**Architecture:** tokens and presets live in `src/styles/theme.css`; `ctl-xs|sm|md|lg` utilities copy one step of
the table into `--ctl-*` variables; each control has one base class list reading those variables. Composite
pieces use spacing utilities (`gap-form`, `p-card`, …); layout pieces use layout tokens. Phone values come from
the phone preset, not from `max-sm:` classes.

**Tech Stack:** Tailwind v4 (`@theme`, `@utility`, `@layer base`), cva, tailwind-merge v3, Storybook 9 (react-vite), tsup.

**Spec:** `docs/superpowers/specs/2026-12-05-density-scale-size-design.md`; mockup `docs/mockups/density-tokens.{html,png}`.

## Global Constraints

- No `data-*` attributes set → every control renders at today's size within 1px (desktop and phone). This is
  the acceptance test of every task.
- Phone = `width < 40rem`. Phone density presets: `default`, `comfortable` only. Desktop: `compact`, `default`, `comfortable`.
- Text inside `input`, `select`, `textarea`, `CodeInput` cells is ≥ 16px on phone under any settings.
- Layout tokens (`--ds-page-gutter*`, `--ds-sidebar-w`, `--ds-page-max-w`) are never multiplied by scale or font.
- Presets and phone blocks are in `@layer base`; a project's unlayered `:root { --ds-… }` wins.
- Borders stay 1px. Radius = `--radius × --ds-scale`.
- Every `src/` change has a changeset; the release is major (one size vocabulary). Merge into `dev` only; no push, no publish without the owner.
- Commits end with `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`.
- Renames and usage lookups through WebStorm MCP when the IDE has the project open.

## Review Focus

1. A caller's `className="h-9"` / `px-6` / `text-xs` on a control must still win over the step (tailwind-merge
   group `ctl` must not swallow single properties). Pinned in Task 1 step 6.
2. A control inside a `max-sm` container but on a desktop screen: phone values follow the screen width, not the
   container. Pinned in Task 6 by the 390px viewport check only (no container queries).
3. `data-font="large"` on phone: input text stays ≥ 16px and does not double-scale (`max(16px, …)`). Pinned in Task 2 step 4.
4. Dark mode and the `Dark` stories: tokens are theme-neutral; checked in Task 6.
5. Icon-only buttons stay square at every scale (`aspect-square` + `px-0`, not fixed `size-*`). Pinned in Task 2 step 4.

---

### Decision gate (before Task 2): one size vocabulary or two

Today: `Button` `default|sm|lg|icon` = 32 / 24 / 40 / square; `ComponentSize` `xs|sm|md` = 24 / 32 / 36 (11 files).
Decided by the owner (2026-12-05): **A**.

- **A — one vocabulary (recommended, major).** Every control takes `size?: ControlSize`
  (`'xs'|'sm'|'md'|'lg'`, an open list — owner: a fourth step and room for more), default `md`.
  Button `sm`→`xs` (24px kept), `default`→`md`, `lg`→`lg`, `icon`→ new boolean `iconOnly` (square).
  `ComponentSize` `xs`→`xs`, `sm`→`md`, `md`→`md` (36px goes; it renders 32 at defaults). `ComponentSize`
  becomes `ControlSize`. Changeset major with a table of renames.
- **B — keep both names (minor).** Button: `sm`→ctl-sm, `default`→ctl-md, `lg`→ctl-lg, `icon`→ctl-md square.
  `ComponentSize`: `xs`→ctl-sm, `sm`→ctl-md, `md`→ctl-md plus `min-h-[calc(36px*var(--ds-scale))]`.

Task 2 below is written for A. Every changeset of this plan is major.

---

### Task 1: Tokens, utilities, merge rules, Storybook toolbar

**Files:**
- Modify: `src/styles/theme.css`
- Modify: `src/lib/utils.ts`
- Modify: `.storybook/preview.ts` (globals + decorator)
- Create: `src/storybook/foundations/Density.stories.tsx`

**Interfaces — Produces:**
- CSS inputs: `--ds-scale`, `--ds-scale-phone`, `--ds-font-scale`, `--ds-font-scale-phone`.
- Step table per density: `--ds-ctl-{xs|sm|md|lg}-{px|py|gap|text|lh|icon|min}`.
- Composite: `--ds-field-gap`, `--ds-form-gap`, `--ds-stack`, `--ds-card-p`, `--ds-dialog-p`, `--ds-row-py`, `--ds-row-px`.
- Layout: `--ds-page-gutter`, `--ds-page-gutter-phone`, `--ds-sidebar-w`, `--ds-page-max-w`.
- Utilities `ctl-xs|ctl-sm|ctl-md|ctl-lg` setting only `--ctl-px --ctl-py --ctl-gap --ctl-text --ctl-lh --ctl-icon --ctl-min` (already × scale, text and lh also × font).
- Spacing names `field form stack card dialog row` (`gap-form`, `p-card`, `py-row`, `px-row`, …).
- Attributes on `<html>`: `data-density`, `data-density-phone`, `data-scale` (`0.875|1|1.125|1.25`), `data-font` (`small|default|large`).

- [ ] **Step 1:** Add the `default` desktop preset under `:root` and the `comfortable` phone preset in
  `@media (width < 40rem)`, both in `@layer base`, with values that reproduce today:
  `md` = py 6 / px 12 / text 14 / lh 20 / min 32; `xs` = py 2 / px 8 / text 12 / lh 20 / min 24 / icon 14;
  `sm` (new, no old equivalent) = py 4 / px 10 / text 13 / lh 20 / min 28 / icon 14;
  `lg` = py 10 / px 16 / text 14 / lh 20 / min 40; phone `md` = min 40, px 16, text 15. Composite defaults equal
  today's classes: field 6px (`gap-1.5`), form 16px, stack 12px, card 24px (phone 16), dialog 20px, row py 10 / px 16.
- [ ] **Step 2:** Add `[data-density=compact]`, `[data-density=comfortable]`, `[data-density-phone=default]`
  blocks with the mockup's numbers (`docs/mockups/density-tokens.html`, `.d-compact` / `.d-comfortable`), and
  `[data-scale=…]` / `[data-font=…]` setting the two numbers (font: 0.93 / 1 / 1.143).
- [ ] **Step 3:** Multiply the type scale: `--text-xs … --text-2xl`, `--text-caption` = base × `--ds-font-scale`
  (phone: × `--ds-font-scale-phone`, keeping today's 15px body). Remove the old phone `--text-sm` override.
  `--radius` derived × `--ds-scale`.
- [ ] **Step 4:** Add `@utility ctl-xs|sm|md|lg` (one per entry of `CONTROL_STEPS`; a comment above them says a new step = this list + a token block per density + `CONTROL_STEPS` + the merge group) and register `--spacing-field … --spacing-row` in `@theme inline`
  pointing at the derived (× scale) composite values.
- [ ] **Step 5:** In `src/lib/utils.ts` extend tailwind-merge: `classGroups: { ctl: CONTROL_STEPS.map((s) => `ctl-${s}`) }`,
  `theme: { text: ['caption'], spacing: ['field','form','stack','card','dialog','row'] }`.
- [ ] **Step 6:** Pin merge behaviour in a story-free check — add to `Density.stories.tsx` a `play`-less
  render that shows `cn('ctl-md','ctl-lg')` → `ctl-lg`, `cn('gap-form','gap-4')` → `gap-4`,
  `cn('ctl-md px-(--ctl-px)','px-6')` → keeps `ctl-md`, ends with `px-6`, `cn('text-caption','text-muted-foreground')` keeps both.
  The story prints each pair and `✓/✗`; all must be `✓`.
- [ ] **Step 7:** Storybook: four toolbar globals (Density, Density phone, Scale, Font) and a decorator that
  writes them as attributes on `document.documentElement`; default values write nothing.
- [ ] **Step 8:** Verify: `pnpm typecheck && pnpm build`; open Storybook, any existing story at defaults looks
  unchanged; switch Scale to 1.25 → `--ctl-min` of `ctl-md` reads 40px in devtools.
- [ ] **Step 9:** Commit `feat(theme): density, scale and font tokens` with a changeset (major, see Task 2).

### Task 2: Controls on the step table

**Files:**
- Modify: `src/components/ui/{button,input,select,textarea,tabs}.tsx`, `src/lib/componentSize.ts`
- Modify: `src/atoms/{IconButton,ToggleChip,IconLink,TabsGroup}.tsx`
- Modify: `src/molecules/{SearchInput,CodeInput,PagerButtons,TreePicker,Menu,OptionsMenu}.tsx`, `src/molecules/SearchBox/*`
- Modify: every caller of `size="icon"` / `ComponentSize` (find with WebStorm `search_symbol`)

**Interfaces:**
- Consumes: `ctl-*` utilities and `--ctl-*` variables from Task 1.
- Produces: `export const CONTROL_STEPS = ['xs', 'sm', 'md', 'lg'] as const`, `type ControlSize = (typeof CONTROL_STEPS)[number]`
  and `CONTROL_STEP: Record<ControlSize, `ctl-${ControlSize}`>`
  in `src/lib/componentSize.ts` (replaces `ComponentSize`, `CONTROL_HEIGHT`, `CONTROL_SQUARE`); `Button` prop `iconOnly?: boolean`.

- [ ] **Step 1:** Shared base list for controls: `min-h-(--ctl-min) px-(--ctl-px) py-(--ctl-py) gap-(--ctl-gap)
  text-(length:--ctl-text) leading-(--ctl-lh) [&_svg]:size-(--ctl-icon)`; icon-only adds `aspect-square px-0 justify-center`.
  Export it from `componentSize.ts` as `CONTROL_BASE` / `CONTROL_ICON_ONLY`.
- [ ] **Step 2:** `button.tsx`: size variant `xs|sm|md|lg` → `CONTROL_STEP`, default `md`; `iconOnly` variant; drop
  `h-*`, `max-sm:*` and the `sm` touch-target `before:` hack (phone preset handles target size).
- [ ] **Step 3:** `input`, `select` trigger, `textarea`, tabs trigger, menu items, `IconButton`, `ToggleChip`,
  `IconLink`, `TabsGroup`, `SearchInput`, SearchBox, `PagerButtons`, `TreePicker`: same move, remove every `max-sm:` size class.
- [ ] **Step 4:** Inputs on phone: text = `max(16px, var(--ctl-text))` inside the phone media block for
  `input, select, textarea` and `CodeInput` cells. `CodeInput` cell width = `calc(var(--ctl-min) * 1.1)`, square cells via `aspect`.
  Add to `Density.stories.tsx` a "Controls" matrix (each control × xs/sm/md/lg) incl. an icon-only button row.
- [ ] **Step 5:** Rename callers (Button `size="sm"` → `"xs"`, `size="icon"` → `iconOnly`, `size="default"` → drop; `ComponentSize` `sm` → `md`) with WebStorm rename / usages;
  `ComponentSize` → `ControlSize` by `rename_refactoring`. `grep -rn "max-sm:" src/components src/atoms` → no size classes left.
- [ ] **Step 6:** Verify at defaults in Storybook (desktop 1280 and phone 390): in devtools Button md 32px, sm 28px, xs 24px,
  lg 40px, icon-only 32×32; phone md 40px, input text 16px. Then `data-font=large` on phone: input text still 16px+, not more than the step × 1.143.
- [ ] **Step 7:** `pnpm typecheck && pnpm build`; changeset (major, with the rename table); commit
  `feat(controls)!: sizes from the density step table`.

### Task 3: Composite spacing

**Files:**
- Modify: `src/molecules/{FormField,Modal,Sheet,SectionCard,ListRow,SettingsGroup,PageHeader,EmptyState,ActionSheet,StatCard,DetailSidePanel}.tsx`
- Modify: `src/components/ui/{dialog,table}.tsx`, `src/patterns/forms/FormCard.tsx`, `src/patterns/settings/*`, `src/patterns/auth/AuthLayout.tsx`, `src/patterns/states/ErrorScreen.tsx`

**Interfaces — Consumes:** spacing names `field form stack card dialog row` from Task 1.

- [ ] **Step 1:** Replace: label↔input `gap-1.5` → `gap-field`; between fields `gap-4` → `gap-form`; section blocks
  `gap-3` → `gap-stack`; card body `p-6 max-sm:p-4` → `p-card`; dialog/sheet header and body `px-5 py-4` / `p-5` → `p-dialog` (header `px-dialog py-row`);
  `ListRow` `px-4 py-2.5` → `px-row py-row`, `min-h-14` → `min-h-[calc(var(--ctl-min)+…)]` only if needed to keep 56px; table cells `py-row`.
- [ ] **Step 2:** `FormCard`: `[&_input]:max-w-[300px] max-sm:[&_input]:max-w-none` stays (width is layout, not density).
- [ ] **Step 3:** Remove the remaining `max-sm:` padding classes in these files.
- [ ] **Step 4:** Verify: `Patterns/Settings`, `Patterns/Auth`, `Patterns/Forms` stories at defaults match before (screenshot side by side,
  desktop and phone); at `data-density=compact` paddings shrink, at `comfortable` grow.
- [ ] **Step 5:** typecheck, build; commit `feat(spacing): composite spacing from density tokens`.

### Task 4: Layout tokens

**Files:** `src/molecules/{AppShell,PageHeader}.tsx` (`Page`), `src/molecules/DetailLayout.tsx`

- [ ] **Step 1:** Page gutter `px-…` → `px-(--ds-page-gutter)` with phone `--ds-page-gutter-phone` (today's values);
  sidebar width → `w-(--ds-sidebar-w)`; page max width `width="lg"` map reads `--ds-page-max-w` only for the default width.
- [ ] **Step 2:** Verify with `data-scale=1.25`: gutters and sidebar unchanged, controls bigger.
- [ ] **Step 3:** typecheck, build; commit `feat(layout): page gutter and sidebar tokens`.

### Task 5: Cleanup

- [ ] **Step 1:** `grep -rn "max-sm:" src` → only layout switches (stacking, hiding, sheets), no sizes. List what stays in the commit body.
- [ ] **Step 2:** Delete `CONTROL_HEIGHT` / `CONTROL_SQUARE` and any leftover `ComponentSize` mention in docs and `src/index.ts`.
- [ ] **Step 3:** Update the preview.ts viewport comment ("40px controls") to point at the phone preset.
- [ ] **Step 4:** Commit `refactor: drop hardcoded control sizes`.

### Task 6: Foundations page and full check

**Files:** `src/storybook/foundations/Density.stories.tsx`

- [ ] **Step 1:** Stories: step × density, step × scale, step × font (real components, like the mockup's matrices);
  the admin example (table + form + modal with `size="lg"`) at compact and comfortable; phone default and comfortable.
- [ ] **Step 2:** Walk every existing story at: defaults, compact desktop, phone default, phone comfortable, dark.
  Note anything that broke; fix in the owning task's files.
- [ ] **Step 3:** `pnpm typecheck && pnpm build && pnpm build-storybook` all pass.
- [ ] **Step 4:** Commit `docs(storybook): Foundations/Density`.

### Task 7: Docs, skill, integrator

- [ ] **Step 1:** README / docs: "Tuning a project" section — the attributes, the token list, one example of `:root` overrides, the size prop rule.
- [ ] **Step 2:** `~/.claude/skills/open-design-ui`: the four axes + layout, which token for what, "never `max-sm:` for sizes", `iconOnly`.
  Commit in `~/.claude` with explicit paths, `feat(open-design-ui): density, scale, font axes`; replace its CHANGELOG.
- [ ] **Step 3:** Bring `docs/migrations/density-scale-size.md` (shipped in the package) in line with what was built:
  final token names, the real rename table, greps that find every renamed prop. The integrator (`.claude/agents/
  open-design-ui-integrator.md`, upgrade mode) follows it per app, on request only; its integrate mode asks the
  new app's density and scale the same way.
- [ ] **Step 4:** Final changeset text lists attributes, tokens and the rename table, and links the migration guide; merge the branch into local `dev` with `--no-ff`. No push.
