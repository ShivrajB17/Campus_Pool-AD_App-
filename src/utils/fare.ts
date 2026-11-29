import { Ride } from '../types';

export type SeatStatus = 'available' | 'low' | 'full';

export function getOccupiedSeats(ride: Pick<Ride, 'riders'>): number {
  return ride.riders.length;
}

export function getRemainingSeats(ride: Pick<Ride, 'totalSeats' | 'riders'>): number {
  return Math.max(0, ride.totalSeats - getOccupiedSeats(ride));
}

export function calculatePerPersonFare(
  totalFare: number,
  occupiedSeats: number
): number {
  if (totalFare <= 0) {
    return 0;
  }
  const divisor = Math.max(1, occupiedSeats);
  return Math.round((totalFare / divisor) * 100) / 100;
}

export function getPerPersonFare(ride: Pick<Ride, 'totalFare' | 'riders'>): number {
  return calculatePerPersonFare(ride.totalFare, getOccupiedSeats(ride));
}

export function formatInr(amount: number): string {
  const rounded = Math.round(amount * 100) / 100;
  if (Number.isInteger(rounded)) {
    return `₹${rounded}`;
  }
  return `₹${rounded.toFixed(2).replace(/0$/, '')}`;
}

export function getSeatStatus(ride: Pick<Ride, 'totalSeats' | 'riders'>): SeatStatus {
  const remaining = getRemainingSeats(ride);
  if (remaining === 0) {
    return 'full';
  }
  if (remaining === 1) {
    return 'low';
  }
  return 'available';
}
