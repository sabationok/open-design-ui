import type { ComponentType, ReactNode } from 'react';
import { TriangleAlert } from 'lucide-react';
import { cn } from '../../lib/utils';

export interface ErrorScreenProps {
  /** What happened, in words («Page not found», «Something went wrong»). No codes or paths. */
  title: ReactNode;
  /** One line: what the person can do. */
  description?: ReactNode;
  /** One way back («Go home», «Try again»). */
  action?: ReactNode;
  icon?: ComponentType<{ className?: string }>;
  /** Fill the screen (a route-level error) instead of the parent block. */
  fullScreen?: boolean;
  className?: string;
}

// A page that failed: icon, title, one line, one action, centred. Technical details go to logs, not here.
export function ErrorScreen({ title, description, action, icon: Icon = TriangleAlert, fullScreen, className }: ErrorScreenProps) {
  return (
    <div
      role="alert"
      className={cn(
        'flex flex-col items-center justify-center gap-stack px-4 py-16 text-center',
        fullScreen && 'min-h-dvh bg-ds-background-200',
        className,
      )}
    >
      <span className="grid size-11 place-items-center rounded-lg border border-border bg-background text-ds-gray-700">
        <Icon className="size-5" />
      </span>
      <div className="flex max-w-sm flex-col gap-1">
        <h1 className="text-xl font-semibold tracking-tight text-foreground">{title}</h1>
        {description && <p className="text-sm text-muted-foreground">{description}</p>}
      </div>
      {action && <div className="mt-1 flex flex-col gap-2 max-sm:w-full max-sm:max-w-xs max-sm:[&>*]:w-full">{action}</div>}
    </div>
  );
}
