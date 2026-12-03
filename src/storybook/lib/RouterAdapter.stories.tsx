import { useState, type MouseEvent } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { BookOpen, Bell, Home, Settings, Wallet } from 'lucide-react';
import { SidebarNavLink } from '../../molecules/SidebarNavLink';
import { NavTabs } from '../../molecules/TabBar';
import { IconLink } from '../../atoms/IconLink';
import { ListRow } from '../../molecules/ListRow';
import { Breadcrumbs } from '../../molecules/BreadcrumbNav';
import { Frame } from '../../molecules/SectionCard';
import { newBadgeDecorator } from './newBadge';
import { MemoryRouterStory, RouteContent } from './MemoryRouterStory';

const meta = {
  title: 'Lib/RouterAdapter',
  decorators: [newBadgeDecorator('Lib/RouterAdapter')],
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

// The same app chrome in every story: sidebar, top-bar shortcuts, breadcrumbs, route tabs and rows.
const Screen = () => (
  <div className="flex w-full max-w-3xl gap-6 text-foreground">
    <nav aria-label="Main" className="flex w-52 shrink-0 flex-col gap-0.5">
      <SidebarNavLink href="/" end icon={Home}>Overview</SidebarNavLink>
      <SidebarNavLink href="/wallets" icon={Wallet}>
        Wallets <span className="ml-auto text-xs tabular-nums text-ds-gray-700">2</span>
      </SidebarNavLink>
      <SidebarNavLink href="/settings" icon={Settings}>Settings</SidebarNavLink>
      {/* Per-link `as`: an external page stays a plain anchor whatever the provider's `linkAs` is. */}
      <SidebarNavLink href="https://vercel.com/geist" as="a" icon={BookOpen}>Design docs</SidebarNavLink>
    </nav>
    <div className="flex min-w-0 flex-1 flex-col gap-4">
      <div className="flex items-center justify-between">
        <Breadcrumbs
          items={[{ label: 'Wallets', href: '/wallets' }, { label: 'Main card', href: '/wallets/1' }, { label: 'Rules' }]}
        />
        <div className="flex items-center gap-1">
          <IconLink href="/notifications" label="Notifications" icon={Bell} />
          <IconLink href="/settings" label="Settings" icon={Settings} />
        </div>
      </div>
      <NavTabs
        label="Wallet sections"
        className="px-0 sm:px-0"
        items={[
          { href: '/wallets/1', label: 'Overview', end: true },
          { href: '/wallets/1/rules', label: 'Rules' },
          { href: '/wallets/1/transactions', label: 'Transactions' },
        ]}
      />
      <RouteContent />
      <Frame>
        <ListRow icon={Wallet} title="Main card" subtitle="UAH · Monobank" href="/wallets/1/transactions" />
        <ListRow icon={Wallet} title="Savings" subtitle="USD" href="/wallets/2" />
      </Frame>
    </div>
  </div>
);

export const InMemory: Story = {
  name: 'in-memory provider (click around)',
  render: () => (
    <MemoryRouterStory initialPath="/wallets/1/rules" showPath>
      <Screen />
    </MemoryRouterStory>
  ),
};

// No provider: plain <a> and window.location. Clicks are stopped here so the Storybook frame stays put.
function FallbackDemo() {
  const [clicked, setClicked] = useState('—');
  const onClickCapture = (e: MouseEvent) => {
    const a = (e.target as HTMLElement).closest('a');
    if (!a) return;
    e.preventDefault();
    setClicked(a.getAttribute('href') ?? '');
  };
  return (
    <div className="flex flex-col gap-4" onClickCapture={onClickCapture}>
      <p className="text-[13px] text-muted-foreground">
        No provider: links are plain anchors (full page load), nothing is active because the path is the Storybook
        frame. Last click: <span className="font-mono text-foreground">{clicked}</span>
      </p>
      <Screen />
    </div>
  );
}

export const Fallback: Story = {
  name: 'fallback (no provider)',
  render: () => <FallbackDemo />,
};

export const ActiveOverride: Story = {
  name: 'explicit active',
  render: () => (
    <MemoryRouterStory initialPath="/wallets/1/import">
      <nav aria-label="Main" className="flex w-60 flex-col gap-0.5 text-foreground">
        <SidebarNavLink href="/" end icon={Home}>Overview</SidebarNavLink>
        {/* The import wizard lives under /wallets but belongs to Settings in this app's menu. */}
        <SidebarNavLink href="/wallets" active={false} icon={Wallet}>Wallets</SidebarNavLink>
        <SidebarNavLink href="/settings" active icon={Settings}>Settings</SidebarNavLink>
      </nav>
    </MemoryRouterStory>
  ),
};

export const Dark: Story = {
  name: 'dark',
  render: () => (
    <div className="dark bg-background p-4">
      <MemoryRouterStory initialPath="/wallets/1/rules" showPath>
        <Screen />
      </MemoryRouterStory>
    </div>
  ),
};
