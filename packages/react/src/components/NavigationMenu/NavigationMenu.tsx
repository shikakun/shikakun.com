import { NavigationMenu as BaseNavigationMenu } from '@base-ui/react/navigation-menu';
import { mergeClassName } from '../../utils/mergeClassName';
import styles from './NavigationMenu.module.css';

export type NavigationMenuListProps = BaseNavigationMenu.List.Props;

const List = ({ className, ...props }: NavigationMenuListProps) => (
  <BaseNavigationMenu.List {...props} className={mergeClassName(styles.list, className)} />
);

export type NavigationMenuContentProps = BaseNavigationMenu.Content.Props;

const Content = ({ className, ...props }: NavigationMenuContentProps) => (
  <BaseNavigationMenu.Content {...props} className={mergeClassName(styles.content, className)} />
);

export interface NavigationMenuPopupProps extends Omit<BaseNavigationMenu.Popup.Props, 'children'> {
  readonly container?: BaseNavigationMenu.Portal.Props['container'];
  readonly side?: BaseNavigationMenu.Positioner.Props['side'];
  readonly align?: BaseNavigationMenu.Positioner.Props['align'];
  readonly sideOffset?: BaseNavigationMenu.Positioner.Props['sideOffset'];
}

const Popup = ({
  container,
  side,
  align,
  sideOffset = 4,
  className,
  ...props
}: NavigationMenuPopupProps) => (
  <BaseNavigationMenu.Portal container={container}>
    <BaseNavigationMenu.Positioner
      side={side}
      align={align}
      sideOffset={sideOffset}
      className={styles.positioner}
    >
      <BaseNavigationMenu.Popup {...props} className={mergeClassName(styles.popup, className)}>
        <BaseNavigationMenu.Viewport className={styles.viewport} />
      </BaseNavigationMenu.Popup>
    </BaseNavigationMenu.Positioner>
  </BaseNavigationMenu.Portal>
);

export const NavigationMenu = {
  Root: BaseNavigationMenu.Root,
  List,
  Item: BaseNavigationMenu.Item,
  Link: BaseNavigationMenu.Link,
  Trigger: BaseNavigationMenu.Trigger,
  Content,
  Popup,
};
