/**
 * Date utility functions
 */

export function formatDate(date: Date | string): string {
  const d = typeof date === 'string' ? new Date(date) : date;
  return d.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export function formatTime(date: Date | string): string {
  const d = typeof date === 'string' ? new Date(date) : date;
  return d.toLocaleTimeString('en-US', {
    hour: 'numeric',
    minute: '2-digit',
  });
}

export function formatDateTime(date: Date | string): string {
  return `${formatDate(date)} ${formatTime(date)}`;
}

export function isDateInRange(date: Date | string, start: Date | string, end: Date | string): boolean {
  const d = typeof date === 'string' ? new Date(date) : date;
  const s = typeof start === 'string' ? new Date(start) : start;
  const e = typeof end === 'string' ? new Date(end) : end;
  return d >= s && d <= e;
}

export function isTripActive(startDate: Date | string, endDate: Date | string): boolean {
  const now = new Date();
  return isDateInRange(now, startDate, endDate);
}

/**
 * Countdown text for a trip (e.g. "In 5 days", "Tomorrow", "Today", "Ongoing", "Ended").
 */
export function countdownToTrip(startDate: Date | string, endDate: Date | string): string {
  const now = new Date();
  const start = typeof startDate === 'string' ? new Date(startDate) : startDate;
  const end = typeof endDate === 'string' ? new Date(endDate) : endDate;
  const startDay = new Date(start.getFullYear(), start.getMonth(), start.getDate()).getTime();
  const endDay = new Date(end.getFullYear(), end.getMonth(), end.getDate()).getTime();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
  const oneDayMs = 24 * 60 * 60 * 1000;

  if (today > endDay) return 'Ended';
  if (today >= startDay && today <= endDay) return 'Ongoing';
  const daysUntil = Math.ceil((startDay - today) / oneDayMs);
  if (daysUntil === 0) return 'Starts tomorrow';
  if (daysUntil === 1) return 'Tomorrow';
  if (daysUntil <= 7) return `In ${daysUntil} days`;
  if (daysUntil <= 30) return `In ${Math.ceil(daysUntil / 7)} weeks`;
  return `In ${daysUntil} days`;
}

/**
 * From a list of trips sorted by start_date, return the "current" trip (today in range)
 * or the next upcoming trip. Used as default selection for the trip dropdown.
 */
export function getCurrentOrNextTrip<T extends { start_date: string; end_date: string }>(trips: T[]): T | null {
  if (!trips.length) return null;
  const now = new Date();
  const sorted = [...trips].sort(
    (a, b) => new Date(a.start_date).getTime() - new Date(b.start_date).getTime()
  );
  const current = sorted.find(
    (t) => new Date(t.start_date) <= now && new Date(t.end_date) >= now
  );
  if (current) return current;
  const next = sorted.find((t) => new Date(t.start_date) > now);
  if (next) return next;
  return sorted[sorted.length - 1] ?? null;
}
