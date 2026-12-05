import * as React from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { Pencil, Plus, Settings } from "lucide-react";
import { CONTROL_STEPS, type ControlSize } from "../../lib/componentSize";
import { cn } from "../../lib/utils";
import { Button } from "../../components/ui/button";
import { Input } from "../../components/ui/input";
import { Select } from "../../components/ui/select";
import { Textarea } from "../../components/ui/textarea";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "../../components/ui/table";
import { Modal } from "../../molecules/Modal";
import { Badge } from "../../atoms/Badge";
import { IconButton } from "../../atoms/IconButton";
import { IconLink } from "../../atoms/IconLink";
import { ToggleChip } from "../../atoms/ToggleChip";
import { TabsGroup } from "../../atoms/TabsGroup";
import { FormField } from "../../molecules/FormField";
import { SearchInput } from "../../molecules/SearchInput";
import { SearchSelect } from "../../molecules/SearchSelect";
import { MemoryRouterStory } from "../lib/MemoryRouterStory";
import { DESKTOP, PHONE } from "../lib/viewports";

const meta = {
  title: "Foundations/Density",
  parameters: { layout: "padded" },
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

/** How `cn` merges the density classes. Every row must read ✓. */
const MERGE_CASES: { inputs: string[]; expected: string; why: string }[] = [
  {
    inputs: ["ctl-md", "ctl-lg"],
    expected: "ctl-lg",
    why: "steps conflict with each other",
  },
  {
    inputs: ["gap-form", "gap-4"],
    expected: "gap-4",
    why: "spacing names are spacing values",
  },
  {
    inputs: ["ctl-md px-(--ctl-px)", "px-6"],
    expected: "ctl-md px-6",
    why: "a step never swallows a single property",
  },
  {
    inputs: ["text-caption", "text-muted-foreground"],
    expected: "text-caption text-muted-foreground",
    why: "caption is a size, not a colour",
  },
  {
    inputs: ["px-row", "px-4"],
    expected: "px-4",
    why: "row padding is a spacing value",
  },
  {
    inputs: ["p-card", "ctl-sm"],
    expected: "p-card ctl-sm",
    why: "a step and a spacing do not touch",
  },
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
            <tr
              key={inputs.join("|")}
              className="border-t border-border"
              data-ok={ok}
            >
              <td className="py-1.5 pr-6">
                {inputs.map((i) => `'${i}'`).join(", ")}
              </td>
              <td className="py-1.5 pr-6">{result}</td>
              <td className="py-1.5 pr-6">{expected}</td>
              <td
                className={cn(
                  "py-1.5 pr-6 font-sans text-sm",
                  ok ? "text-vui-success-text" : "text-vui-danger-text",
                )}
              >
                {ok ? "✓" : "✗"}
              </td>
              <td className="py-1.5 font-sans text-muted-foreground">{why}</td>
            </tr>
          );
        })}
      </tbody>
    </table>
  ),
};

const STEP_CLASS: Record<ControlSize, string> = {
  xs: "ctl-xs",
  sm: "ctl-sm",
  md: "ctl-md",
  lg: "ctl-lg",
};
const CTL_VARS = [
  "--ctl-min",
  "--ctl-py",
  "--ctl-px",
  "--ctl-gap",
  "--ctl-text",
  "--ctl-lh",
  "--ctl-icon",
] as const;

/** Re-measures after every render: the toolbar changes attributes on <html>, the story re-renders. */
function useComputed<T>(
  ref: React.RefObject<HTMLElement | null>,
  read: (el: HTMLElement) => T,
): T | undefined {
  const [value, setValue] = React.useState<T>();
  React.useLayoutEffect(() => {
    if (!ref.current) return;
    const next = read(ref.current);
    setValue((prev) =>
      JSON.stringify(prev) === JSON.stringify(next) ? prev : next,
    );
  });
  return value;
}

const px = (v: string) =>
  v.endsWith("px") ? `${Math.round(parseFloat(v) * 100) / 100}` : v;

function StepRow({ step }: { step: ControlSize }) {
  const ref = React.useRef<HTMLButtonElement>(null);
  const measured = useComputed(ref, (el) => {
    const cs = getComputedStyle(el);
    return {
      height: el.getBoundingClientRect().height,
      vars: CTL_VARS.map((name) => {
        // Custom properties come back unresolved (calc(…)); a probe element resolves them to px.
        const probe = document.createElement("div");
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
            "inline-flex min-h-(--ctl-min) items-center gap-(--ctl-gap) rounded-md bg-primary px-(--ctl-px) py-(--ctl-py)",
            "text-(length:--ctl-text) leading-(--ctl-lh) font-medium text-primary-foreground [&_svg]:size-(--ctl-icon)",
          )}
        >
          <svg
            viewBox="0 0 16 16"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
            aria-hidden
          >
            <path d="M8 3v10M3 8h10" />
          </svg>
          Save
        </button>
      </td>
      <td className="py-2 pr-6 font-mono text-xs tabular-nums">
        {measured ? Math.round(measured.height * 100) / 100 : ""}
      </td>
      {CTL_VARS.map((name) => (
        <td key={name} className="py-2 pr-4 font-mono text-xs tabular-nums">
          {measured
            ? px(measured.vars.find(([n]) => n === name)?.[1] ?? "")
            : ""}
        </td>
      ))}
    </tr>
  );
}

const SPACING = [
  { name: "gap-field", cls: "flex flex-col gap-field", prop: "rowGap" },
  { name: "gap-form", cls: "flex flex-col gap-form", prop: "rowGap" },
  { name: "gap-stack", cls: "flex flex-col gap-stack", prop: "rowGap" },
  { name: "p-card", cls: "p-card", prop: "paddingTop" },
  { name: "p-dialog", cls: "p-dialog", prop: "paddingTop" },
  { name: "py-row", cls: "py-row", prop: "paddingTop" },
  { name: "px-row", cls: "px-row", prop: "paddingLeft" },
] as const;

function SpacingTable() {
  const ref = React.useRef<HTMLDivElement>(null);
  const measured = useComputed(ref, (el) =>
    SPACING.map(({ name, prop }) => {
      const node = el.querySelector<HTMLElement>(`[data-name="${name}"]`);
      return node ? px(getComputedStyle(node)[prop]) : "";
    }),
  );
  const root = useComputed(ref, () => {
    const cs = getComputedStyle(document.documentElement);
    return [
      "--ds-page-gutter",
      "--ds-page-gutter-phone",
      "--ds-sidebar-w",
      "--ds-page-max-w",
      "--radius",
    ].map((name) => [name, cs.getPropertyValue(name).trim()] as const);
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
                <div data-name={name} className={cn(cls, "hidden")} />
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
      <div className="overflow-x-auto">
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
      </div>
      <SpacingTable />
      <p className="text-sm">
        Body text{" "}
        <span className="text-caption text-muted-foreground">· caption · </span>
        <span className="text-xs text-muted-foreground">xs</span>
      </p>
    </div>
  ),
};

const CURRENCIES = [
  { value: "USD", label: "USD" },
  { value: "EUR", label: "EUR" },
];

/** One row per control: the same component at every step. A dash: the control does not take that step. */
const CONTROLS: {
  name: string;
  render: (step: ControlSize) => React.ReactNode;
}[] = [
  { name: "Button", render: (s) => <Button size={s}>Save</Button> },
  {
    name: "Button outline",
    render: (s) => (
      <Button size={s} variant="outline">
        <Plus />
        Add
      </Button>
    ),
  },
  {
    name: "Button iconOnly",
    render: (s) => (
      <Button size={s} variant="outline" iconOnly aria-label="Add">
        <Plus />
      </Button>
    ),
  },
  {
    name: "IconButton",
    render: (s) => (
      <IconButton size={s} label="Edit">
        <Pencil />
      </IconButton>
    ),
  },
  {
    name: "IconLink",
    render: (s) => (
      <IconLink size={s} href="/settings" label="Settings" icon={Settings} />
    ),
  },
  {
    name: "Input",
    render: (s) => <Input size={s} placeholder="Name" className="w-36" />,
  },
  {
    name: "Select",
    render: (s) => (
      <Select size={s} wrapperClassName="w-36" defaultValue="card">
        <option value="card">Card</option>
      </Select>
    ),
  },
  {
    name: "Textarea",
    render: (s) => (
      <Textarea size={s} placeholder="Note" className="w-36" rows={1} />
    ),
  },
  {
    name: "SearchInput",
    render: (s) => (
      <SearchInput
        size={s}
        placeholder="Search"
        className="w-36 min-w-0 flex-none"
      />
    ),
  },
  {
    name: "SearchSelect",
    render: (s) =>
      s === "sm" || s === "md" ? (
        <div className="w-36">
          <SearchSelect
            size={s}
            value="USD"
            options={CURRENCIES}
            onChange={() => {}}
            label="Currency"
          />
        </div>
      ) : (
        <span className="text-muted-foreground">–</span>
      ),
  },
  {
    name: "ToggleChip",
    render: (s) => (
      <ToggleChip size={s} pressed onClick={() => {}}>
        Active
      </ToggleChip>
    ),
  },
  {
    name: "TabsGroup",
    render: (s) => (
      <TabsGroup
        size={s}
        label={`Tabs ${s}`}
        items={[
          { key: "a", label: "One" },
          { key: "b", label: "Two" },
        ]}
        value="a"
        onChange={() => {}}
      />
    ),
  },
];

/**
 * Every control at every step. Controls of one step (one column) are the same height side by side; switch Density,
 * Scale and Font in the toolbar, or the viewport to a phone, and the columns follow (on phones a field's text stays
 * at least 16px).
 */
export const Controls: Story = {
  render: () => (
    <MemoryRouterStory initialPath="/">
      <div className="overflow-x-auto">
        <table className="border-collapse text-sm">
          <thead>
            <tr className="text-left text-caption text-muted-foreground">
              <th className="py-1 pr-6 font-medium">control</th>
              {CONTROL_STEPS.map((step) => (
                <th key={step} className="py-1 pr-6 font-mono font-medium">
                  {step}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {CONTROLS.map(({ name, render }) => (
              <tr key={name} className="border-t border-border">
                <td className="py-2 pr-6 font-mono text-xs">{name}</td>
                {CONTROL_STEPS.map((step) => (
                  <td key={step} className="py-2 pr-6 align-middle">
                    <div className="flex items-center">{render(step)}</div>
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </MemoryRouterStory>
  ),
};

/*
 * ── Matrices: step × density, step × scale, step × font ───────────────────────────────────────────────────────
 *
 * SHOWCASE TRICK. A project sets density, scale and font once on <html>; per-subtree density is a non-goal for
 * apps. To put several settings on one page, each cell is wrapped in <DensityZone>:
 *  - density, scale, font: the presets match any element with `data-density|scale|font`, so the attributes on the
 *    wrapper write the step table and `--ds-scale` / `--ds-font-scale` there (the numbers come from theme.css);
 *  - `--ds-k` / `--ds-f` are `var(--ds-scale)` / `var(--ds-font-scale)` on :root only, so the wrapper repeats those
 *    two lines inline and they re-resolve on the wrapper;
 *  - `--radius` and `--text-*` are plain @theme values resolved on :root, so the wrapper re-declares them (the rem
 *    constants below mirror theme.css; the spacing and `--radius-*` utilities inline their formulas and need nothing);
 *  - `ctl-*` and `px-row` / `py-row` compute on the element.
 * `data-density="default"` has no preset (defaults live in :root), so a default column only differs from the toolbar
 * when the toolbar is `default`: the matrix stories pin the toolbar globals (density default, scale 1, font default).
 */
type Density = "compact" | "default" | "comfortable";
type Scale = "0.875" | "1" | "1.125" | "1.25";
type Font = "small" | "default" | "large";

// Keys of the `[data-scale]` / `[data-font]` presets in theme.css.
const SCALES: Scale[] = ["0.875", "1", "1.125", "1.25"];
const FONTS: Font[] = ["small", "default", "large"];

// Mirror the `@theme` type scale in theme.css (rem constants × --ds-f).
const TEXT_SIZES: [name: string, rem: number][] = [
  ["xs", 0.75],
  ["sm", 0.875],
  ["base", 1],
  ["lg", 1.125],
  ["xl", 1.25],
  ["2xl", 1.5],
  ["caption", 0.8125],
];

const ZONE_STYLE = {
  "--ds-k": "var(--ds-scale)",
  "--ds-f": "var(--ds-font-scale)",
  "--radius": "calc(0.5rem * var(--ds-k))",
  ...Object.fromEntries(
    TEXT_SIZES.map(([name, rem]) => [
      `--text-${name}`,
      `calc(${rem}rem * var(--ds-f))`,
    ]),
  ),
  fontSize: "var(--text-sm)",
} as React.CSSProperties;

function DensityZone({
  density = "default",
  scale = "1",
  font = "default",
  className,
  children,
}: {
  density?: Density;
  scale?: Scale;
  font?: Font;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <div
      data-density={density}
      data-scale={scale}
      data-font={font}
      style={ZONE_STYLE}
      className={className}
    >
      {children}
    </div>
  );
}

/** Toolbar globals the matrix stories pin, so a zone without an explicit value reads the real defaults. */
const PINNED = {
  ...DESKTOP,
  density: "default",
  densityPhone: "comfortable",
  scale: "1",
  font: "default",
};

type Zone = {
  key: string;
  label: string;
  density?: Density;
  scale?: Scale;
  font?: Font;
};

const MATRIX_ROWS: {
  name: string;
  render: (step: ControlSize) => React.ReactNode;
}[] = [
  { name: "Button", render: (s) => <Button size={s}>Save</Button> },
  {
    name: "Button outline",
    render: (s) => (
      <Button size={s} variant="outline">
        <Plus />
        Add
      </Button>
    ),
  },
  {
    name: "Input",
    render: (s) => (
      <Input size={s} placeholder="you@acme.dev" className="w-40" />
    ),
  },
  {
    name: "Field",
    render: (s) => (
      <FormField label="Email">
        <Input size={s} placeholder="you@acme.dev" className="w-40" />
      </FormField>
    ),
  },
];

/** Steps down the side, one zone per column. Each cell is a real component inside its own zone. */
function Matrix({ zones }: { zones: Zone[] }) {
  return (
    <MemoryRouterStory initialPath="/">
      <div className="overflow-x-auto">
        <table className="border-collapse text-sm">
          <thead>
            <tr className="text-left text-caption text-muted-foreground">
              <th className="py-1 pr-6 font-medium">control</th>
              <th className="py-1 pr-6 font-medium">step</th>
              {zones.map((z) => (
                <th key={z.key} className="py-1 pr-6 font-mono font-medium">
                  {z.label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {MATRIX_ROWS.map(({ name, render }) =>
              CONTROL_STEPS.map((step, i) => (
                <tr
                  key={`${name}-${step}`}
                  className={cn(i === 0 && "border-t-2 border-border")}
                >
                  <td className="py-2 pr-6 font-mono text-xs">
                    {i === 0 ? name : ""}
                  </td>
                  <td className="py-2 pr-6 font-mono text-xs">{step}</td>
                  {zones.map((z) => (
                    <td key={z.key} className="py-2 pr-6 align-middle">
                      <DensityZone
                        density={z.density}
                        scale={z.scale}
                        font={z.font}
                      >
                        {render(step)}
                      </DensityZone>
                    </td>
                  ))}
                </tr>
              )),
            )}
          </tbody>
        </table>
      </div>
    </MemoryRouterStory>
  );
}

/**
 * Step × density (desktop presets side by side). Rows of one step line up across the page; the toolbar's Density
 * is pinned to default by the story's globals; each column sets its own. Compare with docs/mockups/density-tokens.html.
 */
export const StepByDensity: Story = {
  parameters: {
    docs: {
      description: {
        story: "Showcase only: per-subtree density is not an app feature.",
      },
    },
  },
  globals: PINNED,
  render: () => (
    <Matrix
      zones={[
        { key: "c", label: "compact", density: "compact" },
        { key: "d", label: "default", density: "default" },
        { key: "f", label: "comfortable", density: "comfortable" },
      ]}
    />
  ),
};

/** Step × scale (default density, font default): every size, text included, zooms together. */
export const StepByScale: Story = {
  globals: PINNED,
  render: () => (
    <Matrix
      zones={SCALES.map((k) => ({ key: k, label: `scale ${k}`, scale: k }))}
    />
  ),
};

/** Step × font size (default density, scale 1): only the text grows; the control is pushed open by its text. */
export const StepByFont: Story = {
  globals: PINNED,
  render: () => (
    <Matrix
      zones={FONTS.map((f) => ({ key: f, label: `font ${f}`, font: f }))}
    />
  ),
};

const ORDERS = [
  { id: "#10482", customer: "Alex Doe", status: "Paid", total: "€120.00" },
  { id: "#10481", customer: "Maria Lee", status: "Draft", total: "€48.50" },
  { id: "#10480", customer: "John Smith", status: "Paid", total: "€310.00" },
];

/** The admin example: toolbar, table, and the lib Modal rendered open (it portals over the table), `size="lg"` buttons. */
function AdminScreen() {
  return (
    <MemoryRouterStory initialPath="/">
      <div className="flex max-w-3xl flex-col gap-form rounded-lg border border-border bg-background p-card">
        <div className="flex items-center gap-stack">
          <h2 className="grow text-xl font-semibold">Orders</h2>
          <Button>New order</Button>
        </div>
        <div className="flex items-center gap-stack">
          <SearchInput
            placeholder="Search orders…"
            className="min-w-0 flex-1"
          />
          <Button variant="outline">Export</Button>
        </div>
        <div className="overflow-hidden rounded-md border border-border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Order</TableHead>
                <TableHead>Customer</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Total</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {ORDERS.map((o) => (
                <TableRow key={o.id}>
                  <TableCell className="font-mono text-xs">{o.id}</TableCell>
                  <TableCell>{o.customer}</TableCell>
                  <TableCell>
                    <Badge tone={o.status === "Paid" ? "success" : "neutral"}>
                      {o.status}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right">{o.total}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </div>
      <Modal
        open
        onClose={() => {}}
        title="Refund order #10482"
        footer={
          <div className="flex justify-end gap-stack">
            <Button size="lg" variant="ghost">
              Cancel
            </Button>
            <Button size="lg">Refund</Button>
          </div>
        }
      >
        <div className="flex flex-col gap-form">
          <FormField label="Reason">
            <Input defaultValue="Damaged in delivery" />
          </FormField>
          <FormField label="Amount">
            <Input defaultValue="120.00" />
          </FormField>
        </div>
      </Modal>
    </MemoryRouterStory>
  );
}

/** Admin screen at compact density: the toolbar globals are pinned, so this is the real `<html data-density>`. */
export const AdminCompact: Story = {
  globals: { ...DESKTOP, density: "compact", scale: "1", font: "default" },
  render: () => <AdminScreen />,
};

/** The same screen at comfortable density. */
export const AdminComfortable: Story = {
  globals: { ...DESKTOP, density: "comfortable", scale: "1", font: "default" },
  render: () => <AdminScreen />,
};

/** Phone, density `default` (the toolbar's Density phone is overridden by this story). Real media query. */
export const PhoneDefault: Story = {
  globals: { ...PHONE, densityPhone: "default", scale: "1", font: "default" },
  render: () => <AdminScreen />,
};

/** Phone, density `comfortable`: today's touch sizes. */
export const PhoneComfortable: Story = {
  globals: {
    ...PHONE,
    densityPhone: "comfortable",
    scale: "1",
    font: "default",
  },
  render: () => <AdminScreen />,
};
