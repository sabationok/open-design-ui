import { Children, Fragment, isValidElement, type ReactElement, type ReactNode } from 'react';
import { cn } from '../lib/utils';
import type { MenuItem } from './Menu';

export function menuText(node: ReactNode): string {
  return Children.toArray(node).map((child) => {
    if (typeof child === 'string' || typeof child === 'number' || typeof child === 'bigint') return String(child);
    if (!isValidElement<{ children?: ReactNode; 'aria-label'?: string; 'aria-hidden'?: boolean }>(child) || child.props['aria-hidden']) return '';
    return child.props['aria-label'] ?? menuText(child.props.children);
  }).join('');
}

const pickerKeys = new Set([
  'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight',
  'Home', 'End', 'PageUp', 'PageDown', 'Enter', ' ',
]);

export function NativeMenu({ items, trigger, label, className }: {
  items: MenuItem[];
  trigger: ReactElement;
  label: string;
  className?: string;
}) {
  const actions = new Map<string, () => void>();
  let selected = '';
  let index = 0;
  let radioFound = false;
  const option = (text: string, action?: () => void, currentRadio = false) => {
    const value = String(index++);
    if (action) actions.set(value, action);
    if (currentRadio && !radioFound) {
      selected = value;
      radioFound = true;
    }
    return <option key={value} value={value} disabled={!action}>{text}</option>;
  };
  const render = (list: MenuItem[], depth = 0): ReactNode => list.map((item, i) => {
    const indent = '\u00a0\u00a0'.repeat(depth);
    switch (item.kind) {
      case 'sub':
        return depth === 0
          ? <optgroup key={`group-${i}`} label={item.label}>{render(item.items, 1)}</optgroup>
          : <Fragment key={`level-${i}`}>{option(indent + item.label)}{render(item.items, depth + 1)}</Fragment>;
      case 'separator': return option(indent + '────────');
      case 'label': return option(indent + item.label);
      case 'check': return option(indent + (item.checked ? '✓ ' : '') + item.label, item.disabled ? undefined : () => item.onChange(!item.checked));
      case 'radio': return item.options.map((o) => option(
        indent + '\u00a0\u00a0'.repeat(o.depth ?? 0) + (o.value === item.value ? '✓ ' : '') + o.label,
        () => item.onChange(o.value),
        o.value === item.value,
      ));
      default: return option(indent + item.label, item.disabled ? undefined : () => item.onSelect?.());
    }
  });
  const options = render(items);
  const props = trigger.props as { disabled?: boolean; 'aria-disabled'?: boolean | string; 'aria-label'?: string; 'aria-labelledby'?: string; title?: string; children?: ReactNode; tabIndex?: number };
  const name = props['aria-label'] ?? props.title ?? (menuText(props.children).trim() || label);
  return (
    <span className={cn('relative inline-flex rounded-md focus-within:ring-2 focus-within:ring-ring', className)}>
      <span inert aria-hidden className="inline-flex">{trigger}</span>
      <select
        aria-label={name}
        aria-labelledby={props['aria-labelledby']}
        disabled={props.disabled || props['aria-disabled'] === true || props['aria-disabled'] === 'true'}
        tabIndex={props.tabIndex}
        className="absolute inset-0 size-full cursor-pointer opacity-0 disabled:cursor-not-allowed"
        value={selected}
        onKeyDown={(event) => {
          const select = event.currentTarget;
          const { key } = event;
          const typeahead = key.length === 1 && !event.ctrlKey && !event.metaKey && !event.altKey;
          if (event.nativeEvent.isComposing || (!pickerKeys.has(key) && !typeahead)) return;
          if (CSS.supports('selector(:open)') && select.matches(':open')) return;

          // Safari uses the platform's picker-opening keys without showPicker.
          if (!select.showPicker && (key === ' ' || (navigator.platform.startsWith('Mac') &&
            (key === 'ArrowUp' || key === 'ArrowDown')))) return;
          event.preventDefault();
          try {
            select.showPicker?.();
          } catch (error) {
            if (!(error instanceof DOMException)) throw error;
          }
        }}
        onChange={(event) => actions.get(event.currentTarget.value)?.()}
      >
        <option value="" disabled hidden>{name}</option>
        {options}
      </select>
    </span>
  );
}
