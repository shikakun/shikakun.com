import type { Meta, StoryObj } from '@storybook/react';
import { Heading } from '../components/Heading';
import { Text } from '../components/Text';
import styles from './Color.module.css';

type Scale = {
  readonly name: string;
  readonly swatches: { readonly step: string; readonly value: string }[];
};

const PALETTE_PATTERN = /^--color-palette-([a-z]+)-(\d+)$/;

const rulesOf = (sheet: CSSStyleSheet): CSSRule[] => {
  try {
    return Array.from(sheet.cssRules);
  } catch {
    return [];
  }
};

const rootPropertyNames = (): string[] =>
  Array.from(document.styleSheets).flatMap((sheet) =>
    rulesOf(sheet).flatMap((rule) =>
      rule instanceof CSSStyleRule && rule.selectorText === ':root' ? Array.from(rule.style) : [],
    ),
  );

const readScales = (): Scale[] => {
  const computed = getComputedStyle(document.documentElement);
  const scales = new Map<string, Map<string, string>>();
  for (const name of rootPropertyNames()) {
    const match = PALETTE_PATTERN.exec(name);
    if (!match) continue;
    const [, key, step] = match;
    const steps = scales.get(key) ?? new Map<string, string>();
    steps.set(step, computed.getPropertyValue(name).trim());
    scales.set(key, steps);
  }
  return Array.from(scales, ([name, steps]) => ({
    name,
    swatches: Array.from(steps, ([step, value]) => ({ step, value })),
  }));
};

const ColorPalette = () => (
  <div className={styles.root}>
    {readScales().map(({ name, swatches }) => (
      <section key={name} className={styles.scale}>
        <Heading level={2}>{name}</Heading>
        <ol className={styles.swatches}>
          {swatches.map(({ step, value }) => (
            <li key={step} className={styles.swatch}>
              <span className={styles.chip} style={{ backgroundColor: value }} />
              <Text as="span" fontSize="s" fontWeight="bold">
                {step}
              </Text>
              <Text as="span" fontSize="xs" fontFamily="monospace" className={styles.value}>
                {value}
              </Text>
            </li>
          ))}
        </ol>
      </section>
    ))}
  </div>
);

const meta = {
  title: 'Design Tokens/Color',
  parameters: { layout: 'padded' },
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

export const Palette: Story = {
  render: () => <ColorPalette />,
};
