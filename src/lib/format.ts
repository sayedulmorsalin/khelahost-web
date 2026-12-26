const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const MONTHS = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec',
];

function pad2(n: number): string {
  return String(n).padStart(2, '0');
}

function formatTime12h(date: Date): string {
  const rawHours = date.getHours();
  const suffix = rawHours >= 12 ? 'PM' : 'AM';
  const hours = rawHours % 12 === 0 ? 12 : rawHours % 12;
  return `${pad2(hours)}:${pad2(date.getMinutes())} ${suffix}`;
}

/** e.g. "Fri, Dec 25 • 08:30 PM" */
export function formatDateTimeFull(date: Date): string {
  return `${WEEKDAYS[date.getDay()]}, ${MONTHS[date.getMonth()]} ${pad2(date.getDate())} • ${formatTime12h(date)}`;
}

/** e.g. "08:30 PM • Dec 25" */
export function formatTimeDateShort(date: Date): string {
  return `${formatTime12h(date)} • ${MONTHS[date.getMonth()]} ${pad2(date.getDate())}`;
}

/** e.g. "08:30 PM, Dec 25" */
export function formatTimeCommaDate(date: Date): string {
  return `${formatTime12h(date)}, ${MONTHS[date.getMonth()]} ${pad2(date.getDate())}`;
}

/** e.g. "Dec 25" */
export function formatMonthDay(date: Date): string {
  return `${MONTHS[date.getMonth()]} ${pad2(date.getDate())}`;
}

/** e.g. "08:30 PM" */
export function formatTimeOnly(date: Date): string {
  return formatTime12h(date);
}

/** e.g. "Dec 25, 2026 • 08:30 PM" */
export function formatTxDate(date: Date): string {
  return `${MONTHS[date.getMonth()]} ${pad2(date.getDate())}, ${date.getFullYear()} • ${formatTime12h(date)}`;
}

/** e.g. "Dec 25 • 08:30 PM" */
export function formatClaimDate(date: Date): string {
  return `${MONTHS[date.getMonth()]} ${pad2(date.getDate())} • ${formatTime12h(date)}`;
}

/** e.g. "Dec 25, 2026 – 08:30 PM" */
export function formatInviteDate(date: Date): string {
  return `${MONTHS[date.getMonth()]} ${pad2(date.getDate())}, ${date.getFullYear()} – ${formatTime12h(date)}`;
}

/** Format a Date to local `YYYY-MM-DDTHH:mm` for `<input type="datetime-local">` */
export function toDateTimeLocalValue(date: Date): string {
  return `${date.getFullYear()}-${pad2(date.getMonth() + 1)}-${pad2(date.getDate())}T${pad2(date.getHours())}:${pad2(date.getMinutes())}`;
}

export function padZero(n: number): string {
  return String(Math.max(0, n)).padStart(2, '0');
}
