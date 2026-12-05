import type { Meta, StoryObj } from '@storybook/react-vite';
import { MemoryRouterStory } from '../lib/MemoryRouterStory';
import { Bell, Search, Settings } from 'lucide-react';
import { IconLink } from '../../atoms/IconLink';

const meta = {
  title: 'Atoms/IconLink',
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

const Bar = () => (
  <div className="flex items-center gap-1">
    <IconLink href="/search" label="Search" icon={Search} />
    <IconLink href="/notifications" label="Notifications" icon={Bell} />
    <IconLink href="/settings" label="Settings" icon={Settings} />
  </div>
);

export const TopBar: Story = {
  name: 'top bar (settings route open)',
  render: () => (
    <MemoryRouterStory initialPath="/settings">
      <Bar />
    </MemoryRouterStory>
  ),
};

export const Sizes: Story = {
  name: 'sizes (xs / sm / md / lg)',
  render: () => (
    <MemoryRouterStory initialPath="/">
      <div className="flex items-center gap-2">
        <IconLink size="xs" href="/a" label="Settings" icon={Settings} />
        <IconLink size="sm" href="/b" label="Settings" icon={Settings} />
        <IconLink size="md" href="/c" label="Settings" icon={Settings} />
        <IconLink size="lg" href="/d" label="Settings" icon={Settings} />
      </div>
    </MemoryRouterStory>
  ),
};

export const Dark: Story = {
  name: 'dark',
  render: () => (
    <MemoryRouterStory initialPath="/settings">
      <div className="dark bg-background p-4">
        <Bar />
      </div>
    </MemoryRouterStory>
  ),
};
