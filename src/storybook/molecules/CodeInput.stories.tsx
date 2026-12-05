import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { CodeInput } from '../../molecules/CodeInput';

const meta = { title: 'Molecules/CodeInput' } satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;

function Demo({ invalid, mode }: { invalid?: boolean; mode?: 'numeric' | 'alphanumeric' }) {
  const [v, setV] = useState('');
  const [done, setDone] = useState('');
  return (
    <div className="flex flex-col items-start gap-3">
      <CodeInput value={v} onChange={setV} onComplete={setDone} invalid={invalid} mode={mode} />
      <span className="text-caption text-muted-foreground">{done ? `Completed: ${done}` : 'Type, paste or autofill a code'}</span>
    </div>
  );
}

export const Default: Story = { render: () => <Demo /> };
export const Invalid: Story = { render: () => <Demo invalid /> };
export const Alphanumeric: Story = { render: () => <Demo mode="alphanumeric" /> };
export const Dark: Story = { name: 'dark', render: () => <div className="dark bg-background p-4 text-foreground"><Demo /></div> };
