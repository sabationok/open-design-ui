import type { Meta, StoryObj } from '@storybook/react-vite';
import { FolderOpen } from 'lucide-react';
import { DESKTOP, PHONE } from '../lib/viewports';
import { ErrorScreen } from '../../patterns/states/ErrorScreen';
import { EmptyState } from '../../molecules/EmptyState';
import { DialogProvider, useDialogs } from '../../molecules/DialogProvider';
import { Button } from '../../components/ui/button';

const meta = {
  title: 'Patterns/States',
  parameters: { layout: 'fullscreen' },
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

function States() {
  return (
    <div className="flex flex-col gap-6 p-4 sm:p-6">
      <EmptyState icon={FolderOpen} title="No projects yet" description="Projects you create show up here." action={<Button>New project</Button>} />
      <EmptyState variant="dashed" title="Not ready yet" description="This page arrives with the next release." />
      <ErrorScreen title="Page not found" description="The link may be old, or the page was moved." action={<Button variant="outline">Go home</Button>} />
    </div>
  );
}

export const StatesPhone: Story = { name: 'Empty · not ready · error · phone', globals: PHONE, render: () => <States /> };
export const StatesDesktop: Story = { name: 'Empty · not ready · error · desktop', globals: DESKTOP, render: () => <States /> };
export const ErrorFull: Story = {
  name: 'Error screen · full',
  render: () => <ErrorScreen fullScreen title="Something went wrong" description="Try again in a minute." action={<Button>Try again</Button>} />,
};

function ConfirmDemo() {
  const { confirm } = useDialogs();
  return (
    <div className="flex flex-wrap gap-2 p-6">
      <Button
        variant="destructive"
        onClick={() =>
          void confirm({
            title: 'Sign out of all devices?',
            description: 'You will need to sign in again on each of them.',
            confirmLabel: 'Sign out everywhere',
            variant: 'destructive',
          })
        }
      >
        Sign out everywhere
      </Button>
    </div>
  );
}

const confirmRender = () => (
  <DialogProvider>
    <ConfirmDemo />
  </DialogProvider>
);
export const ConfirmPhone: Story = { name: 'Confirm · phone (bottom sheet)', globals: PHONE, render: confirmRender };
export const ConfirmDesktop: Story = { name: 'Confirm · desktop (dialog)', globals: DESKTOP, render: confirmRender };

export const Dark: Story = {
  name: 'dark',
  render: () => (
    <div className="dark min-h-dvh bg-background text-foreground">
      <States />
    </div>
  ),
};
