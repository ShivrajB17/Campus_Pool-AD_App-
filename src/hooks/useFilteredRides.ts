import { useMemo } from 'react';
import { filterAndSortUpcomingRides, hasActiveFilters } from '../utils/filters';
import { useAppState } from './useAppState';

export function useFilteredRides() {
  const {
    state: { rides, filters },
  } = useAppState();

  const filteredRides = useMemo(
    () => filterAndSortUpcomingRides(rides, filters),
    [rides, filters]
  );

  const isFiltering = useMemo(() => hasActiveFilters(filters), [filters]);

  return {
    filteredRides,
    isFiltering,
    filters,
  };
}
