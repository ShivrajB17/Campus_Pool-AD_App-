export interface Rider {
  id: string;
  name: string;
  phone: string;
}

export interface User {
  id: string;
  name: string;
  phone: string;
}

export interface Ride {
  id: string;
  origin: string;
  destination: string;
  departureTime: string; // ISO 8601
  totalSeats: number;
  totalFare: number;
  notes?: string;
  creatorId: string;
  creatorName: string;
  creatorPhone: string;
  riders: Rider[]; // Creator counts as the first occupied seat
  createdAt: string; // ISO 8601
}

export type TimeFilter = 'all' | 'today' | 'tonight' | 'tomorrow';

export interface RideFilters {
  origin: string;
  destination: string;
  availableOnly: boolean;
  timeRange: TimeFilter;
}

export type ThemePreference = 'system' | 'light' | 'dark';

export type MyRidesSegment = 'created' | 'joined' | 'past';

export interface RideFormInput {
  origin: string;
  destination: string;
  departureTime: Date;
  totalSeats: string;
  totalFare: string;
  notes: string;
}

export interface RideFormErrors {
  origin?: string;
  destination?: string;
  departureTime?: string;
  totalSeats?: string;
  totalFare?: string;
  notes?: string;
}

export interface ProfileFormErrors {
  name?: string;
  phone?: string;
}
