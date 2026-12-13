import { z } from 'astro/zod';

const POINT = String.raw`\d{4}(?:-(?:0[1-9]|1[0-2])(?:-(?:0[1-9]|[12]\d|3[01]))?)?`;

// YAMLは引用符のない年を数値、年月日をDateとして読むため、文字列にそろえてから検証する
const toDateString = (value: unknown) =>
  value instanceof Date
    ? value.toISOString().slice(0, 10)
    : typeof value === 'number'
      ? String(value)
      : value;

const isOnCalendar = (point: string): boolean => {
  const [year, month, day] = point.split('-').map(Number);
  return day === undefined || day <= new Date(Date.UTC(year, month, 0)).getUTCDate();
};

const CALENDAR_MESSAGE = 'must be a date that exists on the calendar';

export const partialDateSchema = z.preprocess(
  toDateString,
  z
    .string()
    .regex(new RegExp(`^${POINT}$`), 'must be YYYY, YYYY-MM, or YYYY-MM-DD')
    .refine(isOnCalendar, CALENDAR_MESSAGE),
);

export const displayDateSchema = z.preprocess(
  toDateString,
  z
    .string()
    .regex(
      new RegExp(`^${POINT}(?:/${POINT})?$`),
      'must be YYYY, YYYY-MM, YYYY-MM-DD, or an ISO 8601 interval of them (e.g. 2024-04/2025-03)',
    )
    .refine((value) => value.split('/').every(isOnCalendar), CALENDAR_MESSAGE),
);

type DatedPage = {
  data: {
    displayDate?: string;
    date?: Date;
  };
};

export function getPageDate(page: DatedPage): string | undefined {
  return page.data.displayDate ?? page.data.date?.toISOString().slice(0, 10);
}

function getSortKey(page: DatedPage): string {
  return getPageDate(page)?.split('/').at(-1) ?? '';
}

export function compareByDateDesc(a: DatedPage, b: DatedPage): number {
  return getSortKey(b).localeCompare(getSortKey(a));
}
