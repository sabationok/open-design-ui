import * as React from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { CONTROL_STEPS, type ControlSize } from '../../lib/componentSize';
import { cn } from '../../lib/utils';

const meta = {
  title: 'Foundations/Density',
  parameters: { layout: 'padded' },
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

/** How `cn` merges the density classes. Every row must read ✓. */
const MERGE_CASES: { inputs: string[]; expected: string; why: string }[] = [
  { inputs: ['ctl-md', 'ctl-lg'], expected: 'ctl-lg', why: 'steps conflict with each other' },
  { inputs: ['gap-form', 'gap-4'], expected: 'gap-4', why: 'spacing names are spacing values' },
  {
    inputs: ['ctl-md px-(--ctl-px)', 'px-6'],
    expected: 'ctl-md px-6',
    why: 'a step never swallows a single property',
  },
  {
    inputs: ['text-caption', 'text-muted-foreground'],
    expected: 'text-caption text-muted-foreground',
    why: 'caption is a size, not a colour',
  },
  { inputs: ['px-row', 'px-4'], expected: 'px-4', why: 'row padding is a spacing value' },
  { inputs: ['p-card', 'ctl-sm'], expected: 'p-card ctl-sm', why: 'a step and a spacing do not touch' },
];

export const MergeRules: Story = {
  render: () => (
    <table className="border-collapse text-sm">
      <thead>
        <tr className="text-left text-caption text-muted-foreground">
          <th className="py-1 pr-6 font-medium">cn(…)</th>
          <th className="py-1 pr-6 font-medium">result</th>
          <th className="py-1 pr-6 font-medium">expected</th>
          <th className="py-1 pr-6 font-medium" />
          <th className="py-1 font-medium">why</th>
        </tr>
      </thead>
      <tbody className="font-mono text-xs">
        {MERGE_CASES.map(({ inputs, expected, why }) => {
          const result = cn(...inputs);
          const ok = result === expected;
          return (
            <tr key={inputs.join('|')} className="border-t border-border" data-ok={ok}>
              <td className="py-1.5 pr-6">{inputs.map((i) => `'${i}'`).join(', ')}</td>
              <td className="py-1.5 pr-6">{result}</td>
              <td className="py-1.5 pr-6">{expected}</td>
              <td className={cn('py-1.5 pr-6 font-sans text-sm', ok ? 'text-vui-success-text' : 'text-vui-danger-text')}>
                {ok ? '✓' : '✗'}
              </td>
              <td className="py-1.5 font-sans text-muted-foreground">{why}</td>
            </tr>
          );
        })}
      </tbody>
    </table>
  ),
};

const STEP_CLASS: Record<ControlSize, string> = { xs: 'ctl-xs', sm: 'ctl-sm', md: 'ctl-md', lg: 'ctl-lg' };
const CTL_VARS = ['--ctl-min', '--ctl-py', '--ctl-px', '--ctl-gap', '--ctl-text', '--ctl-lh', '--ctl-icon'] as const;

/** Re-measures after every render: the toolbar changes attributes on <html>, the story re-renders. */
function useComputed<T>(ref: React.RefObject<HTMLElement | null>, read: (el: HTMLElement) => T): T | undefined {
  const [value, setValue] = React.useState<T>();
  React.useLayoutEffect(() => {
    if (!ref.current) return;
    const next = read(ref.current);
    setValue((prev) => (JSON.stringify(prev) === JSON.stringify(next) ? prev : next));
  });
  return value;
}

const px = (v: string) => (v.endsWith('px') ? `${Math.round(parseFloat(v) * 100) / 100}` : v);

function StepRow({ step }: { step: ControlSize }) {
  const ref = React.useRef<HTMLButtonElement>(null);
  const measured = useComputed(ref, (el) => {
    const cs = getComputedStyle(el);
    return {
      height: el.getBoundingClientRect().height,
      vars: CTL_VARS.map((name) => {
        // Custom properties come back unresolved (calc(…)); a probe element resolves them to px.
        const probe = document.createElement('div');
        probe.style.width = `var(${name})`;
        el.appendChild(probe);
        const w = getComputedStyle(probe).width;
        probe.remove();
        return [name, w] as const;
      }),
      font: cs.fontSize,
    };
  });
  return (
    <tr className="border-t border-border">
      <td className="py-2 pr-6 font-mono text-xs">{step}</td>
      <td className="py-2 pr-6">
        <button
          ref={ref}
          type="button"
          className={cn(
            STEP_CLASS[step],
            'inline-flex min-h-(--ctl-min) items-center gap-(--ctl-gap) rounded-md bg-primary px-(--ctl-px) py-(--ctl-py)',
            'text-(length:--ctl-text) leading-(--ctl-lh) font-medium text-primary-foreground [&_svg]:size-(--ctl-icon)',
          )}
        >
          <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden>
            <path d="M8 3v10M3 8h10" />
          </svg>
          Save
        </button>
      </td>
      <td className="py-2 pr-6 font-mono text-xs tabular-nums">{measured ? Math.round(measured.height * 100) / 100 : ''}</td>
      {CTL_VARS.map((name) => (
        <td key={name} className="py-2 pr-4 font-mono text-xs tabular-nums">
          {measured ? px(measured.vars.find(([n]) => n === name)?.[1] ?? '') : ''}
        </td>
      ))}
    </tr>
  );
}

const SPACING = [
  { name: 'gap-field', cls: 'flex flex-col gap-field', prop: 'rowGap' },
  { name: 'gap-form', cls: 'flex flex-col gap-form', prop: 'rowGap' },
  { name: 'gap-stack', cls: 'flex flex-col gap-stack', prop: 'rowGap' },
  { name: 'p-card', cls: 'p-card', prop: 'paddingTop' },
  { name: 'p-dialog', cls: 'p-dialog', prop: 'paddingTop' },
  { name: 'py-row', cls: 'py-row', prop: 'paddingTop' },
  { name: 'px-row', cls: 'px-row', prop: 'paddingLeft' },
] as const;

function SpacingTable() {
  const ref = React.useRef<HTMLDivElement>(null);
  const measured = useComputed(ref, (el) =>
    SPACING.map(({ name, prop }) => {
      const node = el.querySelector<HTMLElement>(`[data-name="${name}"]`);
      return node ? px(getComputedStyle(node)[prop]) : '';
    }),
  );
  const root = useComputed(ref, () => {
    const cs = getComputedStyle(document.documentElement);
    return ['--ds-page-gutter', '--ds-page-gutter-phone', '--ds-sidebar-w', '--ds-page-max-w', '--radius'].map(
      (name) => [name, cs.getPropertyValue(name).trim()] as const,
    );
  });
  return (
    <div ref={ref} className="flex gap-10">
      <table className="border-collapse text-sm">
        <thead>
          <tr className="text-left text-caption text-muted-foreground">
            <th className="py-1 pr-6 font-medium">utility</th>
            <th className="py-1 font-medium">px</th>
          </tr>
        </thead>
        <tbody>
          {SPACING.map(({ name, cls }, i) => (
            <tr key={name} className="border-t border-border">
              <td className="py-1.5 pr-6 font-mono text-xs">{name}</td>
              <td className="py-1.5 font-mono text-xs tabular-nums">
                {measured?.[i]}
                <div data-name={name} className={cn(cls, 'hidden')} />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <table className="border-collapse text-sm">
        <thead>
          <tr className="text-left text-caption text-muted-foreground">
            <th className="py-1 pr-6 font-medium">layout and radius</th>
            <th className="py-1 font-medium">value</th>
          </tr>
        </thead>
        <tbody>
          {root?.map(([name, value]) => (
            <tr key={name} className="border-t border-border">
              <td className="py-1.5 pr-6 font-mono text-xs">{name}</td>
              <td className="py-1.5 font-mono text-xs">{value}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/**
 * The step table as it resolves now: switch Density, Density phone, Scale and Font in the toolbar (and the
 * viewport to a phone) and the numbers follow. Defaults: xs 24 · sm 28 · md 32 · lg 40 on desktop.
 */
export const Tokens: Story = {
  render: () => (
    <div className="flex flex-col gap-8">
      <table className="border-collapse text-sm">
        <thead>
          <tr className="text-left text-caption text-muted-foreground">
            <th className="py-1 pr-6 font-medium">step</th>
            <th className="py-1 pr-6 font-medium">control</th>
            <th className="py-1 pr-6 font-medium">height</th>
            {CTL_VARS.map((name) => (
              <th key={name} className="py-1 pr-4 font-medium font-mono">
                {name}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {CONTROL_STEPS.map((step) => (
            <StepRow key={step} step={step} />
          ))}
        </tbody>
      </table>
      <SpacingTable />
      <p className="text-sm">
        Body text <span className="text-caption text-muted-foreground">· caption · </span>
        <span className="text-xs text-muted-foreground">xs</span>
      </p>
    </div>
  ),
};
