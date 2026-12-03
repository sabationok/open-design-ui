import type { Meta, StoryObj } from '@storybook/react-vite';
import { MemoryRouterStory } from '../lib/MemoryRouterStory';
import { ChevronRight } from 'lucide-react';
import { Breadcrumbs } from '../../molecules/BreadcrumbNav';

const meta = {
  title: 'Molecules/Breadcrumbs',
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

const ITEMS = [
  { label: 'Imports', href: '/imports' },
  { label: 'March statement', href: '/imports/42' },
  { label: 'Rules' },
];

export const Default: Story = {
  render: () => (
    <MemoryRouterStory>
      <Breadcrumbs items={ITEMS} />
    </MemoryRouterStory>
  ),
};

export const ChevronSeparator: Story = {
  name: 'custom separator',
  render: () => (
    <MemoryRouterStory>
      <Breadcrumbs items={ITEMS} separator={<ChevronRight />} />
    </MemoryRouterStory>
  ),
};

export const Dark: Story = {
  name: 'dark',
  render: () => (
    <MemoryRouterStory>
      <div className="dark bg-background p-4">
        <Breadcrumbs items={ITEMS} />
      </div>
    </MemoryRouterStory>
  ),
};
