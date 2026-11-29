import { TimeFilter } from '../types';

function isSameLocalDay(a: Date, b: Date): boolean {
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  );
}

function formatTimeOfDay(date: Date): string {
  const hours = date.getHours();
  const minutes = date.getMinutes();
  const period = hours >= 12 ? 'PM' : 'AM';
  const displayHour = hours % 12 === 0 ? 12 : hours % 12;
  const displayMinutes = minutes.toString().padStart(2, '0');
  return `${displayHour}:${displayMinutes} ${period}`;
}

export function formatDepartureTime(isoString: string, now: Date = new Date()): string {
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) {
    return 'Invalid time';
  }

  const timePart = formatTimeOfDay(date);
  if (isSameLocalDay(date, now)) {
    return `Today, ${timePart}`;
  }

  const tomorrow = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
  if (isSameLocalDay(date, tomorrow)) {
    return `Tomorrow, ${timePart}`;
  }

  const yesterday = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 1);
  if (isSameLocalDay(date, yesterday)) {
    return `Yesterday, ${timePart}`;
  }

  const weekday = date.toLocaleDateString('en-US', { weekday: 'short' });
  const month = date.toLocaleDateString('en-US', { month: 'short' });
  const day = date.getDate();
  return `${weekday}, ${month} ${day}, ${timePart}`;
}

export function isPastRide(isoString: string, now: Date = new Date()): boolean {
  const timestamp = new Date(isoString).getTime();
  if (Number.isNaN(timestamp)) {
    return true;
  }
  return timestamp <= now.getTime();
}

export function matchesTimeFilter(
  isoString: string,
  filter: TimeFilter,
  now: Date = new Date()
): boolean {
  if (filter === 'all') {
    return true;
  }

  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) {
    return false;
  }

  if (filter === 'today') {
    return isSameLocalDay(date, now);
  }

  if (filter === 'tonight') {
    return isSameLocalDay(date, now) && date.getHours() >= 18;
  }

  const tomorrow = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
  return isSameLocalDay(date, tomorrow);
}

export function getDefaultDepartureDate(now: Date = new Date()): Date {
  const target = new Date(now.getTime() + 45 * 60 * 1000);
  const minutes = target.getMinutes();
  const roundedMinutes = Math.ceil(minutes / 5) * 5;
  target.setMinutes(roundedMinutes, 0, 0);
  return target;
}
