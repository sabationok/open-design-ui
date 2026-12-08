import { useState } from 'react';
import { ChevronDown, ListTree } from 'lucide-react';
import { cn } from '../lib/utils';
import { MOTION } from '../lib/motion';
import { CONTROL_BASE, CONTROL_STEP, type ControlSize } from '../lib/componentSize';
import { JSONViewer } from './JSONViewer';
import { SearchInput } from './SearchInput';

export interface JSONPathPickerProps {
  /** Current path value (lodash `get`-compatible, e.g. "data.items[0].email"). */
  value: string;
  onChange: (path: string) => void;
  /** Sample JSON to pick a path from. Omit to fall back to manual entry only. */
  sample?: unknown;
  /** A step of the density table (default `md`), shared by the field and the button so they line up. */
  size?: ControlSize;
  placeholder?: string;
  className?: string;
}

/**
 * Path input with two entry modes: type a path manually, or expand a sample JSON
 * tree and click a node to fill it in. Used wherever a `by_path` condition needs
 * a path (DataFilter, ContextFilter) — both flavors share the same path protocol.
 */
export function JSONPathPicker({ value, onChange, sample, placeholder, size = 'md', className }: JSONPathPickerProps) {
  const [treeOpen, setTreeOpen] = useState(false);

  return (
    <div className={cn('flex flex-col gap-1.5', className)}>
      <div className="flex items-center gap-1.5">
        <SearchInput
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder ?? 'e.g. data.customer.email'}
          size={size}
          className="flex-1"
        />
        {sample !== undefined && (
          <button
            type="button"
            onClick={() => setTreeOpen((o) => !o)}
            className={cn(
              'flex shrink-0 items-center rounded-md border border-border text-muted-foreground hover:bg-ds-gray-alpha-100',
              CONTROL_STEP[size],
              CONTROL_BASE,
              treeOpen && 'bg-ds-background-200',
            )}
          >
            <ListTree />
            Pick from JSON
            <ChevronDown className={cn(MOTION.rotate, treeOpen && 'rotate-180')} />
          </button>
        )}
      </div>
      {treeOpen && sample !== undefined && (
        <JSONViewer
          value={sample}
          defaultExpandDepth={2}
          maxHeight={280}
          selectedPath={value}
          onSelectPath={onChange}
        />
      )}
    </div>
  );
}
