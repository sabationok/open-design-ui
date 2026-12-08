import type { Presentation, PresentationChoice, PresentationKey, UIConfig } from '../src/config';
import { PRESENTATION_VALUES } from '../src/config/UIConfigProvider';

export { PRESENTATION_VALUES };

// "UI tuning" panel: per-token overrides on top of the toolbar presets, applied to the whole gallery.
// The manager panel and the preview iframe share one origin, so the overrides live in localStorage and
// survive story switches and reloads; a channel event tells an open preview to re-apply them.
// The CSS it writes is the same block a project puts after the theme import (see the README "Tuning a project").

export const TUNING_STORAGE_KEY = 'open-design-ui:tuning';
export const TUNING_CHANGED = 'open-design-ui-tuning/changed';
export const TUNING_VALUES = 'open-design-ui-tuning/values';
export const TUNING_REQUEST_VALUES = 'open-design-ui-tuning/request-values';
export const TUNING_STYLE_ID = 'open-design-ui-tuning';

export type TuningWidth = 'desktop' | 'phone';
/** Token name → CSS value, per width. Empty or missing = the preset's value. */
export type Tuning = Record<TuningWidth, Record<string, string>> & {
  presentation: NonNullable<UIConfig['presentation']>;
};

export const presentationKeys = Object.keys(PRESENTATION_VALUES) as PresentationKey[];

export function presentationAt(choice: PresentationChoice | undefined, width: TuningWidth): Presentation | undefined {
  return typeof choice === 'string' ? choice : choice?.[width];
}

export const STEPS = ['xs', 'sm', 'md', 'lg'] as const;
export const STEP_PROPS = [
  { key: 'min', label: 'min height' },
  { key: 'px', label: 'padding x' },
  { key: 'py', label: 'padding y' },
  { key: 'gap', label: 'gap' },
  { key: 'text', label: 'text' },
  { key: 'lh', label: 'line height' },
  { key: 'icon', label: 'icon' },
] as const;

export const stepToken = (step: string, prop: string) => `--ds-ctl-${step}-${prop}`;

export const SPACING_TOKENS = [
  { token: '--ds-field-gap', label: 'label ↔ field' },
  { token: '--ds-form-gap', label: 'between fields' },
  { token: '--ds-stack', label: 'between blocks' },
  { token: '--ds-card-p', label: 'card padding' },
  { token: '--ds-dialog-p', label: 'dialog padding' },
  { token: '--ds-row-py', label: 'row padding y' },
  { token: '--ds-row-px', label: 'row padding x' },
] as const;

/** Tokens that exist once with a `-phone` twin instead of a value inside the phone block. */
export const AXIS_TOKENS: Record<TuningWidth, readonly { token: string; label: string }[]> = {
  desktop: [
    { token: '--ds-scale', label: 'scale' },
    { token: '--ds-font-scale', label: 'font scale' },
    { token: '--ds-page-gutter', label: 'page gutter' },
    { token: '--ds-sidebar-w', label: 'sidebar width' },
    { token: '--ds-page-max-w', label: 'page max width' },
  ],
  phone: [
    { token: '--ds-scale-phone', label: 'scale' },
    { token: '--ds-font-scale-phone', label: 'font scale' },
    { token: '--ds-page-gutter-phone', label: 'page gutter' },
  ],
};

export function allTokens(width: TuningWidth): string[] {
  return [
    ...STEPS.flatMap((s) => STEP_PROPS.map((p) => stepToken(s, p.key))),
    ...SPACING_TOKENS.map((t) => t.token),
    ...AXIS_TOKENS[width].map((t) => t.token),
  ];
}

export const emptyTuning = (): Tuning => ({ desktop: {}, phone: {}, presentation: {} });

export function readTuning(): Tuning {
  try {
    const raw = localStorage.getItem(TUNING_STORAGE_KEY);
    const parsed = raw ? (JSON.parse(raw) as Partial<Tuning>) : {};
    return { desktop: { ...parsed.desktop }, phone: { ...parsed.phone }, presentation: { ...parsed.presentation } };
  } catch {
    return emptyTuning();
  }
}

export function writeTuning(tuning: Tuning): void {
  localStorage.setItem(TUNING_STORAGE_KEY, JSON.stringify(tuning));
}

const TOKEN_NAME = /^--ds-[a-z0-9-]+$/;
// A value goes into a <style> tag: keep it to plain CSS value characters.
const SAFE_VALUE = /^[\w\s.%+\-*/(),#]+$/;

function block(selector: string, values: Record<string, string>): string {
  const lines = Object.entries(values)
    .filter(([k, v]) => TOKEN_NAME.test(k) && v.trim() && SAFE_VALUE.test(v.trim()))
    .map(([k, v]) => `  ${k}: ${v.trim()};`);
  return lines.length ? `${selector} {\n${lines.join('\n')}\n}` : '';
}

/** The CSS a project would put after the theme import: unlayered, so it beats every preset. */
export function tuningCss(tuning: Tuning): string {
  const desktop = block(':root', tuning.desktop);
  const phone = block(':root', tuning.phone);
  return [desktop, phone && `@media (width < 40rem) {\n${phone.replace(/^/gm, '  ')}\n}`].filter(Boolean).join('\n\n');
}
