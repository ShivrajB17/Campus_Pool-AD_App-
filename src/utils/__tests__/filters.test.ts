import { filterAndSortUpcomingRides, hasActiveFilters } from '../filters';
import { Ride, RideFilters } from '../../types';

const now = new Date(2026, 10, 29, 14, 0, 0);

const makeRide = (overrides: Partial<Ride>): Ride => ({
  id: 'r',
  origin: 'Main Gate',
  destination: 'Airport',
  departureTime: new Date(2026, 10, 29, 16, 0, 0).toISOString(),
  totalSeats: 4,
  totalFare: 400,
  creatorId: 'u1',
  creatorName: 'Aarav',
  creatorPhone: '9876543210',
  riders: [{ id: 'u1', name: 'Aarav', phone: '9876543210' }],
  createdAt: now.toISOString(),
  ...overrides,
});

describe('ride filtering and sorting', () => {
  const rides: Ride[] = [
    makeRide({
      id: 'past',
      departureTime: new Date(2026, 10, 29, 13, 0, 0).toISOString(),
    }),
    makeRide({
      id: 'tomorrow',
      origin: 'Hostel Block A',
      destination: 'Railway Station',
      departureTime: new Date(2026, 10, 30, 9, 0, 0).toISOString(),
    }),
    makeRide({
      id: 'tonight-full',
      origin: 'Main Gate',
      destination: 'City Mall',
      departureTime: new Date(2026, 10, 29, 20, 0, 0).toISOString(),
      totalSeats: 1,
    }),
    makeRide({
      id: 'today-soon',
      origin: 'Main Gate',
      destination: 'City Mall',
      departureTime: new Date(2026, 10, 29, 15, 0, 0).toISOString(),
    }),
  ];

  const defaultFilters: RideFilters = {
    origin: '',
    destination: '',
    availableOnly: false,
    timeRange: 'all',
  };

  it('hides past rides and sorts by soonest departure', () => {
    const result = filterAndSortUpcomingRides(rides, defaultFilters, now);
    expect(result.map((r) => r.id)).toEqual(['today-soon', 'tonight-full', 'tomorrow']);
  });

  it('filters individually and in combination', () => {
    const combined: RideFilters = {
      origin: 'main',
      destination: 'mall',
      availableOnly: true,
      timeRange: 'today',
    };
    const result = filterAndSortUpcomingRides(rides, combined, now);
    expect(result.map((r) => r.id)).toEqual(['today-soon']);
    expect(hasActiveFilters(combined)).toBe(true);
    expect(hasActiveFilters(defaultFilters)).toBe(false);
  });
});
