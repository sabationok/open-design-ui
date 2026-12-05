/**
 * Size scale for new controls: xs (inline, in rows and chips, 24px), sm (default toolbar control, 32px),
 * md (form-sized control, 36px). On phones (below the `sm` breakpoint, 640px) sm and md are 40px, the touch
 * size; xs stays 24 (it lives in dense rows). A component takes `size?: ComponentSize`, or `Extract<ComponentSize, …>`
 * when it supports fewer sizes. Side by side, controls of one size line up.
 */
export type ComponentSize = 'xs' | 'sm' | 'md';

/** One height per size for every control, inputs and buttons alike. */
export const CONTROL_HEIGHT: Record<ComponentSize, string> = { xs: 'h-6', sm: 'h-8 max-sm:h-10', md: 'h-9 max-sm:h-10' };
/** A square (icon) control of the same height. */
export const CONTROL_SQUARE: Record<ComponentSize, string> = { xs: 'size-6', sm: 'size-8 max-sm:size-10', md: 'size-9 max-sm:size-10' };

/**
 * Steps of the density table (`--ds-ctl-<step>-*` in theme.css), smallest first. An open list: a new step is this
 * list + its token block per density + its `ctl-<step>` utility in theme.css; the merge group in `cn` follows this
 * list. At defaults: xs 24px, sm 28, md 32 (the default), lg 40.
 */
export const CONTROL_STEPS = ['xs', 'sm', 'md', 'lg'] as const;

/** Which step of the project's density table a control uses. */
export type ControlSize = (typeof CONTROL_STEPS)[number];
