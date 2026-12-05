import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { Github } from 'lucide-react';
import { MemoryRouterStory } from '../lib/MemoryRouterStory';
import { DESKTOP, PHONE } from '../lib/viewports';
import { AuthCard, AuthFooterLine, AuthScreen } from '../../patterns/auth/AuthLayout';
import { SignInForm } from '../../patterns/auth/SignInForm';
import { VerifyCodeForm } from '../../patterns/auth/VerifyCodeForm';
import { AccountChooser } from '../../patterns/AccountChooser';
import { DialogProvider } from '../../molecules/DialogProvider';

const meta = {
  title: 'Patterns/Auth',
  parameters: { layout: 'fullscreen' },
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

const Brand = () => <span className="text-lg font-semibold tracking-tight text-foreground">Mia ID</span>;

const providers = [
  { id: 'google', label: 'Google', onClick: () => {} },
  { id: 'github', label: 'GitHub', icon: Github, onClick: () => {} },
  { id: 'apple', label: 'Apple', onClick: () => {} },
];

function SignInDemo({ withError }: { withError?: boolean }) {
  const [pending, setPending] = useState(false);
  return (
    <MemoryRouterStory>
      <AuthScreen brand={<Brand />}>
        <AuthCard title="Sign in" subtitle="Use your Mia ID to continue to Fintrack">
          <SignInForm
            remember
            forgotHref="/forgot"
            providers={providers}
            pending={pending}
            error={withError ? 'Wrong email or password.' : undefined}
            onSubmit={() => {
              setPending(true);
              setTimeout(() => setPending(false), 800);
            }}
          />
        </AuthCard>
        <AuthFooterLine>
          No Mia ID yet? <a href="/sign-up">Create one</a>
        </AuthFooterLine>
      </AuthScreen>
    </MemoryRouterStory>
  );
}

export const SignInPhone: Story = { name: 'Sign in · phone', globals: PHONE, render: () => <SignInDemo /> };
export const SignInDesktop: Story = { name: 'Sign in · desktop', globals: DESKTOP, render: () => <SignInDemo /> };
export const SignInError: Story = { name: 'Sign in · error', render: () => <SignInDemo withError /> };

function VerifyDemo() {
  const [error, setError] = useState<string>();
  return (
    <AuthScreen brand={<Brand />}>
      <AuthCard title="Check your email" subtitle="We sent a 6-digit code to anna@example.com">
        <VerifyCodeForm
          error={error}
          onSubmit={(code) => setError(code === '123456' ? undefined : 'That code is not right. Try again.')}
          onResend={() => setError(undefined)}
          resendAfter={42}
          onChangeTarget={() => {}}
        />
      </AuthCard>
    </AuthScreen>
  );
}

export const VerifyPhone: Story = { name: 'Verify code · phone', globals: PHONE, render: () => <VerifyDemo /> };
export const VerifyDesktop: Story = { name: 'Verify code · desktop', globals: DESKTOP, render: () => <VerifyDemo /> };

const accounts = [
  { id: '1', name: 'Anna Kovalenko', email: 'anna.kovalenko@example.com', status: { label: 'Signed in', tone: 'success' as const } },
  { id: '2', name: 'Anna (work)', email: 'a.kovalenko@company-with-a-long-domain.example', status: { label: 'Expired', tone: 'warning' as const } },
];

function ChooserDemo() {
  return (
    <MemoryRouterStory>
      <DialogProvider>
        <AuthScreen brand={<Brand />}>
          <AuthCard title="Choose an account" subtitle="to continue to Fintrack">
            <AccountChooser
              accounts={accounts}
              onPick={() => {}}
              onAdd={() => {}}
              menu={() => [{ label: 'Sign out', onSelect: () => {} }, { label: 'Forget this account', danger: true, onSelect: () => {} }]}
              onSignOutAll={() => {}}
            />
          </AuthCard>
        </AuthScreen>
      </DialogProvider>
    </MemoryRouterStory>
  );
}

export const ChooserPhone: Story = { name: 'Account chooser · phone', globals: PHONE, render: () => <ChooserDemo /> };
export const ChooserDesktop: Story = { name: 'Account chooser · desktop', globals: DESKTOP, render: () => <ChooserDemo /> };

export const Dark: Story = {
  name: 'dark',
  render: () => (
    <div className="dark">
      <SignInDemo />
    </div>
  ),
};
