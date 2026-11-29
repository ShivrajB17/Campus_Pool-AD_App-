import { hasErrors, validateProfile, validateRideForm } from '../validation';

describe('validation utilities', () => {
  const now = new Date(2026, 10, 29, 14, 0, 0);

  it('validates user profile fields', () => {
    expect(hasErrors(validateProfile('Ananya Sharma', '+91 9876543210'))).toBe(false);

    const emptyErrors = validateProfile('', '');
    expect(emptyErrors.name).toBeDefined();
    expect(emptyErrors.phone).toBeDefined();

    const shortPhone = validateProfile('Sam', '12345');
    expect(shortPhone.name).toBeUndefined();
    expect(shortPhone.phone).toBeDefined();
  });

  it('validates ride form fields and enforces business rules', () => {
    const valid = validateRideForm(
      {
        origin: 'Main Gate',
        destination: 'Airport',
        departureTime: new Date(2026, 10, 29, 16, 0, 0),
        totalSeats: '4',
        totalFare: '600',
        notes: 'Splitting UberXL',
      },
      now
    );
    expect(hasErrors(valid)).toBe(false);

    const sameRoute = validateRideForm(
      {
        origin: 'Main Gate',
        destination: 'main gate',
        departureTime: new Date(2026, 10, 29, 13, 0, 0),
        totalSeats: '9',
        totalFare: '-50',
        notes: 'x'.repeat(201),
      },
      now
    );
    expect(sameRoute.destination).toBeDefined();
    expect(sameRoute.departureTime).toBeDefined();
    expect(sameRoute.totalSeats).toBeDefined();
    expect(sameRoute.totalFare).toBeDefined();
    expect(sameRoute.notes).toBeDefined();
  });
});
