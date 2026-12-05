import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { Copy, Pencil, Trash2 } from 'lucide-react';
import { PHONE } from '../lib/viewports';
import { ActionSheet } from '../../molecules/ActionSheet';
import { Button } from '../../components/ui/button';

const meta = { title: 'Molecules/ActionSheet' } satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;

function Demo() {
  const [open, setOpen] = useState(true);
  return (
    <>
      <Button variant="outline" onClick={() => setOpen(true)}>Open actions</Button>
      <ActionSheet
        open={open}
        onClose={() => setOpen(false)}
        title="Production key"
        description="Created 12 Nov"
        actions={[
          { label: 'Rename', icon: Pencil, onSelect: () => {} },
          { label: 'Copy ID', icon: Copy, onSelect: () => {} },
          { label: 'Revoke', icon: Trash2, danger: true, onSelect: () => {} },
        ]}
      />
    </>
  );
}

export const Phone: Story = { name: 'phone (bottom sheet)', globals: PHONE, render: () => <Demo /> };
export const Desktop: Story = { name: 'desktop (small dialog)', render: () => <Demo /> };
export const Dark: Story = { name: 'dark', globals: PHONE, render: () => <div className="dark"><Demo /></div> };
