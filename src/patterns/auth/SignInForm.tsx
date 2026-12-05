import { useState, type FormEvent, type ReactNode } from 'react';
import { Button } from '../../components/ui/button';
import { Input } from '../../components/ui/input';
import { Checkbox } from '../../components/ui/checkbox';
import { FormField } from '../../molecules/FormField';
import { Note } from '../../molecules/Note';
import { AuthActions, AuthDivider, AuthLink, ProviderButtons, type AuthProvider } from './AuthLayout';

export interface SignInValues {
  email: string;
  password: string;
  remember: boolean;
}

export interface SignInLabels {
  email: string;
  password: string;
  forgot: string;
  remember: string;
  submit: string;
  or: string;
}

const LABELS: SignInLabels = {
  email: 'Email',
  password: 'Password',
  forgot: 'Forgot password?',
  remember: 'Remember me',
  submit: 'Sign in',
  or: 'or',
};

export interface SignInFormProps {
  onSubmit: (values: SignInValues) => void | Promise<void>;
  /** Shown above the button (wrong password, locked account). */
  error?: ReactNode;
  /** Disables the form while the request runs. */
  pending?: boolean;
  defaultEmail?: string;
  /** «Forgot password?» under the password; hidden when missing (no reset flow → no link). */
  forgotHref?: string;
  /** Shows «Remember me». */
  remember?: boolean;
  /** Sign-in providers under an «or» divider. */
  providers?: AuthProvider[];
  /** Extra buttons under the primary (e.g. «Back to the list»). */
  secondaryActions?: ReactNode;
  labels?: Partial<SignInLabels>;
}

// The ready sign-in body for `AuthCard`: email, password (+ forgot link), remember, error, the full-width
// primary, then the providers. Put it in `AuthCard` inside `AuthScreen`; recompose from the parts for other flows.
export function SignInForm({
  onSubmit,
  error,
  pending,
  defaultEmail = '',
  forgotHref,
  remember: showRemember,
  providers,
  secondaryActions,
  labels,
}: SignInFormProps) {
  const t = { ...LABELS, ...labels };
  const [email, setEmail] = useState(defaultEmail);
  const [password, setPassword] = useState('');
  const [remember, setRemember] = useState(false);

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (pending) return;
    void onSubmit({ email: email.trim(), password, remember });
  };

  return (
    <div className="flex flex-col gap-6">
      <form onSubmit={submit} className="flex flex-col gap-4" noValidate>
        <FormField label={t.email}>
          <Input type="email" autoComplete="username" required value={email} onChange={(e) => setEmail(e.target.value)} disabled={pending} />
        </FormField>
        <div className="flex flex-col gap-1">
          <FormField label={t.password}>
            <Input
              type="password"
              autoComplete="current-password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              disabled={pending}
            />
          </FormField>
          {forgotHref && <AuthLink href={forgotHref} className="self-end">{t.forgot}</AuthLink>}
        </div>
        {showRemember && <Checkbox label={t.remember} checked={remember} onChange={(e) => setRemember(e.target.checked)} disabled={pending} />}
        {error && <Note tone="danger" compact>{error}</Note>}
        <AuthActions>
          <Button type="submit" disabled={pending || !email.trim() || !password}>
            {t.submit}
          </Button>
          {secondaryActions}
        </AuthActions>
      </form>
      {providers && providers.length > 0 && (
        <div className="flex flex-col gap-4">
          <AuthDivider label={t.or} />
          <ProviderButtons providers={providers} />
        </div>
      )}
    </div>
  );
}
