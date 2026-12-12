import type { Meta, StoryObj } from '@storybook/react';
import type { ReactNode } from 'react';
import { LuChevronRight, LuExternalLink } from 'react-icons/lu';
import { rowStyle } from '../../storyHelpers';
import { LinkButton, type LinkButtonProps } from './LinkButton';

type LabeledLinkButtonProps = Extract<LinkButtonProps, { children: ReactNode }>;

const meta = {
  title: 'Components/LinkButton',
  component: LinkButton,
  tags: ['autodocs'],
  argTypes: {
    appearance: {
      control: 'radio',
      options: ['text', 'outlined', 'tinted', 'filled'],
    },
    children: { control: 'text' },
    color: {
      control: 'radio',
      options: ['primary', 'neutral', 'informative', 'negative'],
    },
    href: { control: 'text' },
    target: { control: 'text' },
  },
  args: {
    appearance: 'outlined',
    children: '次へ',
    color: 'neutral',
    href: 'https://example.com',
    trailingIcon: <LuChevronRight size={18} />,
  },
} satisfies Meta<LabeledLinkButtonProps>;

export default meta;
type Story = StoryObj<LabeledLinkButtonProps>;

export const Default: Story = {};

export const ExternalLink: Story = {
  parameters: { controls: { disable: true } },
  render: (args) => (
    <div style={rowStyle}>
      <LinkButton {...args} target="_blank" trailingIcon={<LuExternalLink size={18} />}>
        もっと詳しく
      </LinkButton>
    </div>
  ),
};
