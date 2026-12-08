import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { Button } from '../../components/ui/button';
import { Select } from '../../components/ui/select';
import { usePhone, useUIConfig, type Presentation } from '../../config';
import { CtxMenu, DropdownMenu, type MenuItem } from '../../molecules/Menu';
import { OptionsMenu } from '../../molecules/OptionsMenu';
import { FilterSelect } from '../../molecules/FilterSelect';
import { QueueSelect } from '../../molecules/QueueSelect';
import { SearchSelect } from '../../molecules/SearchSelect';
import { DESKTOP, PHONE } from '../lib/viewports';

const meta = { title: 'Foundations/Presentation' } satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;

const options = [
  { value: 'inbox', label: 'Inbox' },
  { value: 'review', label: 'Review' },
  { value: 'done', label: 'Done' },
];
const queueOptions = options.map(({ value, label }) => ({ id: value, name: label }));

function MenuExamples({ presentation }: { presentation?: Presentation }) {
  const [pinned, setPinned] = useState(false);
  const [sort, setSort] = useState('newest');
  const [message, setMessage] = useState('');
  const items: MenuItem[] = [
    { label: 'Duplicate', onSelect: () => setMessage('Duplicated') },
    { label: 'Publish', disabled: true },
    { kind: 'separator' },
    { kind: 'label', label: 'View' },
    { kind: 'check', label: 'Pinned', checked: pinned, onChange: setPinned },
    { kind: 'sub', label: 'Sort', items: [
      { kind: 'radio', value: sort, options: [
        { value: 'newest', label: 'Newest' },
        { value: 'oldest', label: 'Oldest' },
      ], onChange: setSort },
      { kind: 'sub', label: 'More', items: [
        { label: 'Reset sort', onSelect: () => setSort('newest') },
      ] },
    ] },
  ];
  return (
    <div className="flex flex-wrap items-center gap-field">
      <DropdownMenu items={items} presentation={presentation} trigger={<Button variant="outline">Actions</Button>} />
      <OptionsMenu items={[{ key: 'pinned', label: 'Pinned', checked: pinned, onChange: setPinned }]} presentation={presentation} />
      <CtxMenu items={items} presentation={presentation}>
        <Button type="button" variant="outline">Right click or hold</Button>
      </CtxMenu>
      <output className="text-caption">{message}</output>
    </div>
  );
}

function SelectExamples({ presentation }: { presentation: Presentation }) {
  const [status, setStatus] = useState('inbox');
  const [filter, setFilter] = useState('inbox');
  const [search, setSearch] = useState('inbox');
  const [queue, setQueue] = useState(['inbox']);
  const children = options.map(({ value, label }) => <option key={value} value={value}>{label}</option>);
  return (
    <div className="grid gap-form sm:grid-cols-2">
      <label className="flex flex-col gap-field">
        Select
        <Select presentation={presentation} value={status} onChange={(event) => setStatus(event.currentTarget.value)}>
          {children}
        </Select>
      </label>
      <label className="flex flex-col items-start gap-field">
        FilterSelect
        <FilterSelect presentation={presentation} value={filter} onChange={(event) => setFilter(event.currentTarget.value)}>
          {children}
        </FilterSelect>
      </label>
      <QueueSelect label="QueueSelect" options={queueOptions} value={queue} onChange={setQueue} presentation={presentation} />
      {presentation !== 'native' && (
        <div className="flex flex-col items-start gap-field">
          <span>SearchSelect</span>
          <SearchSelect label="SearchSelect" options={options} value={search} onChange={setSearch} presentation={presentation} />
        </div>
      )}
    </div>
  );
}

function Gallery() {
  return (
    <div className="grid gap-stack p-card">
      {(['native', 'lib', 'sheet'] as const).map((presentation) => (
        <section key={presentation} className="grid gap-form rounded-xl border border-border p-card">
          <h2 className="font-semibold">{presentation}</h2>
          <MenuExamples presentation={presentation} />
          <SelectExamples presentation={presentation} />
        </section>
      ))}
    </div>
  );
}

function SettingsExample() {
  const width = usePhone() ? 'phone' : 'desktop';
  const { presentation, setPresentation, resetPresentation } = useUIConfig();
  return (
    <div className="grid max-w-lg gap-form p-card">
      <label className="flex flex-col gap-field">
        Actions menu on {width}
        <Select presentation="native" value={presentation.menu[width]} onChange={(event) =>
          setPresentation('menu', { [width]: event.currentTarget.value as Presentation })}>
          <option value="native">Browser picker</option>
          <option value="lib">Library popover</option>
          <option value="sheet">Bottom sheet</option>
        </Select>
      </label>
      <div><Button variant="outline" onClick={() => resetPresentation('menu')}>Reset menu preference</Button></div>
      <MenuExamples />
    </div>
  );
}

export const Desktop: Story = { globals: DESKTOP, render: () => <Gallery /> };
export const Phone: Story = { globals: PHONE, render: () => <Gallery /> };
export const UserSettings: Story = { render: () => <SettingsExample /> };
