import { Button as BaseButton } from '@base-ui/react/button';
import { mergeClassName } from '../../utils/mergeClassName';
import { ButtonContent } from './ButtonContent';
import {
  type ButtonContentProps,
  type ButtonStyleProps,
  getButtonClassName,
} from './buttonClassNames';

export type {
  ButtonAppearance,
  ButtonColor,
  ButtonLayout,
  ButtonShape,
  ButtonSize,
  ButtonWidth,
} from './buttonClassNames';

export type ButtonProps = BaseButton.Props & ButtonStyleProps & ButtonContentProps;

export const Button = ({
  appearance,
  color,
  size,
  shape,
  width,
  layout,
  icon,
  leadingIcon,
  trailingIcon,
  children,
  className,
  ...props
}: ButtonProps) => (
  <BaseButton
    {...props}
    className={mergeClassName(
      getButtonClassName({
        appearance,
        color,
        size,
        shape,
        width,
        layout,
        hasLeadingVisual: Boolean(icon || leadingIcon),
        hasTrailingVisual: Boolean(icon || trailingIcon),
      }),
      className,
    )}
  >
    <ButtonContent
      icon={icon}
      leadingIcon={leadingIcon}
      trailingIcon={trailingIcon}
      layout={layout}
    >
      {children}
    </ButtonContent>
  </BaseButton>
);
