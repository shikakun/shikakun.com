import { formatDate } from '../../utils/formatDate';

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
};

const toDateTimeValue = (date: string): string => {
  const [datePart, timePart] = date.split(' ');
  return timePart ? `${datePart}T${timePart}` : datePart;
};

/**
 * 日付、日付と時刻、または期間をあらわす文字列を、`<time>`としてフォーマットします。
 */
export const FormattedDate = ({ date, format = 'english' }: Props) => {
  const [start, end, ...rest] = date.split('/');
  const formattedStart = formatDate(start, format);
  if (!formattedStart || rest.length > 0) {
    return null;
  }
  if (end === undefined) {
    return <time dateTime={toDateTimeValue(start)}>{formattedStart}</time>;
  }
  const formattedEnd = formatDate(end, format);
  if (!formattedEnd) {
    return null;
  }
  return (
    <>
      <time dateTime={toDateTimeValue(start)}>{formattedStart}</time>
      {' – '}
      <time dateTime={toDateTimeValue(end)}>{formattedEnd}</time>
    </>
  );
};
