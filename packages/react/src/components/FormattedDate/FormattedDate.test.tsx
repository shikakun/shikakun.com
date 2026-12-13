import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { FormattedDate } from './FormattedDate';

describe('FormattedDate', () => {
  it('期間は、開始と終了をそれぞれtime要素にしてダッシュでつなぐ', () => {
    expect(renderToStaticMarkup(<FormattedDate date="2024-04/2025-03" format="numeric" />)).toBe(
      '<time dateTime="2024-04">2024/04</time> – <time dateTime="2025-03">2025/03</time>',
    );
  });

  it('期間の終了が不正な値の場合、何も描画しない', () => {
    expect(renderToStaticMarkup(<FormattedDate date="2024-04/2025-13" />)).toBe('');
  });
});
