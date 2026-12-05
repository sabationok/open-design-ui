import type { Meta, StoryObj } from '@storybook/react-vite';
import { MemoryRouterStory } from '../lib/MemoryRouterStory';
import { DESKTOP, PHONE } from '../lib/viewports';
import { Page } from '../../molecules/PageHeader';
import { Switch } from '../../components/ui/switch';
import { Badge } from '../../atoms/Badge';
import { SettingsOverview, OverviewCard, OverviewRow } from '../../patterns/settings/SettingsOverview';

const meta = {
  title: 'Patterns/Settings',
  parameters: { layout: 'fullscreen' },
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

function Overview({ cards = 5 }: { cards?: number }) {
  const all = [
    <OverviewCard key="p" title="Profile" href="/profile">
      <OverviewRow label="Name" value="Alex Doe" />
      <OverviewRow label="Email" hint="Verified" value="you@example.com" />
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
      <OverviewRow label="Calendar" value="Full access" />
      <OverviewRow label="Analytics" value="Read only" />
    </OverviewCard>,
    <OverviewCard key="n" title="Notifications" href="/notifications">
      <OverviewRow label="Sign-in alerts" value={<Switch checked onCheckedChange={() => {}} aria-label="Sign-in alerts" />} />
      <OverviewRow label="Product news" value={<Switch onCheckedChange={() => {}} aria-label="Product news" />} />
    </OverviewCard>,
  ];
  return (
    <MemoryRouterStory>
      <Page title="Settings" description="Your account and where it is used" hint="Changes here apply to every device you use." width="lg">
        <SettingsOverview>{all.slice(0, cards)}</SettingsOverview>
      </Page>
    </MemoryRouterStory>
  );
}

export const OverviewPhone: Story = { name: 'Overview · phone', globals: PHONE, render: () => <Overview /> };
export const OverviewDesktop: Story = { name: 'Overview · desktop (5 cards, no holes)', globals: DESKTOP, render: () => <Overview /> };
export const OverviewFour: Story = { name: 'Overview · desktop (4 cards)', globals: DESKTOP, render: () => <Overview cards={4} /> };

export const Dark: Story = {
  name: 'dark',
  render: () => (
    <div className="dark bg-background text-foreground">
      <Overview />
    </div>
  ),
};
