import { describe, expect, it } from 'vitest';
import { formatDate } from './formatDate';

describe('formatDate', () => {
  it('年月日時刻の場合、英語表記で `{時刻} · {月} {日}, {年}` の形式で返す', () => {
    expect(formatDate('2026-04-23 15:06')).toBe('3:06 PM · Apr 23, 2026');
  });

  it('年月日の場合、英語表記で `{月} {日}, {年}` の形式で返す', () => {
    expect(formatDate('2026-04-23')).toBe('Apr 23, 2026');
  });

  it('年月の場合、英語表記で `{月} {年}` の形式で返す', () => {
    expect(formatDate('2026-04')).toBe('Apr 2026');
  });

  it('年のみの場合、そのまま `{年}` を返す', () => {
    expect(formatDate('2024')).toBe('2024');
  });

  it('想定していない文字列が含まれる場合、空文字を返す', () => {
    expect(formatDate('2026-04-xx')).toBe('');
    expect(formatDate('2026-04-03-99')).toBe('');
  });

  it('時刻が想定していない形式の場合、空文字を返す', () => {
    expect(formatDate('2026-04-23 9:06')).toBe('');
  });

  it('数字の表記では、月と日と時刻を2桁にそろえ、精度どおりに返す', () => {
    expect(formatDate('2026-04', 'numeric')).toBe('2026/04');
    expect(formatDate('2026-04-03', 'numeric')).toBe('2026/04/03');
    expect(formatDate('2026-04-03 09:06', 'numeric')).toBe('2026/04/03 09:06');
  });
});
