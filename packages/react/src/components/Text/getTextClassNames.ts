import styles from './Text.module.css';

export type FontSize =
  | '2xs'
  | 'xs'
  | 's'
  | 'm'
  | 'l'
  | 'xl'
  | '2xl'
  | '3xl'
  | '4xl'
  | '5xl'
  | '6xl'
  | 'inherit';

export type FontWeight = 'normal' | 'bold' | 'inherit';

export type FontFamily = 'sansSerif' | 'monospace' | 'inherit';

export type LineHeightDensity = 'dense' | 'normal' | 'comfort';

export type TextStyle = {
  /**
   * フォントのサイズ
   */
  readonly fontSize?: FontSize;
  /**
   * フォントのウェイト
   */
  readonly fontWeight?: FontWeight;
  /**
   * フォントの種類
   */
  readonly fontFamily?: FontFamily;
  /**
   * 行間のサイズ
   */
  readonly lineHeight?: LineHeightDensity | 'inherit';
  /**
   * プロポーショナルメトリクスとカーニングを有効にする
   */
  readonly kerning?: boolean;
};

type ClassMap<Key extends string> = Record<Key, string | undefined>;

type ResolvedLineHeight = `${Exclude<FontSize, 'inherit'>}-${LineHeightDensity}` | 'inherit';

const fontSizeClassMap = {
  '2xs': styles.fontSize2xs,
  xs: styles.fontSizeXs,
  s: styles.fontSizeS,
  m: styles.fontSizeM,
  l: styles.fontSizeL,
  xl: styles.fontSizeXl,
  '2xl': styles.fontSize2xl,
  '3xl': styles.fontSize3xl,
  '4xl': styles.fontSize4xl,
  '5xl': styles.fontSize5xl,
  '6xl': styles.fontSize6xl,
  inherit: styles.fontSizeInherit,
} as const satisfies ClassMap<FontSize>;

const fontWeightClassMap = {
  normal: styles.fontWeightNormal,
  bold: styles.fontWeightBold,
  inherit: styles.fontWeightInherit,
} as const satisfies ClassMap<FontWeight>;

const fontFamilyClassMap = {
  sansSerif: styles.fontFamilySansSerif,
  monospace: styles.fontFamilyMonospace,
  inherit: styles.fontFamilyInherit,
} as const satisfies ClassMap<FontFamily>;

const lineHeightClassMap = {
  '2xs-dense': styles.lineHeight2xsDense,
  '2xs-normal': styles.lineHeight2xsNormal,
  '2xs-comfort': styles.lineHeight2xsComfort,
  'xs-dense': styles.lineHeightXsDense,
  'xs-normal': styles.lineHeightXsNormal,
  'xs-comfort': styles.lineHeightXsComfort,
  's-dense': styles.lineHeightSDense,
  's-normal': styles.lineHeightSNormal,
  's-comfort': styles.lineHeightSComfort,
  'm-dense': styles.lineHeightMDense,
  'm-normal': styles.lineHeightMNormal,
  'm-comfort': styles.lineHeightMComfort,
  'l-dense': styles.lineHeightLDense,
  'l-normal': styles.lineHeightLNormal,
  'l-comfort': styles.lineHeightLComfort,
  'xl-dense': styles.lineHeightXlDense,
  'xl-normal': styles.lineHeightXlNormal,
  'xl-comfort': styles.lineHeightXlComfort,
  '2xl-dense': styles.lineHeight2xlDense,
  '2xl-normal': styles.lineHeight2xlNormal,
  '2xl-comfort': styles.lineHeight2xlComfort,
  '3xl-dense': styles.lineHeight3xlDense,
  '3xl-normal': styles.lineHeight3xlNormal,
  '3xl-comfort': styles.lineHeight3xlComfort,
  '4xl-dense': styles.lineHeight4xlDense,
  '4xl-normal': styles.lineHeight4xlNormal,
  '4xl-comfort': styles.lineHeight4xlComfort,
  '5xl-dense': styles.lineHeight5xlDense,
  '5xl-normal': styles.lineHeight5xlNormal,
  '5xl-comfort': styles.lineHeight5xlComfort,
  '6xl-dense': styles.lineHeight6xlDense,
  '6xl-normal': styles.lineHeight6xlNormal,
  '6xl-comfort': styles.lineHeight6xlComfort,
  inherit: styles.lineHeightInherit,
} as const satisfies ClassMap<ResolvedLineHeight>;

export const resolveStyle = (style: TextStyle) => {
  const fontSize = style.fontSize ?? 'm';
  const lineHeight: ResolvedLineHeight =
    fontSize === 'inherit' || style.lineHeight === 'inherit'
      ? 'inherit'
      : `${fontSize}-${style.lineHeight ?? 'normal'}`;
  return {
    fontSize,
    fontWeight: style.fontWeight ?? 'normal',
    fontFamily: style.fontFamily ?? 'sansSerif',
    lineHeight,
    kerning: style.kerning ?? false,
  };
};

export const getTextClassNames = (style: TextStyle): string[] => {
  const { fontSize, fontWeight, fontFamily, lineHeight, kerning } = resolveStyle(style);
  return [
    styles.text,
    fontSizeClassMap[fontSize],
    fontWeightClassMap[fontWeight],
    fontFamilyClassMap[fontFamily],
    lineHeightClassMap[lineHeight],
    kerning ? styles.kerning : '',
  ].filter(Boolean) as string[];
};
