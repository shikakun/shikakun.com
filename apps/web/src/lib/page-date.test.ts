import { describe, expect, it } from 'vitest';
import { compareByDateDesc, displayDateSchema, partialDateSchema } from './page-date';

describe('partialDateSchema', () => {
  it('期間を受け付けない', () => {
    expect(partialDateSchema.safeParse('2024-04/2025-03').success).toBe(false);
  });

  it('うるう年を踏まえて、その月にない日を受け付けない', () => {
    expect(partialDateSchema.safeParse('2024-02-29').success).toBe(true);
    expect(partialDateSchema.safeParse('2023-02-29').success).toBe(false);
  });
});

describe('displayDateSchema', () => {
  it('YAMLが数値として読んだ年を文字列として受け付ける', () => {
    expect(displayDateSchema.parse(2024)).toBe('2024');
  });

  it('YAMLがDateとして読んだ年月日を文字列として受け付ける', () => {
    expect(displayDateSchema.parse(new Date('2024-04-15'))).toBe('2024-04-15');
  });

  it('ISO 8601の期間を受け付ける', () => {
    expect(displayDateSchema.parse('2024-04/2025-03')).toBe('2024-04/2025-03');
  });

  it('存在しない月や、終わりのない期間を受け付けない', () => {
    expect(displayDateSchema.safeParse('2024-13').success).toBe(false);
    expect(displayDateSchema.safeParse('2024/').success).toBe(false);
    expect(displayDateSchema.safeParse('2024-01/2024-04-31').success).toBe(false);
  });
});

describe('compareByDateDesc', () => {
  it('期間は終了日で並べる', () => {
    const period = { data: { displayDate: '2020/2026-05' } };
    const point = { data: { displayDate: '2026-01' } };
    expect([point, period].sort(compareByDateDesc)).toEqual([period, point]);
  });
});
