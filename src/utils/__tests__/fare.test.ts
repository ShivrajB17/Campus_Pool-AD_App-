import {
  calculatePerPersonFare,
  formatInr,
  getOccupiedSeats,
  getPerPersonFare,
  getRemainingSeats,
  getSeatStatus,
} from '../fare';
import { Ride } from '../../types';

const baseRide: Ride = {
  id: 'r1',
  origin: 'Main Gate',
  destination: 'Airport',
  departureTime: '2026-12-01T10:00:00.000Z',
  totalSeats: 4,
  totalFare: 500,
  creatorId: 'u1',
  creatorName: 'Aarav',
  creatorPhone: '9876543210',
  riders: [{ id: 'u1', name: 'Aarav', phone: '9876543210' }],
  createdAt: '2026-12-01T08:00:00.000Z',
};

describe('fare utilities', () => {
  it('computes occupied and remaining seats', () => {
    expect(getOccupiedSeats(baseRide)).toBe(1);
    expect(getRemainingSeats(baseRide)).toBe(3);

    const twoRiders = {
      ...baseRide,
      riders: [...baseRide.riders, { id: 'u2', name: 'Diya', phone: '9876543211' }],
    };
    expect(getOccupiedSeats(twoRiders)).toBe(2);
    expect(getRemainingSeats(twoRiders)).toBe(2);
  });

  it('clamps remaining seats at zero', () => {
    const overfull = {
      ...baseRide,
      totalSeats: 1,
      riders: [
        { id: 'u1', name: 'A', phone: '1' },
        { id: 'u2', name: 'B', phone: '2' },
      ],
    };
    expect(getRemainingSeats(overfull)).toBe(0);
  });

  it('calculates per-person fare rounded to 2 decimals and updates as riders join/leave', () => {
    expect(getPerPersonFare(baseRide)).toBe(500);

    const threeRiders = {
      ...baseRide,
      riders: [
        { id: 'u1', name: 'A', phone: '1' },
        { id: 'u2', name: 'B', phone: '2' },
        { id: 'u3', name: 'C', phone: '3' },
      ],
    };
    expect(getPerPersonFare(threeRiders)).toBe(166.67);
    expect(calculatePerPersonFare(250, 2)).toBe(125);
    expect(calculatePerPersonFare(0, 2)).toBe(0);
  });

  it('formats INR amounts cleanly', () => {
    expect(formatInr(500)).toBe('₹500');
    expect(formatInr(166.67)).toBe('₹166.67');
    expect(formatInr(125.5)).toBe('₹125.5');
  });

  it('returns correct seat status badges', () => {
    expect(getSeatStatus(baseRide)).toBe('available');
    expect(
      getSeatStatus({
        ...baseRide,
        totalSeats: 2,
      })
    ).toBe('low');
    expect(
      getSeatStatus({
        ...baseRide,
        totalSeats: 1,
      })
    ).toBe('full');
  });
});
