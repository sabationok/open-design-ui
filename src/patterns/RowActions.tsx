import { useState, type ReactNode } from 'react';
import { MoreHorizontal } from 'lucide-react';
import { Button } from '../components/ui/button';
import { ActionSheet, type ActionSheetItem } from '../molecules/ActionSheet';

export interface RowAction extends ActionSheetItem {
  /** Shown as a button from sm up; `ghost` for quiet ones (default `outline`). */
  variant?: 'outline' | 'ghost';
}

export interface RowActionsProps {
  /** What the actions apply to: the sheet's title on phones. */
  subject: ReactNode;
  actions: RowAction[];
  /** aria-label of the ⋯ button on phones (default "Actions"). */
  moreLabel?: string;
  cancelLabel?: string;
}

// A row's actions: buttons from sm up; on phones two or more collapse into ⋯ that opens an ActionSheet
// (same handlers, the destructive one stays red), so the row's name keeps its width. One action stays a button.
// Use in `ListRow`'s `actions`.
export function RowActions({ subject, actions, moreLabel = 'Actions', cancelLabel }: RowActionsProps) {
  const [open, setOpen] = useState(false);
  const collapse = actions.length > 1;
  return (
    <>
      <div className={collapse ? 'hidden items-center gap-2 sm:flex' : 'flex items-center gap-2'}>
        {actions.map(({ label, icon: Icon, danger, disabled, onSelect, variant = 'outline' }) => (
          <Button
            key={label}
            type="button"
            variant={danger ? 'destructive' : variant}
            disabled={disabled}
            onClick={onSelect}
          >
            {Icon && <Icon />}
            {label}
          </Button>
        ))}
      </div>
      {collapse && (
        <>
          <Button type="button" variant="ghost" size="icon" aria-label={moreLabel} className="text-muted-foreground sm:hidden" onClick={() => setOpen(true)}>
            <MoreHorizontal />
          </Button>
          <ActionSheet open={open} onClose={() => setOpen(false)} title={subject} actions={actions} cancelLabel={cancelLabel} />
        </>
      )}
    </>
  );
}
