import clsx from 'clsx';
import type { ComponentProps } from 'react';
import { ButtonContent } from './ButtonContent';
import {
  type ButtonContentProps,
  type ButtonStyleProps,
  getButtonClassName,
} from './buttonClassNames';

export type LinkButtonProps = Omit<ComponentProps<'a'>, 'color'> & {
  readonly href: string;
} & ButtonStyleProps &
  ButtonContentProps;

export const LinkButton = ({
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
  target,
  rel,
  ...props
}: LinkButtonProps) => (
  <a
    {...props}
    target={target}
    rel={rel ?? (target === '_blank' ? 'noopener noreferrer' : undefined)}
    className={clsx(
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
  </a>
);
