import type { ReactElement } from 'react';
import { formatDate } from '../../utils/formatDate';

type Precision = 'year' | 'month' | 'day';

type Props = {
  /**
   * 日付または日付と時刻をあらわす文字列。
   * `YYYY`, `YYYY-MM`, `YYYY-MM-DD`, `YYYY-MM-DD HH:MM` のいずれかの形式で指定します。
   * 期間は、ISO 8601と同じく開始と終了を`/`でつないで指定します（例：`2024-04/2025-03`）。
   */
  date: string;
  /**
   * 表記。`english`は`Apr 23, 2026`、`numeric`は`2026/04/23`の形式です。
   */
  format?: 'english' | 'numeric';
  /**
   * 表示する細かさ。`date`がこれより細かいときも表示だけを丸め、`datetime`属性には`date`をそのまま出力します。
   * 指定しないときは`date`の細かさで表示します。
   */
  precision?: Precision;
};

const PRECISION_PARTS: Record<Precision, number> = { year: 1, month: 2, day: 3 };

const toDateTimeValue = (date: string): string => {
  const [datePart, timePart] = date.split(' ');
  return timePart ? `${datePart}T${timePart}` : datePart;
};

const roundDate = (date: string, precision: Precision | undefined): string => {
  if (!precision) {
    return date;
  }
  const [datePart] = date.split(' ');
  return datePart.split('-').slice(0, PRECISION_PARTS[precision]).join('-');
};

const formatTime = (
  date: string,
  format: Props['format'],
  precision: Precision | undefined,
): ReactElement | null => {
  if (!formatDate(date, format)) {
    return null;
  }
  return (
    <time dateTime={toDateTimeValue(date)} lang={format === 'english' ? 'en' : undefined}>
      {formatDate(roundDate(date, precision), format)}
    </time>
  );
};

/**
 * 日付、日付と時刻、または期間をあらわす文字列を、`<time>`としてフォーマットします。
 */
export const FormattedDate = ({ date, format = 'english', precision }: Props) => {
  const [start, end, ...rest] = date.split('/');
  if (rest.length > 0) {
    return null;
  }
  const startTime = formatTime(start, format, precision);
  if (!startTime) {
    return null;
  }
  if (end === undefined) {
    return startTime;
  }
  const endTime = formatTime(end, format, precision);
  if (!endTime) {
    return null;
  }
  return (
    <>
      {startTime}
      {' – '}
      {endTime}
    </>
  );
};
