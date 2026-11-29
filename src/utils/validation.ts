import { MAX_SEATS, MIN_SEATS, NOTES_MAX_LENGTH } from '../constants/presets';
import { ProfileFormErrors, RideFormErrors, RideFormInput } from '../types';

export function normalizePhone(raw: string): string {
  return raw.replace(/[\s\-()]/g, '').trim();
}

export function validateProfile(name: string, phone: string): ProfileFormErrors {
  const errors: ProfileFormErrors = {};
  const trimmedName = name.trim();
  const digitsOnly = phone.replace(/\D/g, '');

  if (!trimmedName) {
    errors.name = 'Please enter your name.';
  } else if (trimmedName.length < 2) {
    errors.name = 'Name must be at least 2 characters.';
  } else if (trimmedName.length > 50) {
    errors.name = 'Name must be 50 characters or fewer.';
  }

  if (!phone.trim()) {
    errors.phone = 'Please enter your phone number.';
  } else if (!/^\+?[0-9\s\-()]+$/.test(phone.trim())) {
    errors.phone = 'Phone number contains invalid characters.';
  } else if (digitsOnly.length < 10 || digitsOnly.length > 15) {
    errors.phone = 'Enter a valid 10–15 digit phone number.';
  }

  return errors;
}

export function validateRideForm(
  input: RideFormInput,
  now: Date = new Date()
): RideFormErrors {
  const errors: RideFormErrors = {};
  const origin = input.origin.trim();
  const destination = input.destination.trim();

  if (!origin) {
    errors.origin = 'Pickup location is required.';
  } else if (origin.length > 80) {
    errors.origin = 'Pickup location must be 80 characters or fewer.';
  }

  if (!destination) {
    errors.destination = 'Destination is required.';
  } else if (destination.length > 80) {
    errors.destination = 'Destination must be 80 characters or fewer.';
  } else if (origin && origin.toLowerCase() === destination.toLowerCase()) {
    errors.destination = 'Destination must be different from pickup.';
  }

  if (
    !(input.departureTime instanceof Date) ||
    Number.isNaN(input.departureTime.getTime())
  ) {
    errors.departureTime = 'Select a valid departure date and time.';
  } else if (input.departureTime.getTime() <= now.getTime()) {
    errors.departureTime = 'Departure time must be in the future.';
  }

  const parsedSeats = Number(input.totalSeats.trim());
  if (!input.totalSeats.trim()) {
    errors.totalSeats = 'Total seats is required.';
  } else if (
    !Number.isInteger(parsedSeats) ||
    parsedSeats < MIN_SEATS ||
    parsedSeats > MAX_SEATS
  ) {
    errors.totalSeats = `Seats must be a whole number between ${MIN_SEATS} and ${MAX_SEATS}.`;
  }

  const parsedFare = Number(input.totalFare.trim());
  if (!input.totalFare.trim()) {
    errors.totalFare = 'Total fare is required.';
  } else if (!Number.isFinite(parsedFare) || parsedFare <= 0) {
    errors.totalFare = 'Fare must be a positive amount.';
  } else if (parsedFare > 50000) {
    errors.totalFare = 'Fare cannot exceed ₹50,000.';
  }

  if (input.notes.trim().length > NOTES_MAX_LENGTH) {
    errors.notes = `Notes must be ${NOTES_MAX_LENGTH} characters or fewer.`;
  }

  return errors;
}

export function hasErrors<T extends object>(errors: T): boolean {
  return Object.values(errors).some((msg) => Boolean(msg));
}
