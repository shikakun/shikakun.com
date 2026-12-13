import type { Meta, StoryObj } from '@storybook/react';
import { FormattedDate } from './FormattedDate';

const meta: Meta<typeof FormattedDate> = {
  component: FormattedDate,
  title: 'Components/FormattedDate',
  tags: ['autodocs'],
  argTypes: {
    date: {
      control: 'text',
    },
    format: {
      control: 'inline-radio',
      options: ['english', 'numeric'],
    },
    precision: {
      control: 'inline-radio',
      options: ['year', 'month', 'day'],
    },
  },
};

export default meta;

type Story = StoryObj<typeof FormattedDate>;

export const Default: Story = {
  args: {
    date: '2026-04-23 15:06',
  },
};

export const YearOnly: Story = {
  args: {
    date: '2026',
  },
};
YearOnly.storyName = 'YYYY';

export const YearAndMonth: Story = {
  args: {
    date: '2026-04',
  },
};
YearAndMonth.storyName = 'YYYY-MM';

export const FullDate: Story = {
  args: {
    date: '2026-04-23',
  },
};
FullDate.storyName = 'YYYY-MM-DD';

export const FullDateAndTime: Story = {
  args: {
    date: '2026-04-23 15:06',
  },
};
FullDateAndTime.storyName = 'YYYY-MM-DD HH:MM';

export const Period: Story = {
  args: {
    date: '2024-04/2025-03',
  },
};
Period.storyName = '期間';

export const Numeric: Story = {
  args: {
    date: '2026-04-03',
    format: 'numeric',
  },
};
Numeric.storyName = '数字の表記';

export const NumericPeriod: Story = {
  args: {
    date: '2024-04/2025-03',
    format: 'numeric',
  },
};
NumericPeriod.storyName = '数字の表記の期間';

export const Precision: Story = {
  args: {
    date: '2026-04-03',
    format: 'numeric',
    precision: 'month',
  },
};
Precision.storyName = '細かさの指定';
