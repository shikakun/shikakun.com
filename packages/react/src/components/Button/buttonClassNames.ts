import clsx from 'clsx';
import type { ReactNode } from 'react';
import interactive from '../../styles/interactive.module.css';
import styles from './Button.module.css';

export type ButtonAppearance = 'text' | 'outlined' | 'tinted' | 'filled';
export type ButtonColor = 'primary' | 'neutral' | 'informative' | 'negative';
export type ButtonSize = 's' | 'm';
export type ButtonShape = 'square' | 'circle' | 'none';
export type ButtonWidth = 'auto' | 'full' | 'half' | 'third';
export type ButtonLayout = 'center' | 'start' | 'space-between';

export interface ButtonStyleProps {
  readonly appearance?: ButtonAppearance;
  readonly color?: ButtonColor;
  readonly size?: ButtonSize;
  readonly shape?: ButtonShape;
  readonly width?: ButtonWidth;
  readonly layout?: ButtonLayout;
}

export type ButtonContentProps =
  | {
      readonly icon: ReactNode;
      readonly 'aria-label': string;
      readonly leadingIcon?: never;
      readonly trailingIcon?: never;
      readonly children?: never;
    }
  | {
      readonly icon?: never;
      readonly leadingIcon?: ReactNode;
      readonly trailingIcon?: ReactNode;
      readonly children: ReactNode;
    };

type ClassMap<Key extends string> = Record<Key, string | undefined>;

const appearanceColorClassMap = {
  text: {
    primary: styles.appearanceTextColorPrimary,
    neutral: styles.appearanceTextColorNeutral,
    informative: styles.appearanceTextColorInformative,
    negative: styles.appearanceTextColorNegative,
  },
  outlined: {
    primary: styles.appearanceOutlinedColorPrimary,
    neutral: styles.appearanceOutlinedColorNeutral,
    informative: styles.appearanceOutlinedColorInformative,
    negative: styles.appearanceOutlinedColorNegative,
  },
  tinted: {
    primary: styles.appearanceTintedColorPrimary,
    neutral: styles.appearanceTintedColorNeutral,
    informative: styles.appearanceTintedColorInformative,
    negative: styles.appearanceTintedColorNegative,
  },
  filled: {
    primary: styles.appearanceFilledColorPrimary,
    neutral: styles.appearanceFilledColorNeutral,
    informative: styles.appearanceFilledColorInformative,
    negative: styles.appearanceFilledColorNegative,
  },
} as const satisfies Record<ButtonAppearance, ClassMap<ButtonColor>>;

const overlayClassMap = {
  primary: interactive.colorPrimary,
  neutral: interactive.colorNeutral,
  informative: interactive.colorInformative,
  negative: interactive.colorNegative,
} as const satisfies ClassMap<ButtonColor>;

const sizeClassMap = {
  s: styles.sizeS,
  m: styles.sizeM,
} as const satisfies ClassMap<ButtonSize>;

const shapeClassMap = {
  square: styles.shapeSquare,
  circle: styles.shapeCircle,
  none: styles.shapeNone,
} as const satisfies ClassMap<ButtonShape>;

const widthClassMap = {
  auto: styles.widthAuto,
  full: styles.widthFull,
  half: styles.widthHalf,
  third: styles.widthThird,
} as const satisfies ClassMap<ButtonWidth>;

export const contentClassNames = {
  body: styles.body,
  label: styles.label,
  visual: styles.visual,
};

export const bodyLayoutClassMap = {
  center: styles.bodyLayoutCenter,
  start: styles.bodyLayoutStart,
  'space-between': styles.bodyLayoutSpaceBetween,
} as const satisfies ClassMap<ButtonLayout>;

interface ButtonClassNameOptions extends ButtonStyleProps {
  readonly hasLeadingVisual: boolean;
  readonly hasTrailingVisual: boolean;
}

export const getButtonClassName = ({
  appearance = 'text',
  color = 'neutral',
  size = 'm',
  shape = 'square',
  width = 'auto',
  layout = 'center',
  hasLeadingVisual,
  hasTrailingVisual,
}: ButtonClassNameOptions) =>
  clsx(
    interactive.root,
    // filled は background-color を直接変化させるため、オーバーレイが二重にかからないよう重ねない
    appearance !== 'filled' && overlayClassMap[color],
    styles.root,
    appearanceColorClassMap[appearance][color],
    sizeClassMap[size],
    shapeClassMap[shape],
    widthClassMap[width],
    layout === 'center' && styles.layoutCenter,
    !hasLeadingVisual && styles.withoutLeadingIcon,
    !hasTrailingVisual && styles.withoutTrailingIcon,
  );
