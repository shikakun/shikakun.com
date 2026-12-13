import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { FormattedDate } from './FormattedDate';

describe('FormattedDate', () => {
  it('英語表記は、日本語のページでも英語として読み上げられるようlang属性を付ける', () => {
    expect(renderToStaticMarkup(<FormattedDate date="2026-12-09" />)).toBe(
      '<time dateTime="2026-12-09" lang="en">Dec 9, 2026</time>',
    );
  });

  it('期間は、開始と終了をそれぞれtime要素にしてダッシュでつなぐ', () => {
    expect(renderToStaticMarkup(<FormattedDate date="2024-04/2025-03" format="numeric" />)).toBe(
      '<time dateTime="2024-04">2024/04</time> – <time dateTime="2025-03">2025/03</time>',
    );
  });

  it('細かさを指定すると、表示だけを丸めてdatetime属性には元の値を出力する', () => {
    expect(
      renderToStaticMarkup(<FormattedDate date="2026-10-03" format="numeric" precision="month" />),
    ).toBe('<time dateTime="2026-10-03">2026/10</time>');
  });

  it('期間の終了が不正な値の場合、何も描画しない', () => {
    expect(renderToStaticMarkup(<FormattedDate date="2024-04/2025-13" />)).toBe('');
  });
});
