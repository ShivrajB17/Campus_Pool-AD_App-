import AsyncStorage from '@react-native-async-storage/async-storage';
import { CURRENT_SEED_VERSION, STORAGE_KEYS } from '../constants/storageKeys';
import { Ride, RideFilters, ThemePreference, User } from '../types';
import { createSeedRides } from '../utils/seedData';

export const DEFAULT_FILTERS: RideFilters = {
  origin: '',
  destination: '',
  availableOnly: false,
  timeRange: 'all',
};

function safeParseJson<T>(raw: string | null): T | null {
  if (!raw) {
    return null;
  }
  try {
    return JSON.parse(raw) as T;
  } catch {
    return null;
  }
}

function isValidUser(value: unknown): value is User {
  if (!value || typeof value !== 'object') {
    return false;
  }
  const u = value as Record<string, unknown>;
  return (
    typeof u.id === 'string' &&
    u.id.length > 0 &&
    typeof u.name === 'string' &&
    u.name.trim().length > 0 &&
    typeof u.phone === 'string' &&
    u.phone.trim().length > 0
  );
}

function isValidRide(value: unknown): value is Ride {
  if (!value || typeof value !== 'object') {
    return false;
  }
  const r = value as Record<string, unknown>;
  return (
    typeof r.id === 'string' &&
    typeof r.origin === 'string' &&
    typeof r.destination === 'string' &&
    typeof r.departureTime === 'string' &&
    typeof r.totalSeats === 'number' &&
    Number.isFinite(r.totalSeats) &&
    typeof r.totalFare === 'number' &&
    Number.isFinite(r.totalFare) &&
    typeof r.creatorId === 'string' &&
    typeof r.creatorName === 'string' &&
    typeof r.creatorPhone === 'string' &&
    Array.isArray(r.riders) &&
    typeof r.createdAt === 'string'
  );
}

function sanitizeFilters(value: unknown): RideFilters {
  if (!value || typeof value !== 'object') {
    return DEFAULT_FILTERS;
  }
  const f = value as Record<string, unknown>;
  const validRanges = ['all', 'today', 'tonight', 'tomorrow'] as const;
  const timeRange =
    typeof f.timeRange === 'string' &&
    (validRanges as readonly string[]).includes(f.timeRange)
      ? (f.timeRange as RideFilters['timeRange'])
      : 'all';

  return {
    origin: typeof f.origin === 'string' ? f.origin : '',
    destination: typeof f.destination === 'string' ? f.destination : '',
    availableOnly: typeof f.availableOnly === 'boolean' ? f.availableOnly : false,
    timeRange,
  };
}

export interface HydratedState {
  user: User | null;
  rides: Ride[];
  filters: RideFilters;
  themePreference: ThemePreference;
}

class StorageService {
  private ridesTimer: ReturnType<typeof setTimeout> | null = null;
  private filtersTimer: ReturnType<typeof setTimeout> | null = null;

  async hydrate(): Promise<HydratedState> {
    try {
      const entries = await AsyncStorage.multiGet([
        STORAGE_KEYS.USER_PROFILE,
        STORAGE_KEYS.RIDES,
        STORAGE_KEYS.FILTERS,
        STORAGE_KEYS.THEME_PREFERENCE,
        STORAGE_KEYS.SEED_VERSION,
      ]);

      const map = new Map<string, string | null>(entries);
      const parsedUser = safeParseJson<unknown>(
        map.get(STORAGE_KEYS.USER_PROFILE) ?? null
      );
      const user = isValidUser(parsedUser) ? parsedUser : null;

      const seedVersionRaw = map.get(STORAGE_KEYS.SEED_VERSION);
      const parsedRides = safeParseJson<unknown>(map.get(STORAGE_KEYS.RIDES) ?? null);
      let rides: Ride[] = [];

      if (Array.isArray(parsedRides)) {
        rides = parsedRides.filter(isValidRide);
      } else if (!seedVersionRaw) {
        rides = createSeedRides();
        await AsyncStorage.multiSet([
          [STORAGE_KEYS.RIDES, JSON.stringify(rides)],
          [STORAGE_KEYS.SEED_VERSION, String(CURRENT_SEED_VERSION)],
        ]);
      }

      const filters = sanitizeFilters(
        safeParseJson<unknown>(map.get(STORAGE_KEYS.FILTERS) ?? null)
      );

      const rawTheme = map.get(STORAGE_KEYS.THEME_PREFERENCE);
      const themePreference: ThemePreference =
        rawTheme === 'light' || rawTheme === 'dark' || rawTheme === 'system'
          ? rawTheme
          : 'system';

      return { user, rides, filters, themePreference };
    } catch {
      return {
        user: null,
        rides: createSeedRides(),
        filters: DEFAULT_FILTERS,
        themePreference: 'system',
      };
    }
  }

  async saveUser(user: User | null): Promise<void> {
    try {
      if (user) {
        await AsyncStorage.setItem(STORAGE_KEYS.USER_PROFILE, JSON.stringify(user));
      } else {
        await AsyncStorage.removeItem(STORAGE_KEYS.USER_PROFILE);
      }
    } catch {
      // Fail silently in offline/storage-restricted environments
    }
  }

  scheduleSaveRides(rides: Ride[], debounceMs = 250): void {
    if (this.ridesTimer) {
      clearTimeout(this.ridesTimer);
    }
    this.ridesTimer = setTimeout(() => {
      this.ridesTimer = null;
      AsyncStorage.multiSet([
        [STORAGE_KEYS.RIDES, JSON.stringify(rides)],
        [STORAGE_KEYS.SEED_VERSION, String(CURRENT_SEED_VERSION)],
      ]).catch(() => undefined);
    }, debounceMs);
  }

  async saveRidesImmediate(rides: Ride[]): Promise<void> {
    if (this.ridesTimer) {
      clearTimeout(this.ridesTimer);
      this.ridesTimer = null;
    }
    try {
      await AsyncStorage.multiSet([
        [STORAGE_KEYS.RIDES, JSON.stringify(rides)],
        [STORAGE_KEYS.SEED_VERSION, String(CURRENT_SEED_VERSION)],
      ]);
    } catch {
      // No-op
    }
  }

  scheduleSaveFilters(filters: RideFilters, debounceMs = 200): void {
    if (this.filtersTimer) {
      clearTimeout(this.filtersTimer);
    }
    this.filtersTimer = setTimeout(() => {
      this.filtersTimer = null;
      AsyncStorage.setItem(STORAGE_KEYS.FILTERS, JSON.stringify(filters)).catch(
        () => undefined
      );
    }, debounceMs);
  }

  async saveThemePreference(pref: ThemePreference): Promise<void> {
    try {
      await AsyncStorage.setItem(STORAGE_KEYS.THEME_PREFERENCE, pref);
    } catch {
      // No-op
    }
  }

  async resetDemoData(): Promise<Ride[]> {
    const fresh = createSeedRides();
    await this.saveRidesImmediate(fresh);
    return fresh;
  }
}

export const storageService = new StorageService();
