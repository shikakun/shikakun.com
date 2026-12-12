import type { KebabCaseAria } from 'aria-attribute-types';
import clsx from 'clsx';
import type { MouseEvent, ReactNode, Ref } from 'react';
import { forwardRef } from 'react';
import interactive from '../../styles/interactive.module.css';
import { capitalize } from '../../utils/capitalize';
import styles from './Button.module.css';

export type ButtonAppearance = 'text' | 'outlined' | 'tinted' | 'filled';
export type ButtonColor = 'primary' | 'neutral' | 'informative' | 'negative';
export type ButtonSize = 's' | 'm';
export type ButtonShape = 'square' | 'circle' | 'none';
export type ButtonWidth = 'auto' | 'full' | 'half' | 'third';
export type ButtonLayout = 'center' | 'start' | 'space-between';

interface BaseButtonProps extends Omit<KebabCaseAria<'button'>, 'aria-label' | 'aria-disabled'> {
  readonly appearance?: ButtonAppearance;
  readonly color?: ButtonColor;
  readonly disabled?: boolean;
  readonly layout?: ButtonLayout;
  readonly leadingIcon?: ReactNode;
  readonly onClick?: () => void;
  readonly shape?: ButtonShape;
  readonly size?: ButtonSize;
  readonly tabIndex?: number;
  readonly trailingIcon?: ReactNode;
  readonly width?: ButtonWidth;
}

type ButtonContentProps =
  | { readonly icon: ReactNode; readonly 'aria-label': string; readonly children?: ReactNode }
  | { readonly icon: ReactNode; readonly 'aria-label'?: undefined; readonly children: string }
  | { readonly icon?: ReactNode; readonly 'aria-label'?: string; readonly children?: ReactNode };

type ButtonElementProps =
  | { readonly href: string; readonly target?: string; readonly type?: never }
  | {
      readonly href?: undefined;
      readonly target?: never;
      readonly type?: 'button' | 'submit' | 'reset';
    };

export type ButtonProps = BaseButtonProps & ButtonContentProps & ButtonElementProps;

const layoutClassMap = {
  center: 'LayoutCenter',
  start: 'LayoutStart',
  'space-between': 'LayoutSpaceBetween',
} as const satisfies Record<ButtonLayout, string>;

const overlayClassMap = {
  neutral: interactive.colorNeutral,
  primary: interactive.colorPrimary,
  informative: interactive.colorInformative,
  negative: interactive.colorNegative,
} as const satisfies Record<ButtonColor, string | undefined>;

const cls = (key: string) => styles[key as keyof typeof styles] ?? '';

export const Button = forwardRef<HTMLAnchorElement | HTMLButtonElement, ButtonProps>(
  (
    {
      'aria-label': ariaLabel,
      appearance = 'text',
      children,
      color = 'neutral',
      disabled = false,
      href,
      icon,
      layout = 'center',
      leadingIcon,
      onClick,
      shape = 'square',
      size = 'm',
      tabIndex,
      target,
      trailingIcon,
      type = 'button',
      width = 'auto',
      ...ariaProps
    },
    ref,
  ) => {
    // filled は background-color を直接変化させるため、オーバーレイが二重にかからないよう重ねない
    const overlayClassName = appearance === 'filled' ? undefined : overlayClassMap[color];

    const rootClassName = clsx(
      interactive.root,
      overlayClassName,
      styles.root,
      cls(`appearance${capitalize(appearance)}Color${capitalize(color)}`),
      cls(`size${capitalize(size)}`),
      cls(`shape${capitalize(shape)}`),
      cls(`width${capitalize(width)}`),
      layout === 'center' && styles.layoutCenter,
      !icon && !leadingIcon ? styles.withoutLeadingIcon : null,
      !icon && !trailingIcon ? styles.withoutTrailingIcon : null,
      disabled && styles.disabled,
    );

    const bodyClassName = clsx(styles.body, cls(`body${layoutClassMap[layout]}`));
    const visualClassName = styles.visual;

    const resolvedAriaLabel =
      ariaLabel ?? (icon && typeof children === 'string' ? children : undefined);

    const content = icon ? (
      <span className={visualClassName}>{icon}</span>
    ) : (
      <>
        <span className={bodyClassName}>
          {leadingIcon ? (
            <span className={visualClassName} aria-hidden="true">
              {leadingIcon}
            </span>
          ) : null}
          <span className={styles.label}>{children}</span>
        </span>
        {trailingIcon ? (
          <span className={visualClassName} aria-hidden="true">
            {trailingIcon}
          </span>
        ) : null}
      </>
    );

    if (href !== undefined) {
      const rel = target === '_blank' ? 'noopener noreferrer' : undefined;
      return (
        <a
          ref={ref as Ref<HTMLAnchorElement>}
          className={rootClassName}
          href={href}
          target={target}
          rel={rel}
          aria-label={resolvedAriaLabel}
          aria-disabled={disabled || undefined}
          tabIndex={tabIndex}
          onClick={(event: MouseEvent<HTMLAnchorElement>) => {
            if (disabled) {
              event.preventDefault();
              return;
            }
            onClick?.();
          }}
          {...(ariaProps as object)}
        >
          {content}
        </a>
      );
    }

    return (
      <button
        ref={ref as Ref<HTMLButtonElement>}
        className={rootClassName}
        type={type}
        aria-label={resolvedAriaLabel}
        disabled={disabled}
        tabIndex={tabIndex}
        onClick={onClick}
        {...(ariaProps as object)}
      >
        {content}
      </button>
    );
  },
);

Button.displayName = 'Button';
