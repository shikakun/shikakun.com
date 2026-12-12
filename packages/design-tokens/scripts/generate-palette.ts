import { writeFileSync } from 'node:fs';
import { generatePalette } from './palette.ts';

const PALETTE_PATH = new URL('../src/color/palette.json', import.meta.url);

// Biome の JSON フォーマットに合わせ、数値だけの配列は1行に収める。
function serialize(value: unknown): string {
  const json = JSON.stringify(value, null, 2).replace(
    /\[\s+([^[\]{}]*?)\s+\]/g,
    (_, items: string) => `[${items.split(/,\s+/).join(', ')}]`,
  );
  return `${json}\n`;
}

writeFileSync(PALETTE_PATH, serialize(generatePalette()));
