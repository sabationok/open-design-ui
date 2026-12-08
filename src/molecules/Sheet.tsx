import type { ReactElement, ReactNode } from 'react';
import * as DialogPrimitive from '@radix-ui/react-dialog';
import { X } from 'lucide-react';
import { CONTROL_BASE, CONTROL_STEP } from '../lib/componentSize';
import { cn } from '../lib/utils';
import { Dialog, DialogClose, DialogOverlay, DialogPortal, DialogTitle, DialogTrigger } from '../components/ui/dialog';

export interface SheetProps {
  open: boolean;
  onClose: () => void;
  title: ReactNode;
  children: ReactNode;
  /** Opened from another sheet: inset with margins and rounded, so the sheet under it shows. */
  nested?: boolean;
  /** aria-label of the header ×. */
  closeLabel?: string;
  className?: string;
  placement?: 'right' | 'bottom';
  trigger?: ReactElement;
  onOpenChange?: (open: boolean) => void;
  onOpenAutoFocus?: (event: Event) => void;
  onCloseAutoFocus?: (event: Event) => void;
}

// Right-hand drawer or bottom sheet on the lib Dialog primitives.
export function Sheet({ open, onClose, title, children, nested = false, closeLabel = 'Close', className, placement = 'right', trigger, onOpenChange, onOpenAutoFocus, onCloseAutoFocus }: SheetProps) {
  return (
    <Dialog open={open} onOpenChange={(v) => {
      if (v) onOpenChange?.(true);
      else onClose();
    }}>
      {trigger && <DialogTrigger asChild>{trigger}</DialogTrigger>}
      <DialogPortal>
        <DialogOverlay />
        <DialogPrimitive.Content
          aria-describedby={undefined}
          onOpenAutoFocus={onOpenAutoFocus}
          onCloseAutoFocus={onCloseAutoFocus}
          className={cn(
            'fixed z-50 flex flex-col bg-popover text-popover-foreground focus:outline-none',
            // A short slide plus a fade: the same 2rem whatever the sheet's height, so a tall sheet does not crawl in.
            'duration-200 motion-safe:data-[state=open]:animate-in motion-safe:data-[state=closed]:animate-out motion-safe:data-[state=open]:fade-in-0 motion-safe:data-[state=closed]:fade-out-0',
            placement === 'bottom'
              ? 'motion-safe:data-[state=open]:slide-in-from-bottom-8 motion-safe:data-[state=closed]:slide-out-to-bottom-8'
              : 'motion-safe:data-[state=open]:slide-in-from-right-8 motion-safe:data-[state=closed]:slide-out-to-right-8',
            placement === 'bottom'
              ? 'inset-x-0 bottom-0 mx-auto max-h-[90dvh] w-full max-w-lg overflow-hidden rounded-t-xl border border-border pb-[env(safe-area-inset-bottom)] shadow-ds-large'
              : nested
                ? 'inset-y-3 right-3 w-[calc(100%-1.5rem)] max-w-[380px] overflow-hidden rounded-xl border border-border shadow-ds-large sm:inset-y-6 sm:right-6'
                : 'inset-y-0 right-0 w-full max-w-[420px] border-l border-border shadow-ds-large',
            className,
          )}
        >
          {/* Header on the row tokens and the md step, so it follows density; the title lines up with row text. */}
          <div className={cn('flex items-center justify-between gap-3 border-b border-border px-row py-row', CONTROL_STEP.md)}>
            <DialogTitle className="px-(--ctl-px) text-(length:--ctl-text) font-semibold leading-snug">{title}</DialogTitle>
            <DialogClose
              aria-label={closeLabel}
              className={cn(
                'grid shrink-0 place-items-center rounded-md text-muted-foreground transition-colors hover:bg-ds-gray-alpha-100 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
                placement === 'bottom' ? cn(CONTROL_STEP.sm, CONTROL_BASE, 'size-(--ctl-min) p-0') : 'size-7',
              )}
            >
              <X className={placement === 'bottom' ? 'size-(--ctl-icon)' : 'size-4'} aria-hidden />
            </DialogClose>
          </div>
          <div className="min-h-0 flex-1 overflow-auto">{children}</div>
        </DialogPrimitive.Content>
      </DialogPortal>
    </Dialog>
  );
}
