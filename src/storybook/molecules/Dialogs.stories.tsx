import { useEffect, useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { DialogProvider, useDialogs } from '../../molecules/DialogProvider';
import { Button } from '../../components/ui/button';

const meta = {
  title: 'Molecules/Dialogs',
  decorators: [
    (Story) => (
      <DialogProvider>
        <Story />
      </DialogProvider>
    ),
  ],
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

function DialogsDemo() {
  const { alert, confirm, prompt } = useDialogs();
  const [result, setResult] = useState('—');

  return (
    <div className="flex flex-col gap-4">
      <span className="font-mono text-[12px] text-muted-foreground">{result}</span>
      <div className="flex flex-wrap items-center gap-3">
        <Button
          variant="outline"
          onClick={async () => {
            await alert({ title: 'Saved', description: 'Your changes have been saved.' });
            setResult('alert dismissed');
          }}
        >
          Show alert
        </Button>
        <Button
          variant="outline"
          onClick={async () => {
            const ok = await confirm({
              title: 'Discard changes?',
              description: 'Unsaved changes will be lost.',
            });
            setResult(`confirm → ${ok}`);
          }}
        >
          Show confirm
        </Button>
        <Button
          variant="destructive"
          onClick={async () => {
            const ok = await confirm({
              title: 'Delete destination?',
              description: 'This action cannot be undone. Type DELETE and press Enter (spaces around it are ignored).',
              variant: 'destructive',
              confirmText: 'DELETE',
              confirmLabel: 'Delete',
            });
            setResult(`confirm (destructive) → ${ok}`);
          }}
        >
          Show destructive confirm
        </Button>
        <Button
          variant="outline"
          onClick={async () => {
            const value = await prompt({
              title: 'Rename panel',
              label: 'Panel title',
              defaultValue: 'Stripe deliveries',
            });
            setResult(`prompt → ${value === null ? 'null' : `"${value}"`}`);
          }}
        >
          Show prompt
        </Button>
      </div>
    </div>
  );
}

export const AllDialogs: Story = {
  render: () => <DialogsDemo />,
};

// Dialogs portal to <body>, so the dark class goes on <html> while the story is open.
function DarkRoot({ children }: { children: React.ReactNode }) {
  useEffect(() => {
    document.documentElement.classList.add('dark');
    return () => document.documentElement.classList.remove('dark');
  }, []);
  return <div className="bg-background p-4 text-foreground">{children}</div>;
}

export const Dark: Story = {
  name: 'dark',
  render: () => (
    <DarkRoot>
      <DialogsDemo />
    </DarkRoot>
  ),
};
