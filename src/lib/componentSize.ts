/**
 * Steps of the density table (`--ds-ctl-<step>-*` in theme.css), smallest first. An open list: a new step is this
 * list + its token block per density + its `ctl-<step>` utility in theme.css; the merge group in `cn` follows this
 * list. At defaults: xs 24px, sm 28, md 32 (the default), lg 40; on phones (comfortable) xs 24, sm 32, md and lg 40.
 */
export const CONTROL_STEPS = ['xs', 'sm', 'md', 'lg'] as const;

/**
 * Which step of the project's density table a control uses. Every control takes `size?: ControlSize` (default `md`),
 * or `Extract<ControlSize, …>` when only some steps make sense. Side by side, controls of one step line up.
 */
export type ControlSize = (typeof CONTROL_STEPS)[number];

/** The utility that copies a step into the `--ctl-*` variables the control base classes read. */
export const CONTROL_STEP: Record<ControlSize, `ctl-${ControlSize}`> = {
  xs: 'ctl-xs',
  sm: 'ctl-sm',
  md: 'ctl-md',
  lg: 'ctl-lg',
};

/**
 * Base classes of a control box (button, input, select, chip, tab, menu row), with one `CONTROL_STEP` class: min
 * height, paddings, inner gap, text, line height and icon size from the step. The vertical padding is the step's
 * minus a 1px border; a borderless control adds `py-(--ctl-py)` after it, so bordered and borderless controls of one
 * step are the same height. A caller's single `px-6` overrides one property; a `ctl-lg`
 * in `className` swaps the whole step.
 */
export const CONTROL_BASE =
  'min-h-(--ctl-min) px-(--ctl-px) py-[calc(var(--ctl-py)-1px)] gap-(--ctl-gap) text-(length:--ctl-text) leading-(--ctl-lh) [&_svg]:size-(--ctl-icon)';

/** Added after `CONTROL_BASE` for an icon-only control: a square of the step's min size at every scale. */
export const CONTROL_ICON_ONLY = 'aspect-square min-w-(--ctl-min) px-0 justify-center';

/**
 * Text of a field you type into (input, textarea, select): the step's text, never below 16px on phones (iOS zooms the
 * page on focus below that; `--ds-input-text-min` is 16px in the phone block of theme.css), and the step's line
 * height, never below 1.5× that floor (24px on phones, as the old `text-base`). It repeats the line height because
 * tailwind-merge treats a font-size class as conflicting with an earlier `leading-*`, so `cn(CONTROL_BASE, …)` would
 * otherwise drop `leading-(--ctl-lh)`. Goes after `CONTROL_BASE`. To make one field's text smaller, override `--ctl-text` (`[--ctl-text:var(--text-xs)]`), not the
 * font size, so the phone floor still holds.
 */
export const CONTROL_FIELD_TEXT =
  'text-[length:max(var(--ds-input-text-min),var(--ctl-text))] leading-[max(var(--ctl-lh),calc(var(--ds-input-text-min)*1.5))]';

/**
 * Height of a one-line field (input, select): the step's line + paddings, never below its min. A guard that pins the
 * box to the step even if a caller's class changes the line height or the browser sizes a native field's content box
 * from its own metrics, so an input never renders taller than a button of the same step. Scales with density, scale
 * and font like the rest of the step. Goes after `CONTROL_BASE`; not for textarea.
 */
export const CONTROL_FIELD_HEIGHT = 'h-[max(var(--ctl-min),calc(var(--ctl-lh)+var(--ctl-py)*2))]';
