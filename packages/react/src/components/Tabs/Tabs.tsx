import { Tabs as BaseTabs } from '@base-ui/react/tabs';
import clsx from 'clsx';
import interactive from '../../styles/interactive.module.css';
import { mergeClassName } from '../../utils/mergeClassName';
import styles from './Tabs.module.css';

export type TabsListProps = BaseTabs.List.Props;

const List = ({ className, children, ...props }: TabsListProps) => (
  <BaseTabs.List {...props} className={mergeClassName(styles.list, className)}>
    {children}
    <BaseTabs.Indicator className={styles.indicator} renderBeforeHydration />
  </BaseTabs.List>
);

export type TabsTabProps = BaseTabs.Tab.Props;

const Tab = ({ className, ...props }: TabsTabProps) => (
  <BaseTabs.Tab
    {...props}
    className={mergeClassName(clsx(styles.tab, interactive.withFocus), className)}
  />
);

export type TabsPanelProps = BaseTabs.Panel.Props;

const Panel = ({ className, ...props }: TabsPanelProps) => (
  <BaseTabs.Panel {...props} className={mergeClassName(interactive.withFocus, className)} />
);

export const Tabs = {
  Root: BaseTabs.Root,
  List,
  Tab,
  Panel,
};
