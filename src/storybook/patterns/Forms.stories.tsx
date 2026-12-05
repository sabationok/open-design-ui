import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { MemoryRouterStory } from '../lib/MemoryRouterStory';
import { DESKTOP, PHONE } from '../lib/viewports';
import { Page } from '../../molecules/PageHeader';
import { FormField } from '../../molecules/FormField';
import { DialogProvider } from '../../molecules/DialogProvider';
import { Input } from '../../components/ui/input';
import { Button } from '../../components/ui/button';
import { Checkbox } from '../../components/ui/checkbox';
import { FormCard, DangerZone } from '../../patterns/forms/FormCard';

const meta = {
  title: 'Patterns/Forms',
  parameters: { layout: 'fullscreen' },
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

function Forms() {
  const [name, setName] = useState('Alex Doe');
  const [consent, setConsent] = useState(true);
  return (
    <MemoryRouterStory>
      <DialogProvider>
        <Page title="Profile" description="How others see you">
          <FormCard
            title="Display name"
            description="Shown on your profile and in emails we send for you."
            footerHint="Up to 32 characters."
            onSubmit={() => {}}
            action={<Button type="submit" disabled={name === 'Alex Doe'}>Save</Button>}
          >
            <FormField label="Name">
              <Input value={name} onChange={(e) => setName(e.target.value)} maxLength={32} />
            </FormField>
          </FormCard>
          <FormCard title="Emails" description="What we send besides security alerts." action={<Button>Save</Button>}>
            <Checkbox
              label="Product updates"
              description="About once a month. Unsubscribe at any time."
              checked={consent}
              onChange={(e) => setConsent(e.target.checked)}
            />
          </FormCard>
          <DangerZone
            title="Delete account"
            description="Removes your account and all its data. This cannot be undone."
            actionLabel="Delete account"
            confirm={{
              title: 'Delete your account?',
              description: 'Your profile, devices and app access are removed for good.',
              confirmText: 'you@example.com',
            }}
            onConfirm={() => {}}
          />
        </Page>
      </DialogProvider>
    </MemoryRouterStory>
  );
}

export const FormsPhone: Story = { name: 'Form card + danger zone · phone', globals: PHONE, render: () => <Forms /> };
export const FormsDesktop: Story = { name: 'Form card + danger zone · desktop', globals: DESKTOP, render: () => <Forms /> };

export const Dark: Story = {
  name: 'dark',
  render: () => (
    <div className="dark bg-background text-foreground">
      <Forms />
    </div>
  ),
};
