import { Ride, RideFilters } from '../types';
import { getRemainingSeats } from './fare';
import { isPastRide, matchesTimeFilter } from './time';

export function filterAndSortUpcomingRides(
  rides: Ride[],
  filters: RideFilters,
  now: Date = new Date()
): Ride[] {
  const originQuery = filters.origin.trim().toLowerCase();
  const destQuery = filters.destination.trim().toLowerCase();

  return rides
    .filter((ride) => {
      if (isPastRide(ride.departureTime, now)) {
        return false;
      }
      if (originQuery && !ride.origin.toLowerCase().includes(originQuery)) {
        return false;
      }
      if (destQuery && !ride.destination.toLowerCase().includes(destQuery)) {
        return false;
      }
      if (filters.availableOnly && getRemainingSeats(ride) <= 0) {
        return false;
      }
      if (!matchesTimeFilter(ride.departureTime, filters.timeRange, now)) {
        return false;
      }
      return true;
    })
    .sort(
      (a, b) =>
        new Date(a.departureTime).getTime() - new Date(b.departureTime).getTime()
    );
}

export function hasActiveFilters(filters: RideFilters): boolean {
  return Boolean(
    filters.origin.trim() ||
    filters.destination.trim() ||
    filters.availableOnly ||
    filters.timeRange !== 'all'
  );
}
