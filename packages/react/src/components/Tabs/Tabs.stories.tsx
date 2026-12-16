import type { Meta, StoryObj } from '@storybook/react';
import { expect, userEvent, within } from 'storybook/test';
import { stackStyle } from '../../storyHelpers';
import { Text } from '../Text';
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
    <Tabs.Root defaultValue="overview" style={stackStyle}>
      <Tabs.List aria-label="表示">
        <Tabs.Tab value="overview">概要</Tabs.Tab>
        <Tabs.Tab value="details">詳細</Tabs.Tab>
        <Tabs.Tab value="history">履歴</Tabs.Tab>
      </Tabs.List>
      <Tabs.Panel value="overview" keepMounted>
        <Text>概要のパネルです。</Text>
      </Tabs.Panel>
      <Tabs.Panel value="details" keepMounted>
        <Text>詳細のパネルです。</Text>
      </Tabs.Panel>
      <Tabs.Panel value="history" keepMounted>
        <Text>履歴のパネルです。</Text>
      </Tabs.Panel>
    </Tabs.Root>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const overview = canvas.getByText('概要のパネルです。');
    const details = canvas.getByText('詳細のパネルです。');
    await expect(details).not.toBeVisible();

    await userEvent.click(canvas.getByRole('tab', { name: '概要' }));
    await userEvent.keyboard('{ArrowRight}');
    await expect(canvas.getByRole('tab', { name: '詳細' })).toHaveFocus();
    await userEvent.keyboard('{Enter}');

    await expect(details).toBeVisible();
    await expect(overview).not.toBeVisible();
    await expect(overview.closest('[role="tabpanel"]')).toHaveAttribute('hidden');
  },
};
