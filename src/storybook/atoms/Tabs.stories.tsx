import type { Meta, StoryObj } from '@storybook/react-vite';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../../components/ui/tabs';

const meta = {
  title: 'Atoms/Tabs',
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

/** Segmented tabs (Radix): the list holds the step (default `sm`), the triggers read it. */
export const Default: Story = {
  render: () => (
    <Tabs defaultValue="account">
      <TabsList>
        <TabsTrigger value="account">Account</TabsTrigger>
        <TabsTrigger value="password">Password</TabsTrigger>
      </TabsList>
      <TabsContent value="account" className="pt-3 text-sm">
        Account settings.
      </TabsContent>
      <TabsContent value="password" className="pt-3 text-sm">
        Password settings.
      </TabsContent>
    </Tabs>
  ),
};
