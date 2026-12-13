import type { Meta, StoryObj } from '@storybook/react';
import { expect, userEvent, within } from 'storybook/test';
import { Tabs } from './Tabs';

const meta: Meta<typeof Tabs.Root> = {
  title: 'Components/Tabs',
  component: Tabs.Root,
  tags: ['autodocs'],
};

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: () => (
    <Tabs.Root defaultValue="timeline">
      <Tabs.List aria-label="表示">
        <Tabs.Tab value="timeline">タイムライン</Tabs.Tab>
        <Tabs.Tab value="category">カテゴリー</Tabs.Tab>
        <Tabs.Tab value="json">JSON</Tabs.Tab>
      </Tabs.List>
      <Tabs.Panel value="timeline" keepMounted>
        タイムラインの内容
      </Tabs.Panel>
      <Tabs.Panel value="category" keepMounted>
        カテゴリーの内容
      </Tabs.Panel>
      <Tabs.Panel value="json" keepMounted>
        JSONの内容
      </Tabs.Panel>
    </Tabs.Root>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const timeline = canvas.getByText('タイムラインの内容');
    const category = canvas.getByText('カテゴリーの内容');
    await expect(category).not.toBeVisible();

    await userEvent.click(canvas.getByRole('tab', { name: 'タイムライン' }));
    await userEvent.keyboard('{ArrowRight}');
    await expect(canvas.getByRole('tab', { name: 'カテゴリー' })).toHaveFocus();
    await userEvent.keyboard('{Enter}');

    await expect(category).toBeVisible();
    await expect(timeline).not.toBeVisible();
    await expect(timeline).toHaveAttribute('hidden');
  },
};
