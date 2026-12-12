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

const PRIMARY_HUE = 180;

const INFORMATIVE_HUE = 265;

const NEGATIVE_HUE = {
  surfaceUpTo500: 56,
  textFrom700: 30,
};

function negativeHue(step: Step): number {
  const lightness = LIGHTNESS[step];
  const surfaceEnd = LIGHTNESS['500'];
  const textStart = LIGHTNESS['700'];
  if (lightness >= surfaceEnd) return NEGATIVE_HUE.surfaceUpTo500;
  if (lightness <= textStart) return NEGATIVE_HUE.textFrom700;
  const t = (lightness - textStart) / (surfaceEnd - textStart);
  return round(
    NEGATIVE_HUE.textFrom700 + (NEGATIVE_HUE.surfaceUpTo500 - NEGATIVE_HUE.textFrom700) * t,
    1,
  );
}

const HUE: Record<ColorName, (step: Step) => number> = {
  green: () => PRIMARY_HUE,
  blue: () => INFORMATIVE_HUE,
  red: negativeHue,
  gray: () => PRIMARY_HUE,
};

const PRIMARY_PERCEIVED_CHROMA: Record<Step, number> = {
  '50': 9,
  '100': 17,
  '200': 33,
  '300': 50,
  '400': 53,
  '500': 54,
  '600': 46,
  '700': 35,
  '800': 25,
  '900': 18,
  '950': 13,
};

const GAMUT_RATIO: Record<Step, number> = {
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

const MAX_GAMUT_RATIO = 0.9;

const MAX_PERCEIVED_CHROMA_RELATIVE_TO_PRIMARY: Record<'blue' | 'red', number> = {
  blue: 1.2,
  red: 1.35,
};

const NEUTRAL_PERCEIVED_CHROMA = 7;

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

function primaryChroma(): number[] {
  return withSinglePeak(
    STEPS.map((step) => {
      const lightness = LIGHTNESS[step];
      const isLightStep = lightness >= LIGHTNESS['300'];
      const maxRatio = isLightStep ? GAMUT_RATIO[step] : MAX_GAMUT_RATIO;
      return chromaForPerceivedChroma(
        lightness,
        PRIMARY_HUE,
        PRIMARY_PERCEIVED_CHROMA[step],
        maxSrgbChroma(lightness, PRIMARY_HUE) * maxRatio,
      );
    }),
  );
}

function chromaWithinPrimaryBand(name: 'blue' | 'red', primary: number[]): number[] {
  const hueAt = HUE[name];
  return withSinglePeak(
    STEPS.map((step, i) => {
      const lightness = LIGHTNESS[step];
      const hue = hueAt(step);
      const maxChroma = maxSrgbChroma(lightness, hue);
      const primaryPerceived = perceivedChroma(oklch(lightness, primary[i], PRIMARY_HUE));
      const lower = chromaForPerceivedChroma(
        lightness,
        hue,
        primaryPerceived,
        maxChroma * MAX_GAMUT_RATIO,
      );
      const upper = chromaForPerceivedChroma(
        lightness,
        hue,
        primaryPerceived * MAX_PERCEIVED_CHROMA_RELATIVE_TO_PRIMARY[name],
        maxChroma,
      );
      return Math.min(Math.max(maxChroma * GAMUT_RATIO[step], lower), upper);
    }),
  );
}

function neutralChroma(): number[] {
  return STEPS.map((step) =>
    chromaForPerceivedChroma(LIGHTNESS[step], PRIMARY_HUE, NEUTRAL_PERCEIVED_CHROMA, 0.05),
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

function scale(name: ColorName, chromas: number[]): Record<Step, ColorToken> {
  return Object.fromEntries(
    STEPS.map((step, i) => [step, token(LIGHTNESS[step], chromas[i], HUE[name](step))]),
  ) as Record<Step, ColorToken>;
}

export function generatePalette() {
  const green = primaryChroma();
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
        gray: scale('gray', neutralChroma()),
        green: scale('green', green),
        blue: scale('blue', chromaWithinPrimaryBand('blue', green)),
        red: scale('red', chromaWithinPrimaryBand('red', green)),
      },
    },
  };
}
