import type { Meta, StoryObj } from '@storybook/react-vite';
import { RouterStory } from '../lib/RouterStory';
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
    <RouterStory>
      <Breadcrumbs items={ITEMS} />
    </RouterStory>
  ),
};

export const ChevronSeparator: Story = {
  name: 'custom separator',
  render: () => (
    <RouterStory>
      <Breadcrumbs items={ITEMS} separator={<ChevronRight />} />
    </RouterStory>
  ),
};

export const Dark: Story = {
  name: 'dark',
  render: () => (
    <RouterStory>
      <div className="dark bg-background p-4">
        <Breadcrumbs items={ITEMS} />
      </div>
    </RouterStory>
  ),
};
