const pad = (value: number): string => String(value).padStart(2, '0');

/**
 * 日付または日付と時刻をあらわす文字列を、英語表記（`Apr 23, 2026`）または数字の表記（`2026/04/23`）へフォーマットします。
 * `YYYY`, `YYYY-MM`, `YYYY-MM-DD`, `YYYY-MM-DD HH:MM` のいずれかの形式を受け取ります。
 */
export const formatDate = (date: string, format: 'english' | 'numeric' = 'english'): string => {
  if (!date || typeof date !== 'string') {
    return '';
  }
  const [datePart, timePart] = date.split(' ');
  const parts = datePart.split('-');
  if (parts.length > 3 || !parts.every((p) => /^\d+$/.test(p))) {
    return '';
  }
  const year = Number(parts[0]);
  if (Number.isNaN(year)) {
    return '';
  }

  const isValidDate = (y: number, m: number, d: number): boolean => {
    const dt = new Date(y, m - 1, d);
    return dt.getFullYear() === y && dt.getMonth() === m - 1 && dt.getDate() === d;
  };

  if (timePart) {
    if (parts.length !== 3 || !/^\d{2}:\d{2}$/.test(timePart)) {
      return '';
    }

    const [hours, minutes] = timePart.split(':').map(Number);
    const month = Number(parts[1]);
    const day = Number(parts[2]);
    if (hours > 23 || minutes > 59 || !isValidDate(year, month, day)) {
      return '';
    }
    if (format === 'numeric') {
      return `${year}/${pad(month)}/${pad(day)} ${pad(hours)}:${pad(minutes)}`;
    }
    const d = new Date(year, month - 1, day, hours, minutes);
    const timeStr = d.toLocaleTimeString('en-US', {
      hour: 'numeric',
      minute: '2-digit',
      hour12: true,
    });
    const dateStr = d.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
    return `${timeStr} · ${dateStr}`;
  }

  if (parts.length === 1) {
    return `${year}`;
  }

  const month = Number(parts[1]);
  if (parts.length === 2) {
    if (!isValidDate(year, month, 1)) {
      return '';
    }
    if (format === 'numeric') {
      return `${year}/${pad(month)}`;
    }
    return new Date(year, month - 1, 1).toLocaleDateString('en-US', {
      month: 'short',
      year: 'numeric',
    });
  }

  const day = Number(parts[2]);
  if (!isValidDate(year, month, day)) {
    return '';
  }
  if (format === 'numeric') {
    return `${year}/${pad(month)}/${pad(day)}`;
  }
  return new Date(year, month - 1, day).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
};
