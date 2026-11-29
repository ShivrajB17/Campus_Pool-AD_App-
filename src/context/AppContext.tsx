import React, {
  createContext,
  useCallback,
  useEffect,
  useMemo,
  useReducer,
} from 'react';
import { DEFAULT_FILTERS, storageService } from '../services/storage';
import { Ride, RideFilters, ThemePreference, User } from '../types';
import { getRemainingSeats } from '../utils/fare';
import { generateId } from '../utils/id';

export interface CreateRidePayload {
  origin: string;
  destination: string;
  departureTime: string;
  totalSeats: number;
  totalFare: number;
  notes?: string;
}

export interface ActionResult {
  ok: boolean;
  error?: string;
  rideId?: string;
}

interface AppState {
  isHydrated: boolean;
  user: User | null;
  rides: Ride[];
  filters: RideFilters;
  themePreference: ThemePreference;
}

type AppAction =
  | {
      type: 'HYDRATE_SUCCESS';
      payload: {
        user: User | null;
        rides: Ride[];
        filters: RideFilters;
        themePreference: ThemePreference;
      };
    }
  | { type: 'SET_USER'; payload: User }
  | { type: 'CREATE_RIDE'; payload: Ride }
  | { type: 'JOIN_RIDE'; payload: { rideId: string; user: User } }
  | { type: 'LEAVE_RIDE'; payload: { rideId: string; userId: string } }
  | { type: 'CANCEL_RIDE'; payload: { rideId: string } }
  | { type: 'SET_FILTERS'; payload: Partial<RideFilters> }
  | { type: 'CLEAR_FILTERS' }
  | { type: 'SET_THEME'; payload: ThemePreference }
  | { type: 'RESET_DEMO_DATA'; payload: Ride[] };

const initialState: AppState = {
  isHydrated: false,
  user: null,
  rides: [],
  filters: DEFAULT_FILTERS,
  themePreference: 'system',
};

function appReducer(state: AppState, action: AppAction): AppState {
  switch (action.type) {
    case 'HYDRATE_SUCCESS':
      return {
        isHydrated: true,
        user: action.payload.user,
        rides: action.payload.rides,
        filters: action.payload.filters,
        themePreference: action.payload.themePreference,
      };
    case 'SET_USER': {
      const updatedUser = action.payload;
      const updatedRides = state.rides.map((ride) => {
        const isCreator = ride.creatorId === updatedUser.id;
        const hasRider = ride.riders.some((r) => r.id === updatedUser.id);
        if (!isCreator && !hasRider) {
          return ride;
        }
        return {
          ...ride,
          creatorName: isCreator ? updatedUser.name : ride.creatorName,
          creatorPhone: isCreator ? updatedUser.phone : ride.creatorPhone,
          riders: ride.riders.map((rider) =>
            rider.id === updatedUser.id
              ? { id: updatedUser.id, name: updatedUser.name, phone: updatedUser.phone }
              : rider
          ),
        };
      });
      return {
        ...state,
        user: updatedUser,
        rides: updatedRides,
      };
    }
    case 'CREATE_RIDE':
      return {
        ...state,
        rides: [action.payload, ...state.rides],
      };
    case 'JOIN_RIDE': {
      const { rideId, user } = action.payload;
      return {
        ...state,
        rides: state.rides.map((ride) => {
          if (ride.id !== rideId) {
            return ride;
          }
          const alreadyJoined = ride.riders.some((r) => r.id === user.id);
          if (alreadyJoined || getRemainingSeats(ride) <= 0) {
            return ride;
          }
          return {
            ...ride,
            riders: [
              ...ride.riders,
              { id: user.id, name: user.name, phone: user.phone },
            ],
          };
        }),
      };
    }
    case 'LEAVE_RIDE': {
      const { rideId, userId } = action.payload;
      return {
        ...state,
        rides: state.rides.map((ride) => {
          if (ride.id !== rideId || ride.creatorId === userId) {
            return ride;
          }
          return {
            ...ride,
            riders: ride.riders.filter((r) => r.id !== userId),
          };
        }),
      };
    }
    case 'CANCEL_RIDE':
      return {
        ...state,
        rides: state.rides.filter((ride) => ride.id !== action.payload.rideId),
      };
    case 'SET_FILTERS':
      return {
        ...state,
        filters: { ...state.filters, ...action.payload },
      };
    case 'CLEAR_FILTERS':
      return {
        ...state,
        filters: DEFAULT_FILTERS,
      };
    case 'SET_THEME':
      return {
        ...state,
        themePreference: action.payload,
      };
    case 'RESET_DEMO_DATA':
      return {
        ...state,
        rides: action.payload,
      };
    default:
      return state;
  }
}

export interface AppContextValue {
  state: AppState;
  saveProfile: (name: string, phone: string) => Promise<User>;
  createRide: (payload: CreateRidePayload) => ActionResult;
  joinRide: (rideId: string) => ActionResult;
  leaveRide: (rideId: string) => ActionResult;
  cancelRide: (rideId: string) => ActionResult;
  updateFilters: (partial: Partial<RideFilters>) => void;
  clearFilters: () => void;
  setThemePreference: (pref: ThemePreference) => void;
  resetDemoData: () => Promise<void>;
  refreshRides: () => Promise<void>;
}

export const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [state, dispatch] = useReducer(appReducer, initialState);

  useEffect(() => {
    let active = true;
    storageService.hydrate().then((hydrated) => {
      if (active) {
        dispatch({ type: 'HYDRATE_SUCCESS', payload: hydrated });
      }
    });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (state.isHydrated) {
      storageService.scheduleSaveRides(state.rides);
    }
  }, [state.isHydrated, state.rides]);

  useEffect(() => {
    if (state.isHydrated) {
      storageService.scheduleSaveFilters(state.filters);
    }
  }, [state.isHydrated, state.filters]);

  const saveProfile = useCallback(
    async (name: string, phone: string): Promise<User> => {
      const nextUser: User = {
        id: state.user?.id ?? generateId('user'),
        name: name.trim(),
        phone: phone.trim(),
      };
      dispatch({ type: 'SET_USER', payload: nextUser });
      await storageService.saveUser(nextUser);
      return nextUser;
    },
    [state.user?.id]
  );

  const createRide = useCallback(
    (payload: CreateRidePayload): ActionResult => {
      if (!state.user) {
        return { ok: false, error: 'Create your profile first.' };
      }
      const newRide: Ride = {
        id: generateId('ride'),
        origin: payload.origin.trim(),
        destination: payload.destination.trim(),
        departureTime: payload.departureTime,
        totalSeats: payload.totalSeats,
        totalFare: payload.totalFare,
        notes: payload.notes?.trim() ? payload.notes.trim() : undefined,
        creatorId: state.user.id,
        creatorName: state.user.name,
        creatorPhone: state.user.phone,
        riders: [
          {
            id: state.user.id,
            name: state.user.name,
            phone: state.user.phone,
          },
        ],
        createdAt: new Date().toISOString(),
      };
      dispatch({ type: 'CREATE_RIDE', payload: newRide });
      return { ok: true, rideId: newRide.id };
    },
    [state.user]
  );

  const joinRide = useCallback(
    (rideId: string): ActionResult => {
      if (!state.user) {
        return { ok: false, error: 'Profile required to join a ride.' };
      }
      const ride = state.rides.find((r) => r.id === rideId);
      if (!ride) {
        return { ok: false, error: 'Ride not found.' };
      }
      if (ride.riders.some((r) => r.id === state.user!.id)) {
        return { ok: false, error: 'You are already in this ride.' };
      }
      if (getRemainingSeats(ride) <= 0) {
        return { ok: false, error: 'This ride is already full.' };
      }
      dispatch({ type: 'JOIN_RIDE', payload: { rideId, user: state.user } });
      return { ok: true, rideId };
    },
    [state.rides, state.user]
  );

  const leaveRide = useCallback(
    (rideId: string): ActionResult => {
      if (!state.user) {
        return { ok: false, error: 'Profile not found.' };
      }
      const ride = state.rides.find((r) => r.id === rideId);
      if (!ride) {
        return { ok: false, error: 'Ride not found.' };
      }
      if (ride.creatorId === state.user.id) {
        return {
          ok: false,
          error: 'Creators cannot leave their own ride. Cancel it instead.',
        };
      }
      if (!ride.riders.some((r) => r.id === state.user!.id)) {
        return { ok: false, error: 'You are not in this ride.' };
      }
      dispatch({
        type: 'LEAVE_RIDE',
        payload: { rideId, userId: state.user.id },
      });
      return { ok: true, rideId };
    },
    [state.rides, state.user]
  );

  const cancelRide = useCallback(
    (rideId: string): ActionResult => {
      if (!state.user) {
        return { ok: false, error: 'Profile not found.' };
      }
      const ride = state.rides.find((r) => r.id === rideId);
      if (!ride) {
        return { ok: false, error: 'Ride not found.' };
      }
      if (ride.creatorId !== state.user.id) {
        return { ok: false, error: 'Only the creator can cancel this ride.' };
      }
      dispatch({ type: 'CANCEL_RIDE', payload: { rideId } });
      return { ok: true, rideId };
    },
    [state.rides, state.user]
  );

  const updateFilters = useCallback((partial: Partial<RideFilters>) => {
    dispatch({ type: 'SET_FILTERS', payload: partial });
  }, []);

  const clearFilters = useCallback(() => {
    dispatch({ type: 'CLEAR_FILTERS' });
  }, []);

  const setThemePreference = useCallback((pref: ThemePreference) => {
    dispatch({ type: 'SET_THEME', payload: pref });
    storageService.saveThemePreference(pref);
  }, []);

  const resetDemoData = useCallback(async () => {
    const fresh = await storageService.resetDemoData();
    dispatch({ type: 'RESET_DEMO_DATA', payload: fresh });
  }, []);

  const refreshRides = useCallback(async () => {
    const hydrated = await storageService.hydrate();
    dispatch({ type: 'HYDRATE_SUCCESS', payload: hydrated });
  }, []);

  const value = useMemo<AppContextValue>(
    () => ({
      state,
      saveProfile,
      createRide,
      joinRide,
      leaveRide,
      cancelRide,
      updateFilters,
      clearFilters,
      setThemePreference,
      resetDemoData,
      refreshRides,
    }),
    [
      state,
      saveProfile,
      createRide,
      joinRide,
      leaveRide,
      cancelRide,
      updateFilters,
      clearFilters,
      setThemePreference,
      resetDemoData,
      refreshRides,
    ]
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}
