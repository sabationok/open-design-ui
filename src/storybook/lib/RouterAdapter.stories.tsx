import { createContext, useContext, useState, type MouseEvent, type ReactNode } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { Bell, Home, Settings, Wallet } from 'lucide-react';
import { SidebarNavLink } from '../../molecules/SidebarNavLink';
import { NavTabs } from '../../molecules/TabBar';
import { IconLink } from '../../atoms/IconLink';
import { ListRow } from '../../molecules/ListRow';
import { Frame } from '../../molecules/SectionCard';
import { newBadgeDecorator } from './newBadge';
import {
  RouterAdapterProvider,
  resolvePathnameByUrl,
  type RouterAdapter,
  type RouterLinkProps,
} from '../../router/RouterAdapter';

const meta = {
  title: 'Lib/RouterAdapter',
  decorators: [newBadgeDecorator('Lib/RouterAdapter')],
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

// The same app chrome in every story: sidebar, top-bar shortcut, route tabs and a linked row.
const Screen = () => (
  <div className="flex w-full max-w-3xl gap-6 text-foreground">
    <nav aria-label="Main" className="flex w-52 shrink-0 flex-col gap-0.5">
      <SidebarNavLink href="/" end icon={Home}>Overview</SidebarNavLink>
      <SidebarNavLink href="/wallets" icon={Wallet}>Wallets</SidebarNavLink>
      <SidebarNavLink href="/settings" icon={Settings}>Settings</SidebarNavLink>
    </nav>
    <div className="flex min-w-0 flex-1 flex-col gap-4">
      <div className="flex justify-end">
        <IconLink href="/notifications" label="Notifications" icon={Bell} />
      </div>
      <NavTabs
        label="Wallet sections"
        items={[
          { href: '/wallets', label: 'All', end: true },
          { href: '/wallets/1', label: 'Main card' },
          { href: '/wallets/2', label: 'Savings' },
        ]}
      />
      <Frame>
        <ListRow icon={Wallet} title="Main card" subtitle="UAH · Monobank" href="/wallets/1" />
        <ListRow icon={Wallet} title="Savings" subtitle="USD" href="/wallets/2" />
      </Frame>
    </div>
  </div>
);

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
        No router adapter: links are plain anchors (full page load), nothing is active because the path is the Storybook
        frame. Last click: <span className="font-mono text-foreground">{clicked}</span>
      </p>
      <Screen />
    </div>
  );
}

export const Fallback: Story = {
  name: 'fallback (no router)',
  render: () => <FallbackDemo />,
};

// An app's own router: any state that knows the path can back the seam.
const PathContext = createContext<{ path: string; go: (href: string) => void }>({ path: '/', go: () => {} });

function MemoryLink({ href, replace: _replace, state: _state, onClick, ...rest }: RouterLinkProps) {
  const { path, go } = useContext(PathContext);
  return (
    <a
      href={href}
      onClick={(e) => {
        onClick?.(e);
        if (e.defaultPrevented) return;
        e.preventDefault();
        go(resolvePathnameByUrl(href, path));
      }}
      {...rest}
    />
  );
}

const memoryAdapter: RouterAdapter = {
  Link: MemoryLink,
  usePathname: () => useContext(PathContext).path,
  useHash: () => '',
  useNavigate: () => useContext(PathContext).go,
  useResolvePathname: () => {
    const { path } = useContext(PathContext);
    return (href: string) => resolvePathnameByUrl(href, path);
  },
};

function CustomRouter({ children }: { children: ReactNode }) {
  const [path, setPath] = useState('/wallets/1');
  return (
    <PathContext.Provider value={{ path, go: setPath }}>
      <RouterAdapterProvider adapter={memoryAdapter}>
        <div className="flex flex-col gap-4">
          <p className="text-[13px] text-muted-foreground">
            Custom adapter. Path: <span className="font-mono text-foreground">{path}</span>
          </p>
          {children}
        </div>
      </RouterAdapterProvider>
    </PathContext.Provider>
  );
}

export const CustomAdapter: Story = {
  name: 'custom adapter (active state)',
  render: () => (
    <CustomRouter>
      <Screen />
    </CustomRouter>
  ),
};

export const Dark: Story = {
  name: 'dark',
  render: () => (
    <div className="dark bg-background p-4">
      <CustomRouter>
        <Screen />
      </CustomRouter>
    </div>
  ),
};
