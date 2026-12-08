/**
 * Shared motion presets. Every animated piece of the lib takes its classes from here, so speed, curve, distance and
 * the reduced-motion rule are the same everywhere and an app changes them in one place (`--ds-motion-*` tokens).
 *
 * - Enter / exit presets (`fade`, `pop`, `sheetBottom`, `drawerRight`) follow `data-state="open" | "closed"`, the
 *   attribute Radix sets on Dialog, Popover, DropdownMenu, Select and friends. Put the preset on the element that
 *   carries `data-state`.
 * - Enter-only presets (`appear`, `rise`) play once on mount, for pieces that are not Radix-controlled.
 * - Transition presets (`transition`, `rotate`, `collapse`) animate a class change you make yourself.
 * Every preset is `motion-safe` (or has `motion-reduce:transition-none`), so reduced motion shows the end state at once.
 */

const timing = 'duration-(--ds-motion-base) ease-(--ds-motion-ease)';
const states = 'motion-safe:data-[state=open]:animate-in motion-safe:data-[state=closed]:animate-out';
const fadeStates = 'motion-safe:data-[state=open]:fade-in-0 motion-safe:data-[state=closed]:fade-out-0';

export const MOTION = {
  /** Fade in on open, out on close: overlays, scrims. */
  fade: `${timing} ${states} ${fadeStates}`,
  /** Fade plus a small zoom from 95%: centred dialogs, popovers, menus. */
  pop: `${timing} ${states} ${fadeStates} motion-safe:data-[state=open]:zoom-in-95 motion-safe:data-[state=closed]:zoom-out-95`,
  /** Fade plus a short slide (2rem) from the bottom edge: bottom sheets. Short on purpose: a tall sheet must not crawl in. */
  sheetBottom: `${timing} ${states} ${fadeStates} motion-safe:data-[state=open]:slide-in-from-bottom-8 motion-safe:data-[state=closed]:slide-out-to-bottom-8`,
  /** Fade plus a short slide (2rem) from the right edge: side drawers. */
  drawerRight: `${timing} ${states} ${fadeStates} motion-safe:data-[state=open]:slide-in-from-right-8 motion-safe:data-[state=closed]:slide-out-to-right-8`,
  /** `sheetBottom` below the `sm` breakpoint only: a dialog that turns into a bottom sheet on phones. Pair with `pop`. */
  sheetBottomOnPhone:
    'max-sm:motion-safe:data-[state=open]:slide-in-from-bottom-8 max-sm:motion-safe:data-[state=closed]:slide-out-to-bottom-8 max-sm:motion-safe:data-[state=open]:zoom-in-100 max-sm:motion-safe:data-[state=closed]:zoom-out-100',
  /** Fade in once on mount: a veil or a hint that appears. */
  appear: `${timing} motion-safe:animate-in motion-safe:fade-in-0`,
  /** Fade plus a small rise (1rem) once on mount: a panel that pops up inside a view. */
  rise: `${timing} motion-safe:animate-in motion-safe:fade-in-0 motion-safe:slide-in-from-bottom-4`,
  /** Transition of opacity and transform for a state you toggle by class (e.g. `opacity-0 scale-95` → `opacity-100`). */
  transition: `transition-[opacity,transform] ${timing} motion-reduce:transition-none`,
  /** Opacity only, for a scrim you fade by class. */
  transitionOpacity: `transition-opacity ${timing} motion-reduce:transition-none`,
  /** Chevrons and carets that turn when a section opens (`rotate-90` / `rotate-180` set by you). */
  rotate: 'transition-transform duration-(--ds-motion-fast) ease-(--ds-motion-ease) motion-reduce:transition-none',
  /**
   * Height collapse without measuring: put on a `grid` wrapper and toggle `grid-rows-[1fr] opacity-100` /
   * `grid-rows-[0fr] opacity-0`; the only child needs `min-h-0 overflow-hidden`.
   */
  collapse: `grid transition-[grid-template-rows,opacity] ${timing} motion-reduce:transition-none`,
  /** A spinner icon. Keeps spinning under reduced motion: it says "busy", which a still icon would not. */
  spin: 'animate-spin',
} as const;

export type MotionPreset = keyof typeof MOTION;
