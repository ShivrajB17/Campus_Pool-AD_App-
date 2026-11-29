import { Ride } from '../types';

function minutesFromNow(base: Date, minutes: number): string {
  return new Date(base.getTime() + minutes * 60 * 1000).toISOString();
}

function todayOrFutureAtHour(
  base: Date,
  hour: number,
  minute: number,
  addDays = 0
): string {
  const date = new Date(
    base.getFullYear(),
    base.getMonth(),
    base.getDate() + addDays,
    hour,
    minute,
    0,
    0
  );
  if (date.getTime() <= base.getTime() + 15 * 60 * 1000 && addDays === 0) {
    return minutesFromNow(base, 45 + minute);
  }
  return date.toISOString();
}

export function createSeedRides(now: Date = new Date()): Ride[] {
  const createdAt = new Date(now.getTime() - 2 * 60 * 60 * 1000).toISOString();

  return [
    {
      id: 'seed_ride_1',
      origin: 'Main Gate',
      destination: 'Railway Station',
      departureTime: minutesFromNow(now, 40),
      totalSeats: 4,
      totalFare: 320,
      notes: 'Booked a cab near Gate 1 security booth. 2 medium bags fit easily.',
      creatorId: 'seed_u1',
      creatorName: 'Rohan Mehta',
      creatorPhone: '+919820112233',
      riders: [
        { id: 'seed_u1', name: 'Rohan Mehta', phone: '+919820112233' },
        { id: 'seed_u2', name: 'Ishita Nair', phone: '+919820223344' },
      ],
      createdAt,
    },
    {
      id: 'seed_ride_2',
      origin: 'Hostel Block A',
      destination: 'Airport',
      departureTime: minutesFromNow(now, 95),
      totalSeats: 4,
      totalFare: 780,
      notes: 'Heading to Terminal 2. Splitting toll + airport pickup fee equally.',
      creatorId: 'seed_u3',
      creatorName: 'Kabir Verma',
      creatorPhone: '+919811445566',
      riders: [
        { id: 'seed_u3', name: 'Kabir Verma', phone: '+919811445566' },
        { id: 'seed_u4', name: 'Sneha Kulkarni', phone: '+919811778899' },
        { id: 'seed_u5', name: 'Arjun Rao', phone: '+919845001122' },
      ],
      createdAt,
    },
    {
      id: 'seed_ride_3',
      origin: 'Library',
      destination: 'City Mall',
      departureTime: todayOrFutureAtHour(now, 19, 15, 0),
      totalSeats: 3,
      totalFare: 210,
      notes: 'Auto or mini cab after evening study session.',
      creatorId: 'seed_u6',
      creatorName: 'Meera Joshi',
      creatorPhone: '+919765432109',
      riders: [{ id: 'seed_u6', name: 'Meera Joshi', phone: '+919765432109' }],
      createdAt,
    },
    {
      id: 'seed_ride_4',
      origin: 'Hostel Block B',
      destination: 'Railway Station',
      departureTime: todayOrFutureAtHour(now, 21, 0, 0),
      totalSeats: 4,
      totalFare: 360,
      notes: 'Catching the 10:15 PM overnight train. Leaving sharp on time.',
      creatorId: 'seed_u7',
      creatorName: 'Vikram Singh',
      creatorPhone: '+919900112233',
      riders: [
        { id: 'seed_u7', name: 'Vikram Singh', phone: '+919900112233' },
        { id: 'seed_u8', name: 'Tanvi Deshmukh', phone: '+919900223344' },
        { id: 'seed_u9', name: 'Dev Patel', phone: '+919900334455' },
        { id: 'seed_u10', name: 'Neha Gupta', phone: '+919900445566' },
      ],
      createdAt,
    },
    {
      id: 'seed_ride_5',
      origin: 'Off-campus PG Area',
      destination: 'Main Gate',
      departureTime: todayOrFutureAtHour(now, 8, 30, 1),
      totalSeats: 3,
      totalFare: 150,
      notes: 'Morning 9 AM lecture commute from Green Park PG lane.',
      creatorId: 'seed_u11',
      creatorName: 'Siddharth Iyer',
      creatorPhone: '+919880123456',
      riders: [{ id: 'seed_u11', name: 'Siddharth Iyer', phone: '+919880123456' }],
      createdAt,
    },
    {
      id: 'seed_ride_6',
      origin: 'Main Gate',
      destination: 'Airport',
      departureTime: todayOrFutureAtHour(now, 6, 45, 1),
      totalSeats: 4,
      totalFare: 720,
      notes: 'Early morning flight, sedan booked with ample boot space.',
      creatorId: 'seed_u12',
      creatorName: 'Priya Menon',
      creatorPhone: '+919845678901',
      riders: [
        { id: 'seed_u12', name: 'Priya Menon', phone: '+919845678901' },
        { id: 'seed_u13', name: 'Aditya Kapoor', phone: '+919845987654' },
      ],
      createdAt,
    },
    {
      id: 'seed_ride_7',
      origin: 'City Mall',
      destination: 'Hostel Block A',
      departureTime: todayOrFutureAtHour(now, 22, 15, 0),
      totalSeats: 4,
      totalFare: 260,
      notes: 'Returning after dinner/movie near West Gate entrance.',
      creatorId: 'seed_u14',
      creatorName: 'Zoya Khan',
      creatorPhone: '+919819283746',
      riders: [
        { id: 'seed_u14', name: 'Zoya Khan', phone: '+919819283746' },
        { id: 'seed_u15', name: 'Nikhil Bansal', phone: '+919819374655' },
      ],
      createdAt,
    },
    {
      id: 'seed_ride_8',
      origin: 'Railway Station',
      destination: 'Hostel Block B',
      departureTime: todayOrFutureAtHour(now, 11, 20, 1),
      totalSeats: 4,
      totalFare: 340,
      notes: 'Arriving on Shatabdi Express, meeting near Platform 1 exit.',
      creatorId: 'seed_u16',
      creatorName: 'Harshvardhan Roy',
      creatorPhone: '+919739112244',
      riders: [{ id: 'seed_u16', name: 'Harshvardhan Roy', phone: '+919739112244' }],
      createdAt,
    },
    {
      id: 'seed_ride_9',
      origin: 'Main Gate',
      destination: 'Off-campus PG Area',
      departureTime: minutesFromNow(now, 150),
      totalSeats: 3,
      totalFare: 180,
      notes: 'Quick share ride after lab hours.',
      creatorId: 'seed_u17',
      creatorName: 'Ritika Sen',
      creatorPhone: '+919830556677',
      riders: [
        { id: 'seed_u17', name: 'Ritika Sen', phone: '+919830556677' },
        { id: 'seed_u18', name: 'Pranav Kulkarni', phone: '+919830778899' },
      ],
      createdAt,
    },
  ];
}
