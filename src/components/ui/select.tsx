import * as React from 'react';
import * as Popover from '@radix-ui/react-popover';
import { ChevronDown } from 'lucide-react';
import { usePresentation, type PresentationChoice } from '../../config';
import { cn } from '../../lib/utils';
import { CONTROL_BASE, CONTROL_FIELD_HEIGHT, CONTROL_FIELD_TEXT, CONTROL_STEP, type ControlSize } from '../../lib/componentSize';
import { OptionListRow } from '../../molecules/OptionList';
import { Sheet } from '../../molecules/Sheet';

export interface SelectProps extends Omit<React.SelectHTMLAttributes<HTMLSelectElement>, 'size'> {
  /** A step of the project's density table (default `md`), the same heights as Button and Input. */
  size?: ControlSize;
  /** Classes for the wrapper (width, margins). `className` styles the visible control. */
  wrapperClassName?: string;
  presentation?: PresentationChoice;
}

const controlClass = cn(
  'border-input bg-background text-foreground w-full appearance-none truncate rounded-md border transition-shadow',
  'hover:border-ds-gray-alpha-500 focus-visible:outline-none focus-visible:shadow-ds-input-focus',
  'disabled:cursor-not-allowed disabled:bg-ds-background-200 disabled:text-ds-gray-700',
  'aria-[invalid=true]:border-ds-red-700',
  CONTROL_BASE,
  CONTROL_FIELD_HEIGHT,
  CONTROL_FIELD_TEXT,
  'pr-[calc(var(--ctl-px)+var(--ctl-icon)+0.25rem*var(--ds-k))]',
);
const chevronClass = 'pointer-events-none absolute right-[calc(var(--ctl-gap)+0.125rem*var(--ds-k))] top-1/2 size-(--ctl-icon) -translate-y-1/2 text-ds-gray-700';
const useBeforePaint = typeof window === 'undefined' ? React.useEffect : React.useLayoutEffect;

interface SelectOption {
  index: number;
  label: string;
  disabled: boolean;
  selected: boolean;
}

interface SelectGroup {
  label: string;
  options: SelectOption[];
}

function readOption(option: HTMLOptionElement, disabled = false): SelectOption {
  return { index: option.index, label: option.label, disabled: disabled || option.disabled, selected: option.selected };
}

function readChoices(field: HTMLSelectElement): (SelectOption | SelectGroup)[] {
  return Array.from(field.children).flatMap((element): (SelectOption | SelectGroup)[] => {
    if (element instanceof HTMLOptionElement && !element.hidden) return [readOption(element)];
    if (element instanceof HTMLOptGroupElement && !element.hidden) {
      return [{
        label: element.label,
        options: Array.from(element.children).flatMap((option) =>
          option instanceof HTMLOptionElement && !option.hidden ? [readOption(option, element.disabled)] : []),
      }];
    }
    return [];
  });
}

// Keep the select as the form field in every presentation. Its options and selected state also supply the custom list.
const Select = React.forwardRef<HTMLSelectElement, SelectProps>(
  ({ className, wrapperClassName, size = 'md', children, presentation, onChange, onFocus, onBlur, ...props }, ref) => {
    const mode = usePresentation('select', presentation);
    const native = mode === 'native';
    const field = React.useRef<HTMLSelectElement>(null);
    const root = React.useRef<HTMLDivElement>(null);
    const button = React.useRef<HTMLButtonElement>(null);
    const popover = React.useRef<HTMLDivElement>(null);
    const [label, setLabel] = React.useState('');
    const [fieldLabel, setFieldLabel] = React.useState('');
    const [choices, setChoices] = React.useState<(SelectOption | SelectGroup)[]>([]);
    const attachField = React.useCallback((element: HTMLSelectElement | null) => {
      field.current = element;
      if (typeof ref === 'function') {
        const cleanup = (ref as React.RefCallback<HTMLSelectElement>)(element);
        if (typeof cleanup === 'function') {
          return () => {
            field.current = null;
            cleanup();
          };
        }
        return;
      }
      if (ref) ref.current = element;
    }, [ref]);
    const [activeMode, setActiveMode] = React.useState<typeof mode | null>(null);
    const [, refresh] = React.useReducer((revision: number) => revision + 1, 0);
    const open = !native && activeMode === mode;
    const id = React.useId();
    // Read the browser's selection after React updates the options/value, including an uncontrolled initial selection.
    useBeforePaint(() => {
      const select = field.current;
      if (native || !select) return;
      setLabel(Array.from(select.selectedOptions, (option) => option.label).join(', '));
      setFieldLabel(Array.from(select.labels ?? [], (element) => {
        if (!root.current || !element.contains(root.current)) return element.textContent?.trim();
        const text = document.createTreeWalker(element, NodeFilter.SHOW_TEXT, {
          acceptNode: (node) => root.current?.contains(node) ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT,
        });
        const parts = [];
        for (let node = text.nextNode(); node; node = text.nextNode()) parts.push(node.textContent);
        return parts.join(' ').trim();
      }).filter(Boolean).join(' '));
      const next = readChoices(select);
      setChoices((current) => JSON.stringify(current) === JSON.stringify(next) ? current : next);
    });
    React.useEffect(() => {
      if (activeMode && (activeMode !== mode || props.disabled)) setActiveMode(null);
    }, [activeMode, mode, props.disabled]);
    React.useEffect(() => {
      if (native) return;
      const form = field.current?.form;
      let frame = 0;
      const afterReset = () => {
        cancelAnimationFrame(frame);
        frame = requestAnimationFrame(refresh);
      };
      form?.addEventListener('reset', afterReset);
      return () => {
        cancelAnimationFrame(frame);
        form?.removeEventListener('reset', afterReset);
      };
    }, [native, props.form]);

    const close = (focus = false) => {
      setActiveMode(null);
      if (focus) button.current?.focus();
    };
    const list = React.useRef<HTMLDivElement>(null);
    const focusListOnOpen = (event: Event) => {
      event.preventDefault();
      const row = list.current?.querySelector<HTMLButtonElement>('[aria-selected="true"]:not(:disabled)')
        ?? list.current?.querySelector<HTMLButtonElement>('button:not(:disabled)');
      (row ?? list.current)?.focus();
    };

    const selectOption = (index: number) => {
      const select = field.current;
      const option = select?.options[index];
      if (!select || !option || select.disabled || option.matches(':disabled')) return;
      const changed = select.multiple || !option.selected;
      if (changed) {
        if (select.multiple) option.selected = !option.selected;
        else select.selectedIndex = index;
        select.dispatchEvent(new Event('input', { bubbles: true }));
        select.dispatchEvent(new Event('change', { bubbles: true }));
      }
      if (!select.multiple) close(mode === 'lib');
    };

    const accessibleName = props['aria-label'] ?? (fieldLabel || props.title || undefined);
    const trigger = !native && (
      <button
        ref={button}
        type="button"
        disabled={props.disabled}
        autoFocus={props.autoFocus}
        title={props.title}
        tabIndex={props.tabIndex}
        aria-label={accessibleName}
        aria-labelledby={props['aria-labelledby']}
        aria-describedby={props['aria-describedby']}
        aria-invalid={props['aria-invalid']}
        aria-haspopup={mode === 'sheet' ? 'dialog' : 'listbox'}
        aria-expanded={open}
        {...(mode === 'lib' ? { 'aria-controls': open ? id : undefined } : {})}
        className={cn(controlClass, 'relative block text-left', className)}
        onKeyDown={(event) => {
          if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
            event.preventDefault();
            setActiveMode(mode);
          }
        }}
      >
        {label || '\u00a0'}
        <ChevronDown aria-hidden className={chevronClass} />
      </button>
    );

    const renderOption = (option: SelectOption) => (
      <OptionListRow
        key={option.index}
        option={{ title: option.label, disabled: option.disabled }}
        selected={option.selected}
        role="option"
        tabIndex={-1}
        className={cn('w-full rounded-md', CONTROL_STEP[size], CONTROL_BASE, 'py-(--ctl-py)')}
        onPick={() => selectOption(option.index)}
      />
    );

    const options = open && (
      <div
        ref={list}
        id={id}
        role="listbox"
        tabIndex={-1}
        aria-label={accessibleName ?? 'Options'}
        aria-labelledby={props['aria-labelledby']}
        aria-multiselectable={props.multiple || undefined}
        className={cn('flex flex-col', mode !== 'sheet' && 'max-h-56 overflow-y-auto')}
        onKeyDown={(event) => {
          if (mode === 'lib' && event.key === 'Tab' && !event.altKey && !event.ctrlKey && !event.metaKey) {
            // Let the browser tab from the trigger's position in the page.
            close(true);
            return;
          }
          const rows = Array.from(event.currentTarget.querySelectorAll<HTMLButtonElement>('button:not(:disabled)'));
          if (!rows.length) return;
          const index = rows.indexOf(document.activeElement as HTMLButtonElement);
          let next: number;
          switch (event.key) {
            case 'Home': next = 0; break;
            case 'End': next = rows.length - 1; break;
            case 'ArrowDown': next = Math.min(index + 1, rows.length - 1); break;
            case 'ArrowUp': next = Math.max(index - 1, 0); break;
            default: return;
          }
          event.preventDefault();
          rows[next]?.focus();
        }}
      >
        {choices.map((choice, index) => 'options' in choice ? (
          <div key={`group-${index}`} role="group" aria-label={choice.label}>
            <div aria-hidden className="px-(--ctl-gap) text-caption">{choice.label}</div>
            {choice.options.map(renderOption)}
          </div>
        ) : renderOption(choice))}
      </div>
    );

    return (
      <div ref={root} className={cn('relative inline-flex w-full', CONTROL_STEP[size], wrapperClassName)}
        onBlur={(event) => {
          if (mode === 'lib' && open && !event.currentTarget.contains(event.relatedTarget)
            && !popover.current?.contains(event.relatedTarget)) close();
        }}>
        <select
          {...props}
          ref={attachField}
          className={native ? cn(controlClass, className) : 'sr-only'}
          autoFocus={native && props.autoFocus}
          aria-hidden={native ? props['aria-hidden'] : true}
          tabIndex={native ? props.tabIndex : -1}
          onChange={(event) => {
            onChange?.(event);
            if (!native) refresh();
          }}
          onFocus={(event) => {
            onFocus?.(event);
            if (!native) button.current?.focus();
          }}
          onBlur={onBlur}
        >
          {children}
        </select>
        {native && <ChevronDown aria-hidden className={chevronClass} />}
        {mode === 'lib' && trigger && (
          <Popover.Root open={open} onOpenChange={(next) => setActiveMode(next ? mode : null)}>
            <Popover.Trigger asChild>{trigger}</Popover.Trigger>
            <Popover.Portal>
              <Popover.Content
                ref={popover}
                role="presentation"
                align="start"
                className={cn(
                  'z-50 w-(--radix-popover-trigger-width) data-[side=bottom]:pt-1 data-[side=top]:pb-1',
                  CONTROL_STEP[size],
                )}
                onOpenAutoFocus={focusListOnOpen}
                onCloseAutoFocus={(event) => event.preventDefault()}
                onEscapeKeyDown={() => button.current?.focus()}
              >
                <div className="rounded-xl border border-border bg-popover p-1 text-popover-foreground shadow-ds-medium">
                  {options}
                </div>
              </Popover.Content>
            </Popover.Portal>
          </Popover.Root>
        )}
        {mode === 'sheet' && trigger && (
          <Sheet placement="bottom" title={accessibleName ?? 'Select'} trigger={trigger} open={open}
            onOpenChange={() => setActiveMode(mode)} onClose={() => close()} onOpenAutoFocus={focusListOnOpen}>
            <div className="px-row py-row">{options}</div>
          </Sheet>
        )}
      </div>
    );
  },
);
Select.displayName = 'Select';

export { Select };
