import { readFileSync } from 'node:fs';
import Color from 'colorjs.io';
import { describe, expect, it } from 'vitest';
import { generatePalette, STEPS } from './palette.ts';

const committed = JSON.parse(
  readFileSync(new URL('../src/color/palette.json', import.meta.url), 'utf8'),
);

describe('palette.json', () => {
  it('生成スクリプトの出力と一致する（pnpm generate:paletteで更新する）', () => {
    expect(committed).toEqual(generatePalette());
  });

  const minimumContrastOnWhite = { '600': 3, '700': 4.5, '800': 7 } as const;
  const white = new Color(committed.color.palette.white.$value.hex);
  const scales = Object.entries(committed.color.palette).filter(
    ([, value]) => typeof value === 'object' && value !== null && STEPS[0] in value,
  ) as [string, Record<string, { $value: { hex: string } }>][];

  it.each(scales)('%sの600/700/800が白に対するコントラストの基準を満たす', (_, scale) => {
    for (const [step, minimum] of Object.entries(minimumContrastOnWhite)) {
      const contrast = new Color(scale[step].$value.hex).contrast(white, 'WCAG21');
      expect(contrast, step).toBeGreaterThanOrEqual(minimum);
    }
  });
});
