import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { Pencil, Trash2, KeyRound } from 'lucide-react';
import { MemoryRouterStory } from '../lib/MemoryRouterStory';
import { DESKTOP, PHONE } from '../lib/viewports';
import { Page } from '../../molecules/PageHeader';
import { Frame } from '../../molecules/SectionCard';
import { ListRow } from '../../molecules/ListRow';
import { FormField } from '../../molecules/FormField';
import { DialogProvider } from '../../molecules/DialogProvider';
import { Input } from '../../components/ui/input';
import { Button } from '../../components/ui/button';
import { Checkbox } from '../../components/ui/checkbox';
import { Switch } from '../../components/ui/switch';
import { Badge } from '../../atoms/Badge';
import { SettingsOverview, OverviewCard, OverviewRow } from '../../patterns/SettingsOverview';
import { FormCard, DangerZone } from '../../patterns/FormCard';
import { RowActions } from '../../patterns/RowActions';

const meta = {
  title: 'Patterns/Settings',
  parameters: { layout: 'fullscreen' },
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

function Overview({ cards = 5 }: { cards?: number }) {
  const all = [
    <OverviewCard key="p" title="Profile" href="/profile">
      <OverviewRow label="Name" value="Anna Kovalenko" />
      <OverviewRow label="Email" hint="Verified" value="anna@example.com" />
    </OverviewCard>,
    <OverviewCard key="s" title="Security" href="/security">
      <OverviewRow label="Password" hint="Changed 3 months ago" />
      <OverviewRow label="Two-step sign in" value={<Badge size="sm" tone="success">On</Badge>} />
    </OverviewCard>,
    <OverviewCard key="d" title="Devices" href="/devices">
      <OverviewRow label="This Mac" hint="Active now" />
      <OverviewRow label="iPhone" hint="2 days ago" />
    </OverviewCard>,
    <OverviewCard key="a" title="Connected apps" href="/apps">
      <OverviewRow label="Fintrack" value="Full access" />
      <OverviewRow label="Webhooxy" value="Read only" />
    </OverviewCard>,
    <OverviewCard key="n" title="Notifications" href="/notifications">
      <OverviewRow label="Sign-in alerts" value={<Switch checked onCheckedChange={() => {}} aria-label="Sign-in alerts" />} />
      <OverviewRow label="Product news" value={<Switch onCheckedChange={() => {}} aria-label="Product news" />} />
    </OverviewCard>,
  ];
  return (
    <MemoryRouterStory>
      <Page title="Account" description="Your Mia ID and where it is used" hint="Changes here apply to every app you sign in to with Mia ID." width="lg">
        <SettingsOverview>{all.slice(0, cards)}</SettingsOverview>
      </Page>
    </MemoryRouterStory>
  );
}

export const OverviewPhone: Story = { name: 'Overview · phone', globals: PHONE, render: () => <Overview /> };
export const OverviewDesktop: Story = { name: 'Overview · desktop (5 cards, no holes)', globals: DESKTOP, render: () => <Overview /> };
export const OverviewFour: Story = { name: 'Overview · desktop (4 cards)', globals: DESKTOP, render: () => <Overview cards={4} /> };

function Forms() {
  const [name, setName] = useState('Anna Kovalenko');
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
            action={<Button type="submit" disabled={name === 'Anna Kovalenko'}>Save</Button>}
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
            description="Removes your Mia ID and signs you out of every connected app. This cannot be undone."
            actionLabel="Delete account"
            confirm={{
              title: 'Delete your account?',
              description: 'Your profile, devices and app access are removed for good.',
              confirmText: 'anna@example.com',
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

function Rows() {
  const keys = ['Production key', 'Staging key with a much longer name than usual', 'CI'];
  return (
    <MemoryRouterStory>
      <Page title="API keys" description="Keys that can call the API for you" actions={<Button>New key</Button>}>
        <Frame>
          {keys.map((k) => (
            <ListRow
              key={k}
              icon={KeyRound}
              title={k}
              subtitle="Created 12 Nov · last used today"
              trailing={<Badge size="sm" tone="success">Active</Badge>}
              actions={
                <RowActions
                  subject={k}
                  actions={[
                    { label: 'Rename', icon: Pencil, onSelect: () => {} },
                    { label: 'Revoke', icon: Trash2, danger: true, onSelect: () => {} },
                  ]}
                />
              }
            />
          ))}
        </Frame>
      </Page>
    </MemoryRouterStory>
  );
}

export const RowsPhone: Story = { name: 'List row with actions · phone (⋯ → sheet)', globals: PHONE, render: () => <Rows /> };
export const RowsDesktop: Story = { name: 'List row with actions · desktop', globals: DESKTOP, render: () => <Rows /> };

export const Dark: Story = {
  name: 'dark',
  render: () => (
    <div className="dark bg-background text-foreground">
      <Overview />
      <Forms />
    </div>
  ),
};
