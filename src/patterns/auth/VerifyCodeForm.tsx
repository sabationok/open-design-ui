import { useEffect, useState, type FormEvent, type ReactNode } from 'react';
import { Button } from '../../components/ui/button';
import { CodeInput } from '../../molecules/CodeInput';
import { Note } from '../../molecules/Note';
import { AuthActions, AuthLink } from './AuthLayout';

export interface VerifyCodeLabels {
  submit: string;
  notReceived: string;
  resend: string;
  /** `{time}` is replaced with m:ss. */
  resendIn: string;
  changeTarget: string;
  code: string;
}

const LABELS: VerifyCodeLabels = {
  submit: 'Verify',
  notReceived: 'Didn’t get it?',
  resend: 'Resend',
  resendIn: 'Resend in {time}',
  changeTarget: 'Change email',
  code: 'Verification code',
};

export interface VerifyCodeFormProps {
  /** Called with the full code: on the last digit (auto) and on the button. */
  onSubmit: (code: string) => void | Promise<void>;
  /** Sends the code again; the timer restarts. Missing: no resend line. */
  onResend?: () => void | Promise<void>;
  /** Seconds before «Resend» is allowed (default 60). */
  resendAfter?: number;
  /** «Change email» next to resend; hidden when missing. */
  onChangeTarget?: () => void;
  length?: number;
  mode?: 'numeric' | 'alphanumeric';
  error?: ReactNode;
  pending?: boolean;
  labels?: Partial<VerifyCodeLabels>;
}

const mmss = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;

// The ready body of a «check your email» card: the code cells, submit on the last digit, the error, the button,
// and «Didn't get it? Resend in 0:42 · Change email». Say where the code went in `AuthCard`'s subtitle.
export function VerifyCodeForm({
  onSubmit,
  onResend,
  resendAfter = 60,
  onChangeTarget,
  length = 6,
  mode,
  error,
  pending,
  labels,
}: VerifyCodeFormProps) {
  const t = { ...LABELS, ...labels };
  const [code, setCode] = useState('');
  const [left, setLeft] = useState(resendAfter);

  useEffect(() => {
    if (left <= 0) return;
    const id = window.setTimeout(() => setLeft((s) => s - 1), 1000);
    return () => window.clearTimeout(id);
  }, [left]);

  // A wrong code is cleared so the next attempt starts from the first cell.
  useEffect(() => {
    if (error) setCode('');
  }, [error]);

  const submit = (value = code) => {
    if (pending || value.length !== length) return;
    void onSubmit(value);
  };

  const resend = async () => {
    setLeft(resendAfter);
    setCode('');
    await onResend?.();
  };

  return (
    <form
      className="flex flex-col gap-4"
      onSubmit={(e: FormEvent) => {
        e.preventDefault();
        submit();
      }}
    >
      <div className="flex justify-center">
        <CodeInput length={length} mode={mode} value={code} onChange={setCode} onComplete={submit} invalid={!!error} disabled={pending} autoFocus label={t.code} />
      </div>
      {error && <Note tone="danger" compact>{error}</Note>}
      <AuthActions>
        <Button type="submit" disabled={pending || code.length !== length}>
          {t.submit}
        </Button>
      </AuthActions>
      {(onResend || onChangeTarget) && (
        <p className="flex flex-wrap items-center justify-center gap-x-1.5 text-caption text-muted-foreground">
          {onResend && (
            <>
              <span>{t.notReceived}</span>
              {left > 0 ? (
                <span className="tabular-nums">{t.resendIn.replace('{time}', mmss(left))}</span>
              ) : (
                <AuthLink onClick={() => void resend()}>{t.resend}</AuthLink>
              )}
            </>
          )}
          {onResend && onChangeTarget && <span aria-hidden>·</span>}
          {onChangeTarget && <AuthLink onClick={onChangeTarget}>{t.changeTarget}</AuthLink>}
        </p>
      )}
    </form>
  );
}
