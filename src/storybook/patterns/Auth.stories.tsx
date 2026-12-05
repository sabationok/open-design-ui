import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { Github } from 'lucide-react';
import { MemoryRouterStory } from '../lib/MemoryRouterStory';
import { DESKTOP, PHONE } from '../lib/viewports';
import { AuthCard, AuthFooterLine, AuthScreen } from '../../patterns/auth/AuthLayout';
import { SignInForm } from '../../patterns/auth/SignInForm';
import { VerifyCodeForm } from '../../patterns/auth/VerifyCodeForm';

const meta = {
  title: 'Patterns/Auth',
  parameters: { layout: 'fullscreen' },
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

const Brand = () => <span className="text-lg font-semibold tracking-tight text-foreground">Acme</span>;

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
        <AuthCard title="Sign in" subtitle="Use your Acme account">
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
          No account yet? <a href="/sign-up">Create one</a>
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
      <AuthCard title="Check your email" subtitle="We sent a 6-digit code to you@example.com">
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

export const Dark: Story = {
  name: 'dark',
  render: () => (
    <div className="dark">
      <SignInDemo />
    </div>
  ),
};
