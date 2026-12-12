import type { Meta, StoryObj } from '@storybook/react';
import { LuChevronDown } from 'react-icons/lu';
import { Button, LinkButton } from '../Button';
import { NavigationMenu } from './NavigationMenu';

const meta: Meta<typeof NavigationMenu.Root> = {
  title: 'Components/NavigationMenu',
  component: NavigationMenu.Root,
  tags: ['autodocs'],
};

export default meta;
type Story = StoryObj<typeof meta>;

const guides = [
  { href: '#getting-started', label: 'はじめに' },
  { href: '#components', label: 'コンポーネント' },
  { href: '#tokens', label: 'デザイントークン' },
];

export const Default: Story = {
  render: () => (
    <NavigationMenu.Root>
      <NavigationMenu.List>
        <NavigationMenu.Item>
          <NavigationMenu.Link render={<LinkButton href="#home">ホーム</LinkButton>} />
        </NavigationMenu.Item>
        <NavigationMenu.Item>
          <NavigationMenu.Trigger
            render={<Button trailingIcon={<LuChevronDown size={18} />}>ガイド</Button>}
          />
          <NavigationMenu.Content>
            <ul style={{ margin: 0, padding: 0, listStyle: 'none' }}>
              {guides.map(({ href, label }) => (
                <li key={href}>
                  <NavigationMenu.Link
                    render={
                      <LinkButton href={href} width="full" shape="none" layout="start">
                        {label}
                      </LinkButton>
                    }
                  />
                </li>
              ))}
            </ul>
          </NavigationMenu.Content>
        </NavigationMenu.Item>
      </NavigationMenu.List>
      <NavigationMenu.Popup align="start" />
    </NavigationMenu.Root>
  ),
};
