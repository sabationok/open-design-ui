import type { Meta, StoryObj } from '@storybook/react-vite';
import { MemoryRouterStory } from '../lib/MemoryRouterStory';
import { Home, Settings, Wallet } from 'lucide-react';
import { AppShell } from '../../molecules/AppShell';
import { SidebarNavLink } from '../../molecules/SidebarNavLink';
import { Page } from '../../molecules/PageHeader';
import { Section } from '../../molecules/SectionCard';

const meta = {
  title: 'Molecules/AppShell',
  parameters: { layout: 'fullscreen' },
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

const Sidebar = () => (
  <nav aria-label="Main" className="flex flex-col gap-0.5 p-3">
    <div className="mb-3 px-2.5 text-sm font-semibold text-foreground">Fintrack</div>
    <SidebarNavLink href="/" end icon={Home}>Overview</SidebarNavLink>
    <SidebarNavLink href="/wallets" icon={Wallet}>Wallets</SidebarNavLink>
    <SidebarNavLink href="/settings" icon={Settings}>Settings</SidebarNavLink>
  </nav>
);

export const Default: Story = {
  name: 'AppShell (resize below md for the drawer)',
  render: () => (
    <MemoryRouterStory>
      <AppShell sidebar={<Sidebar />} brand="Fintrack">
        <Page title="Overview" description="Last 30 days">
          <Section title="Accounts" framed>
            <div className="px-4 py-3 text-sm text-foreground">Main card</div>
            <div className="px-4 py-3 text-sm text-foreground">Savings</div>
          </Section>
        </Page>
      </AppShell>
    </MemoryRouterStory>
  ),
};

export const Dark: Story = {
  name: 'dark',
  render: (args, ctx) => <div className="dark bg-background p-4 text-foreground h-[480px]">{Default.render!(args, ctx)}</div>,
};
