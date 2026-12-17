/** Describes a reminder the same way the backend builds it (backend/services/reminder.js). */

export const WEEKDAYS = [
  { code: 'MO', short: 'Mon' },
  { code: 'TU', short: 'Tue' },
  { code: 'WE', short: 'Wed' },
  { code: 'TH', short: 'Thu' },
  { code: 'FR', short: 'Fri' },
  { code: 'SA', short: 'Sat' },
  { code: 'SU', short: 'Sun' },
];

export const DURATIONS = [1, 3, 6, 12];
export const TIMES = [
  { value: '07:00', label: 'Morning' },
  { value: '13:00', label: 'Afternoon' },
  { value: '19:00', label: 'Evening' },
];

/** Local date as YYYY-MM-DD, the format of <input type="date">. */
export const toDateInput = (d = new Date()) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

const parseDate = (value) => {
  const [y, m, d] = value.split('-').map(Number);
  return new Date(y, m - 1, d);
};

export const weekdayCode = (date) => WEEKDAYS[(parseDate(date).getDay() + 6) % 7].code;

/** Weekly defaults: starts today, or tomorrow once today's time has passed. */
export function defaultReminder(now = new Date()) {
  const time = '09:00';
  const start = new Date(now);
  if (start.getHours() >= 9) start.setDate(start.getDate() + 1);
  return { frequency: 'weekly', date: toDateInput(start), time, days: [], months: 12 };
}

const formatDate = (d) =>
  d.toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' });

const formatTime = (time) => {
  const [h, m] = time.split(':').map(Number);
  return `${h % 12 || 12}:${String(m).padStart(2, '0')} ${h < 12 ? 'AM' : 'PM'}`;
};

const ordinal = (n) => `${n}${[11, 12, 13].includes(n % 100) ? 'th' : { 1: 'st', 2: 'nd', 3: 'rd' }[n % 10] || 'th'}`;

/** Days chosen for a weekly reminder; the start date's weekday when none are picked. */
export const chosenDays = ({ date, days }) => (days.length ? days : [weekdayCode(date)]);

/** Plain-language summary, or null while the date or time is empty. */
export function describeReminder(reminder) {
  const { frequency, date, time, months } = reminder;
  if (!frequency || !date || !time) return null;

  const start = parseDate(date);
  const y = start.getFullYear();
  const m = start.getMonth() + months;
  const day = start.getDate();
  const end = new Date(y, m, Math.min(day, new Date(y, m + 1, 0).getDate()));
  const days = chosenDays(reminder);

  const dates = [];
  for (const d = new Date(start); d <= end; d.setDate(d.getDate() + 1)) {
    const lastOfMonth = new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate();
    if (
      frequency === 'daily' ||
      (frequency === 'weekly' && days.includes(weekdayCode(toDateInput(d)))) ||
      (frequency === 'monthly' && d.getDate() === Math.min(day, lastOfMonth))
    ) {
      dates.push(new Date(d));
    }
  }

  const names = WEEKDAYS.filter((w) => days.includes(w.code)).map((w) => w.short);
  const repeat = {
    daily: 'Every day',
    weekly: `Every ${names.join(', ')}`,
    monthly: `Monthly on the ${ordinal(day)}${day > 28 ? ' (or the last day)' : ''}`,
  }[frequency];

  return {
    repeat: `${repeat} at ${formatTime(time)}`,
    first: formatDate(dates[0]),
    last: formatDate(dates[dates.length - 1]),
    count: dates.length,
    firstPassed: new Date(`${toDateInput(dates[0])}T${time}`) <= new Date(),
  };
}
