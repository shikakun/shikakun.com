import type { Meta, StoryObj } from '@storybook/react';
import { expect, userEvent, waitFor, within } from 'storybook/test';
import { OverflowNavigation } from './OverflowNavigation';

const meta: Meta<typeof OverflowNavigation> = {
  title: 'Components/OverflowNavigation',
  component: OverflowNavigation,
  tags: ['autodocs'],
};

export default meta;
type Story = StoryObj<typeof meta>;

const items = [
  { href: '/', label: 'Home', isCurrent: true },
  { href: '/poetry', label: 'Poetry' },
  { href: '/blog', label: 'Blog' },
  { href: '/projects', label: 'Projects' },
  { href: '/about', label: 'About' },
];

export const Default: Story = {
  args: { items },
};

export const Narrow: Story = {
  args: { items },
  decorators: [
    (Story) => (
      <div style={{ width: 200 }}>
        <Story />
      </div>
    ),
  ],
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const trigger = await canvas.findByRole('button', { name: 'もっと見る' });
    await expect(canvas.getAllByRole('link').length).toBeLessThan(items.length);
    await expect(canvas.queryByRole('link', { name: 'About' })).toBeNull();

    await userEvent.click(trigger);
    const hiddenLink = await canvas.findByRole('link', { name: 'About' });
    await waitFor(() => expect(hiddenLink).toBeVisible());
  },
};

export const VeryNarrow: Story = {
  args: { items },
  decorators: [
    (Story) => (
      <div style={{ width: 60 }}>
        <Story />
      </div>
    ),
  ],
};
