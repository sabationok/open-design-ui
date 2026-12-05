import type { Meta, StoryObj } from '@storybook/react-vite';
import { Avatar } from '../../atoms/Avatar';

const meta = { title: 'Atoms/Avatar' } satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;

const people = ['Anna Kovalenko', 'Bohdan', 'cat@example.com', 'Dmytro', 'Олена', 'Іван Франко'];

const Grid = () => (
  <div className="flex flex-col gap-3">
    {(['sm', 'md', 'lg'] as const).map((size) => (
      <div key={size} className="flex items-center gap-2">
        {people.map((p) => <Avatar key={p} text={p} size={size} />)}
      </div>
    ))}
  </div>
);

export const Sizes: Story = { name: 'sizes and tones', render: () => <Grid /> };
export const Dark: Story = { name: 'dark', render: () => <div className="dark bg-background p-4"><Grid /></div> };
