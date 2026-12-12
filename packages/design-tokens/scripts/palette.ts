import Color from 'colorjs.io';

// 色の決め方は docs/specs/design-tokens.md の「カラーパレットの決め方」を参照。

export const STEPS = [
  '50',
  '100',
  '200',
  '300',
  '400',
  '500',
  '600',
  '700',
  '800',
  '900',
  '950',
] as const;

type Step = (typeof STEPS)[number];
type ColorName = 'green' | 'blue' | 'red' | 'gray';

const BASE_LIGHTNESS = {
  '50': 0.982,
  '100': 0.962,
  '200': 0.925,
  '300': 0.871,
  '400': 0.792,
  '500': 0.723,
  '600': 0.627,
  '700': 0.527,
  '800': 0.448,
  '950': 0.266,
} as const;

export const LIGHTNESS: Record<Step, number> = {
  ...BASE_LIGHTNESS,
  '900': round((BASE_LIGHTNESS['800'] + BASE_LIGHTNESS['950']) / 2, 3),
};

const HUE: Record<ColorName, number> = {
  green: 155,
  blue: 260,
  red: 28,
  gray: 155,
};

const PRIMARY_GAMUT_RATIO: Record<Step, number> = {
  '50': 0.62,
  '100': 0.62,
  '200': 0.66,
  '300': 0.62,
  '400': 0.72,
  '500': 0.8,
  '600': 0.75,
  '700': 0.65,
  '800': 0.52,
  '900': 0.46,
  '950': 0.4,
};

const MAX_PERCEIVED_CHROMA_RELATIVE_TO_PRIMARY: Record<'blue' | 'red', number> = {
  blue: 1.2,
  red: 1.35,
};

const MAX_GAMUT_RATIO_WHEN_RAISING = 0.9;

const NEUTRAL_PERCEIVED_CHROMA = 6;

function round(value: number, digits: number): number {
  const factor = 10 ** digits;
  return Math.round(value * factor) / factor;
}

function oklch(lightness: number, chroma: number, hue: number): Color {
  return new Color('oklch', [lightness, chroma, hue]);
}

function bisect(low: number, high: number, isBelow: (value: number) => boolean): number {
  let lo = low;
  let hi = high;
  for (let i = 0; i < 40; i++) {
    const mid = (lo + hi) / 2;
    if (isBelow(mid)) {
      lo = mid;
    } else {
      hi = mid;
    }
  }
  return lo;
}

function maxSrgbChroma(lightness: number, hue: number): number {
  return bisect(0, 0.5, (chroma) => oklch(lightness, chroma, hue).inGamut('srgb'));
}

function perceivedChroma(color: Color): number {
  return color.to('hct').coords[1] ?? 0;
}

function chromaForPerceivedChroma(
  lightness: number,
  hue: number,
  target: number,
  maxChroma: number,
): number {
  return bisect(0, maxChroma, (chroma) => perceivedChroma(oklch(lightness, chroma, hue)) < target);
}

function withSinglePeak(chromas: number[]): number[] {
  const result = [...chromas];
  const peak = result.indexOf(Math.max(...result));
  for (let i = peak - 1; i >= 0; i--) {
    result[i] = Math.min(result[i], result[i + 1]);
  }
  for (let i = peak + 1; i < result.length; i++) {
    result[i] = Math.min(result[i], result[i - 1]);
  }
  return result;
}

function chromaByGamutRatio(hue: number): number[] {
  return withSinglePeak(
    STEPS.map((step) => maxSrgbChroma(LIGHTNESS[step], hue) * PRIMARY_GAMUT_RATIO[step]),
  );
}

function chromaWithinPrimaryBand(name: 'blue' | 'red', primaryChroma: number[]): number[] {
  const hue = HUE[name];
  const byGamutRatio = chromaByGamutRatio(hue);
  return withSinglePeak(
    STEPS.map((step, i) => {
      const lightness = LIGHTNESS[step];
      const maxChroma = maxSrgbChroma(lightness, hue);
      const primaryPerceivedChroma = perceivedChroma(oklch(lightness, primaryChroma[i], HUE.green));
      const lower = chromaForPerceivedChroma(
        lightness,
        hue,
        primaryPerceivedChroma,
        maxChroma * MAX_GAMUT_RATIO_WHEN_RAISING,
      );
      const upper = chromaForPerceivedChroma(
        lightness,
        hue,
        primaryPerceivedChroma * MAX_PERCEIVED_CHROMA_RELATIVE_TO_PRIMARY[name],
        maxChroma,
      );
      return Math.min(Math.max(byGamutRatio[i], lower), upper);
    }),
  );
}

function neutralChroma(): number[] {
  return STEPS.map((step) =>
    chromaForPerceivedChroma(LIGHTNESS[step], HUE.gray, NEUTRAL_PERCEIVED_CHROMA, 0.05),
  );
}

type ColorToken = {
  $value: {
    colorSpace: 'oklch';
    components: [number, number, number];
    alpha?: number;
    hex: string;
  };
};

function token(lightness: number, chroma: number, hue: number): ColorToken {
  const components: [number, number, number] = [round(lightness, 3), round(chroma, 4), hue];
  return {
    $value: {
      colorSpace: 'oklch',
      components,
      hex: oklch(...components)
        .to('srgb')
        .toString({ format: 'hex', collapse: false }),
    },
  };
}

function scale(hue: number, chromas: number[]): Record<Step, ColorToken> {
  return Object.fromEntries(
    STEPS.map((step, i) => [step, token(LIGHTNESS[step], chromas[i], hue)]),
  ) as Record<Step, ColorToken>;
}

export function generatePalette() {
  const green = chromaByGamutRatio(HUE.green);
  return {
    $schema: 'https://www.designtokens.org/schemas/2025.10/format.json',
    color: {
      palette: {
        $type: 'color',
        white: token(1, 0, 0),
        black: token(0, 0, 0),
        transparent: {
          $value: { colorSpace: 'oklch', components: [0, 0, 0], alpha: 0, hex: '#00000000' },
        },
        gray: scale(HUE.gray, neutralChroma()),
        green: scale(HUE.green, green),
        blue: scale(HUE.blue, chromaWithinPrimaryBand('blue', green)),
        red: scale(HUE.red, chromaWithinPrimaryBand('red', green)),
      },
    },
  };
}
