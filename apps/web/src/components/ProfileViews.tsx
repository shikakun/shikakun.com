import { LinkButton } from '@shikakun/react/link-button';
import { Tabs } from '@shikakun/react/tabs';
import { VisuallyHidden } from '@shikakun/react/visually-hidden';
import type { ReactNode } from 'react';
import { LuExternalLink } from 'react-icons/lu';
import styles from './ProfileViews.module.css';

type Props = {
  timeline?: ReactNode;
  category?: ReactNode;
};

const VIEWS = [
  { value: 'timeline', label: 'タイムライン' },
  { value: 'category', label: 'カテゴリー' },
] as const;

// Base UIはタブとパネルの対応づけをハイドレーション後に行うため、サーバーで出力するHTMLでも対応がわかるようにidで結ぶ
const tabId = (value: string) => `profile-view-tab-${value}`;
const panelId = (value: string) => `profile-view-panel-${value}`;

export const ProfileViews = (props: Props) => (
  <Tabs.Root defaultValue="timeline" className={styles.views}>
    <Tabs.Header>
      <Tabs.List aria-label="表示" activateOnFocus>
        {VIEWS.map(({ value, label }) => (
          <Tabs.Tab key={value} value={value} id={tabId(value)} aria-controls={panelId(value)}>
            {label}
          </Tabs.Tab>
        ))}
      </Tabs.List>
      <LinkButton
        href="/shikakun.json"
        target="_blank"
        size="s"
        trailingIcon={<LuExternalLink size={16} />}
      >
        JSON<VisuallyHidden>（新しいタブで開く）</VisuallyHidden>
      </LinkButton>
    </Tabs.Header>
    {VIEWS.map(({ value }) => (
      <Tabs.Panel
        key={value}
        value={value}
        keepMounted
        id={panelId(value)}
        aria-labelledby={tabId(value)}
      >
        {props[value]}
      </Tabs.Panel>
    ))}
  </Tabs.Root>
);
