const SHORT_MONTHS_ID = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'Mei',
  'Jun',
  'Jul',
  'Agu',
  'Sep',
  'Okt',
  'Nov',
  'Des',
];

function twoDigits(n: number): string {
  return String(n).padStart(2, '0');
}

export function formatNoteTimestamp(
  isoOrDate: string | Date,
  nowInput?: Date,
): string {
  const dt = typeof isoOrDate === 'string' ? new Date(isoOrDate) : isoOrDate;
  if (Number.isNaN(dt.getTime())) return '';

  const now = nowInput ?? new Date();
  const diffMs = now.getTime() - dt.getTime();
  const diffSec = Math.floor(diffMs / 1000);

  if (diffSec >= 0 && diffSec < 60) {
    return 'Baru saja';
  }
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin >= 0 && diffMin < 60) {
    return `${diffMin} mnt lalu`;
  }

  const timePart = `${twoDigits(dt.getHours())}:${twoDigits(dt.getMinutes())}`;
  const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const targetStart = new Date(dt.getFullYear(), dt.getMonth(), dt.getDate());
  const dayDiff = Math.round(
    (todayStart.getTime() - targetStart.getTime()) / 86_400_000,
  );

  if (dayDiff === 0) return `Hari ini, ${timePart}`;
  if (dayDiff === 1) return `Kemarin, ${timePart}`;

  const month = SHORT_MONTHS_ID[dt.getMonth()] ?? '';
  return `${dt.getDate()} ${month}, ${timePart}`;
}

export function todayDateKey(nowInput?: Date): string {
  const now = nowInput ?? new Date();
  return `${now.getFullYear()}-${twoDigits(now.getMonth() + 1)}-${twoDigits(now.getDate())}`;
}
