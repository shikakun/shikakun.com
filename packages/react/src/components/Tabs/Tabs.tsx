import { Tabs as BaseTabs } from '@base-ui/react/tabs';
import clsx from 'clsx';
import { mergeClassName } from '../../utils/mergeClassName';
import { ButtonContent } from '../Button/ButtonContent';
import { getButtonClassName } from '../Button/buttonClassNames';
import styles from './Tabs.module.css';

export type TabsListProps = BaseTabs.List.Props;

const List = ({ className, ...props }: TabsListProps) => (
  <BaseTabs.List {...props} className={mergeClassName(styles.list, className)} />
);

export type TabsTabProps = BaseTabs.Tab.Props;

const Tab = ({ className, children, ...props }: TabsTabProps) => (
  <BaseTabs.Tab
    {...props}
    className={(state) =>
      clsx(
        getButtonClassName({
          appearance: state.active ? 'tinted' : 'text',
          color: 'primary',
          hasLeadingVisual: false,
          hasTrailingVisual: false,
        }),
        styles.tab,
        typeof className === 'function' ? className(state) : className,
      )
    }
  >
    <ButtonContent>{children}</ButtonContent>
  </BaseTabs.Tab>
);

export type TabsPanelProps = BaseTabs.Panel.Props;

const Panel = ({ className, ...props }: TabsPanelProps) => (
  <BaseTabs.Panel {...props} className={mergeClassName(styles.panel, className)} />
);

export const Tabs = {
  Root: BaseTabs.Root,
  List,
  Tab,
  Panel,
};
