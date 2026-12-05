import type { ComponentType, ReactNode } from 'react';
import { cn } from '../lib/utils';
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogTitle } from '../components/ui/dialog';

export interface ActionSheetItem {
  label: string;
  icon?: ComponentType<{ className?: string }>;
  /** Destructive: red, kept last by convention. Its confirm (if any) is the caller's, as on desktop. */
  danger?: boolean;
  disabled?: boolean;
  onSelect: () => void;
}

export interface ActionSheetProps {
  open: boolean;
  onClose: () => void;
  /** What the actions apply to (the row's name). Read by screen readers always, shown when `showTitle`. */
  title: ReactNode;
  showTitle?: boolean;
  /** One muted line under the title. */
  description?: ReactNode;
  actions: ActionSheetItem[];
  /** Label of the bottom Cancel (default "Cancel"). */
  cancelLabel?: string;
  className?: string;
}

// The phone form of a row's actions (and of any short menu): a bottom sheet of 48px rows plus Cancel.
// On wider screens the same component shows as a small centred dialog; rows normally show buttons there.
export function ActionSheet({ open, onClose, title, showTitle = true, description, actions, cancelLabel = 'Cancel', className }: ActionSheetProps) {
  return (
    <Dialog open={open} onOpenChange={(v) => !v && onClose()}>
      <DialogContent
        hideClose
        {...(description ? {} : { 'aria-describedby': undefined })}
        className={cn('max-w-sm gap-0 p-2 max-sm:p-2 max-sm:pb-[max(0.5rem,env(safe-area-inset-bottom))]', className)}
      >
        <div className={cn('px-3 pb-2 pt-2', !showTitle && !description && 'sr-only')}>
          <DialogTitle className={cn('truncate text-sm font-semibold leading-snug', !showTitle && 'sr-only')}>{title}</DialogTitle>
          {description && <DialogDescription className="mt-0.5 text-caption">{description}</DialogDescription>}
        </div>
        <div className="flex flex-col">
          {actions.map(({ label, icon: Icon, danger, disabled, onSelect }) => (
            <button
              key={label}
              type="button"
              disabled={disabled}
              onClick={() => {
                onClose();
                onSelect();
              }}
              className={cn(
                'flex h-12 items-center gap-3 rounded-md px-3 text-left text-sm transition-colors hover:bg-ds-gray-alpha-100 focus-visible:bg-ds-gray-alpha-100 focus-visible:outline-none disabled:pointer-events-none disabled:opacity-50',
                danger ? 'text-ds-red-900' : 'text-foreground',
              )}
            >
              {Icon && <Icon className="size-4 shrink-0" />}
              <span className="min-w-0 truncate">{label}</span>
            </button>
          ))}
        </div>
        <div className="mt-2 border-t border-border pt-2">
          <DialogClose className="flex h-12 w-full items-center justify-center rounded-md text-sm font-medium text-foreground transition-colors hover:bg-ds-gray-alpha-100 focus-visible:bg-ds-gray-alpha-100 focus-visible:outline-none">
            {cancelLabel}
          </DialogClose>
        </div>
      </DialogContent>
    </Dialog>
  );
}
