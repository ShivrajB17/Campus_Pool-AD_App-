import { formatDepartureTime, isPastRide, matchesTimeFilter } from '../time';

describe('time utilities', () => {
  const now = new Date(2026, 10, 29, 14, 0, 0); // Nov 29, 2026, 2:00 PM local

  it('formats same-day, tomorrow, and future dates nicely', () => {
    const todayEvening = new Date(2026, 10, 29, 18, 30, 0).toISOString();
    expect(formatDepartureTime(todayEvening, now)).toBe('Today, 6:30 PM');

    const tomorrowMorning = new Date(2026, 10, 30, 8, 5, 0).toISOString();
    expect(formatDepartureTime(tomorrowMorning, now)).toBe('Tomorrow, 8:05 AM');

    const later = new Date(2026, 11, 2, 12, 0, 0).toISOString();
    const formatted = formatDepartureTime(later, now);
    expect(formatted).toContain('12:00 PM');
    expect(formatted).toContain('Dec 2');
  });

  it('identifies past rides accurately', () => {
    const past = new Date(2026, 10, 29, 13, 59, 0).toISOString();
    const future = new Date(2026, 10, 29, 14, 1, 0).toISOString();
    expect(isPastRide(past, now)).toBe(true);
    expect(isPastRide(now.toISOString(), now)).toBe(true);
    expect(isPastRide(future, now)).toBe(false);
  });

  it('filters today, tonight, and tomorrow correctly', () => {
    const todayAfternoon = new Date(2026, 10, 29, 16, 0, 0).toISOString();
    const todayNight = new Date(2026, 10, 29, 20, 30, 0).toISOString();
    const tomorrowMorning = new Date(2026, 10, 30, 9, 0, 0).toISOString();

    expect(matchesTimeFilter(todayAfternoon, 'all', now)).toBe(true);
    expect(matchesTimeFilter(todayAfternoon, 'today', now)).toBe(true);
    expect(matchesTimeFilter(todayAfternoon, 'tonight', now)).toBe(false);

    expect(matchesTimeFilter(todayNight, 'today', now)).toBe(true);
    expect(matchesTimeFilter(todayNight, 'tonight', now)).toBe(true);
    expect(matchesTimeFilter(todayNight, 'tomorrow', now)).toBe(false);

    expect(matchesTimeFilter(tomorrowMorning, 'tomorrow', now)).toBe(true);
    expect(matchesTimeFilter(tomorrowMorning, 'today', now)).toBe(false);
  });
});
