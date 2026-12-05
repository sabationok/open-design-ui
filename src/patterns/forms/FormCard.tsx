import type { FormEvent, ReactNode } from 'react';
import { cn } from '../../lib/utils';
import { Button } from '../../components/ui/button';
import { useDialogs } from '../../molecules/DialogProvider';

// A settings form in a card with its own Save; `DangerZone` is the same card with a destructive button and a confirm.
// Spec: docs/patterns/forms.md.

export interface FormCardProps {
  title: ReactNode;
  /** One or two lines on what this setting does. */
  description?: ReactNode;
  /** The fields (each up to 300px wide) or a short text. */
  children?: ReactNode;
  /** Muted text at the start of the footer (a rule, a limit). */
  footerHint?: ReactNode;
  /** The footer action (Save). Missing: no footer. */
  action?: ReactNode;
  /** With `onSubmit` the card is a <form>: Enter in a field submits. */
  onSubmit?: () => void;
  className?: string;
}

// Title 16/600 + description, the fields, then one footer strip for every card: hint at the start, the action at
// the end (right), at its own width on every screen. A destructive card differs only by its button.
export function FormCard({ title, description, children, footerHint, action, onSubmit, className }: FormCardProps) {
  const body = (
    <>
      <div className="flex flex-col gap-4 p-6 max-sm:p-4">
        <div className="flex flex-col gap-1">
          <h2 className="text-base font-semibold text-foreground">{title}</h2>
          {description && <p className="text-sm text-muted-foreground">{description}</p>}
        </div>
        {children && <div className="flex flex-col gap-4 [&_input]:max-w-[300px] max-sm:[&_input]:max-w-none">{children}</div>}
      </div>
      {action && (
        <div className="flex items-center justify-between gap-3 border-t border-border bg-ds-background-200 px-6 py-3 max-sm:px-4">
          <div className="min-w-0 text-caption text-muted-foreground">{footerHint}</div>
          <div className="flex shrink-0 items-center gap-2">{action}</div>
        </div>
      )}
    </>
  );
  const cls = cn('overflow-hidden rounded-xl border border-border bg-background', className);
  if (!onSubmit) return <section className={cls}>{body}</section>;
  return (
    <form
      className={cls}
      onSubmit={(e: FormEvent) => {
        e.preventDefault();
        onSubmit();
      }}
    >
      {body}
    </form>
  );
}

export interface DangerZoneProps {
  title: ReactNode;
  description?: ReactNode;
  /** The button text, naming the action («Delete project»). */
  actionLabel: string;
  /** The confirm. `confirmText` = the name to type before the button unlocks (needs `DialogProvider`). */
  confirm: {
    title: string;
    description?: string;
    confirmLabel?: string;
    cancelLabel?: string;
    confirmText?: string;
  };
  /** Runs after the confirm. */
  onConfirm: () => void | Promise<void>;
  footerHint?: ReactNode;
  disabled?: boolean;
  className?: string;
}

// FormCard in red with a destructive button that opens a type-to-confirm (`useDialogs().confirm`).
export function DangerZone({ title, description, actionLabel, confirm, onConfirm, footerHint, disabled, className }: DangerZoneProps) {
  const dialogs = useDialogs();
  const run = async () => {
    const ok = await dialogs.confirm({ ...confirm, confirmLabel: confirm.confirmLabel ?? actionLabel, variant: 'destructive' });
    if (ok) await onConfirm();
  };
  return (
    <FormCard
      title={title}
      description={description}
      footerHint={footerHint}
      className={className}
      action={
        <Button type="button" variant="destructive" disabled={disabled} onClick={() => void run()}>
          {actionLabel}
        </Button>
      }
    />
  );
}
