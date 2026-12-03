import type { Meta, StoryObj } from '@storybook/react-vite';
import { MemoryRouterStory, RouteContent } from '../lib/MemoryRouterStory';
import { Home, Wallet, Lock } from 'lucide-react';
import { NavTabs } from '../../molecules/TabBar';
import { SidebarNavLink } from '../../molecules/SidebarNavLink';

const meta = {
  title: 'Molecules/NavTabs',
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

export const RouteTabs: Story = {
  name: 'NavTabs (route-driven)',
  render: () => (
    <MemoryRouterStory initialPath="/wallet/1/transactions">
      <div className="w-full max-w-xl">
        <NavTabs
          label="Wallet sections"
          items={[
            { href: '/wallet/1', label: 'Overview', end: true },
            { href: '/wallet/1/transactions', label: 'Transactions' },
            { href: '/wallet/1/rules', label: 'Rules' },
            { href: '/wallet/1/settings', label: 'Settings' },
          ]}
        />
        <RouteContent />
      </div>
    </MemoryRouterStory>
  ),
};

export const SidebarLinks: Story = {
  name: 'SidebarNavLink / NavItem (icon optional, disabled)',
  render: () => (
    <MemoryRouterStory initialPath="/">
      <nav aria-label="Main" className="flex w-60 flex-col gap-0.5">
        <SidebarNavLink href="/" end icon={Home}>Overview</SidebarNavLink>
        <SidebarNavLink href="/wallets" icon={Wallet}>
          Wallets <span className="ml-auto text-xs tabular-nums text-ds-gray-700">3</span>
        </SidebarNavLink>
        <SidebarNavLink href="/no-icon">No icon</SidebarNavLink>
        <SidebarNavLink href="/locked" icon={Lock} disabled>Disabled</SidebarNavLink>
      </nav>
    </MemoryRouterStory>
  ),
};

export const Dark: Story = {
  name: 'dark',
  render: (args, ctx) => <div className="dark bg-background p-4 text-foreground">{RouteTabs.render!(args, ctx)}</div>,
};
