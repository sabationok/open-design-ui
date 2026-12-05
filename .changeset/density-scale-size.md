---
'@open_design/ui': major
---

Density, scale and font size as project tokens.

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
