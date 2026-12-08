import type { Presentation } from '../src/config';
import React, { useEffect, useState } from 'react';
import { AddonPanel } from 'storybook/internal/components';
import { addons, types, useChannel, useGlobals } from 'storybook/manager-api';
import {
  AXIS_TOKENS,
  PRESENTATION_VALUES,
  presentationAt,
  presentationKeys,
  SPACING_TOKENS,
  STEPS,
  STEP_PROPS,
  TUNING_CHANGED,
  TUNING_REQUEST_VALUES,
  TUNING_VALUES,
  emptyTuning,
  readTuning,
  stepToken,
  tuningCss,
  writeTuning,
  type Tuning,
  type TuningWidth,
} from './tuning';

const ADDON_ID = 'open-design-ui-tuning';

// Toolbar globals → the attributes a project writes on <html> (default values write nothing).
const ATTRS = [
  ['density', 'data-density', 'default'],
  ['densityPhone', 'data-density-phone', 'comfortable'],
  ['scale', 'data-scale', '1'],
  ['font', 'data-font', 'default'],
] as const;

const cell: React.CSSProperties = { padding: '2px 4px', verticalAlign: 'top' };
const head: React.CSSProperties = { ...cell, textAlign: 'left', fontWeight: 600, opacity: 0.7 };
const btn: React.CSSProperties = {
  padding: '4px 10px',
  borderRadius: 4,
  border: '1px solid rgba(128,128,128,.4)',
  background: 'transparent',
  color: 'inherit',
  cursor: 'pointer',
  font: 'inherit',
};

function TokenInput({
  token,
  value,
  preset,
  onChange,
}: {
  token: string;
  value: string | undefined;
  preset: string | undefined;
  onChange: (token: string, value: string) => void;
}) {
  const changed = Boolean(value?.trim());
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
      <input
        aria-label={token}
        title={token}
        value={value ?? ''}
        placeholder={preset || '—'}
        onChange={(e) => onChange(token, e.target.value)}
        style={{
          width: 84,
          padding: '3px 5px',
          borderRadius: 4,
          font: 'inherit',
          fontSize: 12,
          color: 'inherit',
          background: changed ? 'rgba(0,112,243,.12)' : 'transparent',
          border: `1px solid ${changed ? '#0070f3' : 'rgba(128,128,128,.35)'}`,
        }}
      />
      {changed && preset ? <span style={{ fontSize: 10, color: '#0070f3' }}>{preset} — preset</span> : null}
    </div>
  );
}

function TuningPanel() {
  const [tuning, setTuning] = useState<Tuning>(() => readTuning());
  const [width, setWidth] = useState<TuningWidth>('desktop');
  const [presets, setPresets] = useState<Record<TuningWidth, Record<string, string>>>({ desktop: {}, phone: {} });
  const [previewWidth, setPreviewWidth] = useState<TuningWidth | null>(null);
  const [copied, setCopied] = useState(false);
  const [globals] = useGlobals();

  const emit = useChannel({
    [TUNING_VALUES]: (payload: { width: TuningWidth; values: Record<string, string> }) => {
      setPreviewWidth(payload.width);
      setPresets((p) => ({ ...p, [payload.width]: payload.values }));
    },
  });

  useEffect(() => {
    emit(TUNING_REQUEST_VALUES);
  }, [emit]);

  const update = (next: Tuning) => {
    setTuning(next);
    writeTuning(next);
    emit(TUNING_CHANGED);
  };

  const onChange = (token: string, value: string) => {
    const forWidth = { ...tuning[width] };
    if (value.trim()) forWidth[token] = value;
    else delete forWidth[token];
    update({ ...tuning, [width]: forWidth });
  };

  // A preset value is shown only for the width the preview has now; overrides show what is typed.
  const preset = (token: string) => (previewWidth === width ? presets[width][token] : undefined);
  const values = tuning[width];

  const attrs = ATTRS.filter(([g, , fallback]) => globals[g] && globals[g] !== fallback)
    .map(([g, attr]) => `${attr}="${globals[g]}"`)
    .join(' ');
  const css = tuningCss(tuning);
  const exported = [`<html${attrs ? ` ${attrs}` : ''}>`, css && `/* after the theme import */\n${css}`]
    .filter(Boolean)
    .join('\n\n');

  const copy = async () => {
    await navigator.clipboard.writeText(exported);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  const count = (w: TuningWidth) => Object.keys(tuning[w]).length;

  return (
    <div style={{ padding: 12, fontSize: 12, display: 'flex', gap: 24, flexWrap: 'wrap', alignItems: 'flex-start' }}>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        <div style={{ display: 'flex', gap: 6, alignItems: 'center', flexWrap: 'wrap' }}>
          {(['desktop', 'phone'] as const).map((w) => (
            <button
              key={w}
              type="button"
              onClick={() => setWidth(w)}
              style={{ ...btn, background: width === w ? 'rgba(128,128,128,.2)' : 'transparent' }}
            >
              {w === 'desktop' ? 'Desktop' : 'Phone (< 640px)'}
              {count(w) ? ` · ${count(w)}` : ''}
            </button>
          ))}
          <button type="button" style={btn} onClick={() => update({
            ...tuning,
            [width]: {},
            presentation: Object.fromEntries(presentationKeys.map((key) => {
              const other = width === 'desktop' ? 'phone' : 'desktop';
              return [key, { [other]: presentationAt(tuning.presentation[key], other) }];
            })),
          })}>
            Reset {width}
          </button>
          <button type="button" style={btn} onClick={() => update(emptyTuning())}>
            Reset all
          </button>
        </div>
        <div style={{ opacity: 0.7, maxWidth: 560 }}>
          Overrides on top of the toolbar presets, for every story. Any CSS length (`44px`, `2.75rem`). Empty = preset.
          {previewWidth !== width
            ? ` Preset values show when the preview is ${width === 'phone' ? 'a phone (viewport Phone 390)' : 'wider than 640px'}.`
            : ''}
        </div>

        <table style={{ borderCollapse: 'collapse' }}>
          <thead>
            <tr>
              <th style={head}>Presentation</th>
              <th style={head}>Desktop</th>
              <th style={head}>Phone</th>
            </tr>
          </thead>
          <tbody>
            {presentationKeys.map((key) => (
              <tr key={key}>
                <th scope="row" style={head}>{key}</th>
                {(['desktop', 'phone'] as const).map((w) => (
                  <td key={w} style={cell}>
                    <select
                      aria-label={`${key} presentation on ${w}`}
                      value={presentationAt(tuning.presentation[key], w) ?? ''}
                      onChange={(event) => {
                        const value = event.currentTarget.value as Presentation | '';
                        const current = tuning.presentation[key];
                        const next = {
                          desktop: presentationAt(current, 'desktop'),
                          phone: presentationAt(current, 'phone'),
                          [w]: value || undefined,
                        };
                        update({ ...tuning, presentation: { ...tuning.presentation, [key]: next } });
                      }}
                    >
                      <option value="">Default</option>
                      {PRESENTATION_VALUES[key].map((value) => <option key={value}>{value}</option>)}
                    </select>
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>

        <table style={{ borderCollapse: 'collapse' }}>
          <thead>
            <tr>
              <th style={head}>Control step</th>
              {STEPS.map((s) => (
                <th key={s} style={head}>
                  {s}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {STEP_PROPS.map((p) => (
              <tr key={p.key}>
                <td style={{ ...cell, whiteSpace: 'nowrap', paddingTop: 6 }}>{p.label}</td>
                {STEPS.map((s) => {
                  const token = stepToken(s, p.key);
                  return (
                    <td key={s} style={cell}>
                      <TokenInput token={token} value={values[token]} preset={preset(token)} onChange={onChange} />
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div style={{ display: 'flex', gap: 24, flexWrap: 'wrap', alignItems: 'flex-start' }}>
        {[
          { title: 'Spacing', rows: SPACING_TOKENS },
          { title: 'Scale, font, layout', rows: AXIS_TOKENS[width] },
        ].map((group) => (
          <table key={group.title} style={{ borderCollapse: 'collapse' }}>
            <thead>
              <tr>
                <th style={head} colSpan={2}>
                  {group.title}
                </th>
              </tr>
            </thead>
            <tbody>
              {group.rows.map((r) => (
                <tr key={r.token}>
                  <td style={{ ...cell, whiteSpace: 'nowrap', paddingTop: 6 }}>{r.label}</td>
                  <td style={cell}>
                    <TokenInput token={r.token} value={values[r.token]} preset={preset(r.token)} onChange={onChange} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        ))}

        <div style={{ display: 'flex', flexDirection: 'column', gap: 6, minWidth: 260 }}>
          <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
            <strong style={{ opacity: 0.7 }}>For the project</strong>
            <button type="button" style={btn} onClick={copy}>
              {copied ? 'Copied' : 'Copy'}
            </button>
          </div>
          <pre
            style={{
              margin: 0,
              padding: 8,
              borderRadius: 4,
              background: 'rgba(128,128,128,.12)',
              fontSize: 11,
              maxHeight: 280,
              overflow: 'auto',
            }}
          >
            {exported}
          </pre>
        </div>
      </div>
    </div>
  );
}

addons.register(ADDON_ID, () => {
  addons.add(`${ADDON_ID}/panel`, {
    type: types.PANEL,
    title: 'UI tuning',
    render: ({ active }) => (
      <AddonPanel active={Boolean(active)}>
        <TuningPanel />
      </AddonPanel>
    ),
  });
});
