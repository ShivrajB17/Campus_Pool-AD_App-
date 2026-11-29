import { Ionicons } from '@expo/vector-icons';
import React, { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { MIN_TOUCH_TARGET } from '../constants/theme';
import { useTheme } from '../hooks/useTheme';
import { triggerLightHaptic } from '../services/haptics';
import { RideFilters, TimeFilter } from '../types';
import { hasActiveFilters } from '../utils/filters';

interface FilterBarProps {
  filters: RideFilters;
  onChangeFilters: (partial: Partial<RideFilters>) => void;
  onClearFilters: () => void;
  resultCount: number;
}

const TIME_OPTIONS: { key: TimeFilter; label: string }[] = [
  { key: 'all', label: 'All times' },
  { key: 'today', label: 'Today' },
  { key: 'tonight', label: 'Tonight' },
  { key: 'tomorrow', label: 'Tomorrow' },
];

export function FilterBar({
  filters,
  onChangeFilters,
  onClearFilters,
  resultCount,
}: FilterBarProps) {
  const { theme } = useTheme();
  const [expanded, setExpanded] = useState(true);
  const active = hasActiveFilters(filters);

  return (
    <View
      style={[
        styles.container,
        {
          backgroundColor: theme.colors.surface,
          borderColor: theme.colors.border,
          borderRadius: theme.radii.lg,
        },
      ]}
    >
      <View style={styles.headerRow}>
        <Pressable
          onPress={() => {
            void triggerLightHaptic();
            setExpanded((prev) => !prev);
          }}
          accessibilityRole="button"
          accessibilityLabel={expanded ? 'Collapse filters' : 'Expand filters'}
          style={styles.toggleHeader}
        >
          <Ionicons name="options-outline" size={18} color={theme.colors.primary} />
          <Text style={[styles.headerTitle, { color: theme.colors.text }]}>
            Filters
          </Text>
          <Text style={[styles.countText, { color: theme.colors.textMuted }]}>
            · {resultCount} {resultCount === 1 ? 'ride' : 'rides'}
          </Text>
          <Ionicons
            name={expanded ? 'chevron-up' : 'chevron-down'}
            size={16}
            color={theme.colors.textMuted}
            style={styles.chevron}
          />
        </Pressable>

        {active ? (
          <Pressable
            onPress={() => {
              void triggerLightHaptic();
              onClearFilters();
            }}
            accessibilityRole="button"
            accessibilityLabel="Clear all filters"
            style={styles.clearBtn}
          >
            <Text style={[styles.clearText, { color: theme.colors.primary }]}>
              Clear all
            </Text>
          </Pressable>
        ) : null}
      </View>

      {expanded ? (
        <View style={styles.body}>
          <View style={styles.inputsRow}>
            <View
              style={[
                styles.searchBox,
                {
                  backgroundColor: theme.colors.background,
                  borderColor: theme.colors.border,
                },
              ]}
            >
              <Ionicons
                name="locate-outline"
                size={16}
                color={theme.colors.textMuted}
              />
              <TextInput
                value={filters.origin}
                onChangeText={(text) => onChangeFilters({ origin: text })}
                placeholder="From (origin)"
                placeholderTextColor={theme.colors.textMuted}
                accessibilityLabel="Filter by origin"
                style={[styles.searchInput, { color: theme.colors.text }]}
              />
              {filters.origin ? (
                <Pressable
                  onPress={() => onChangeFilters({ origin: '' })}
                  hitSlop={8}
                  accessibilityRole="button"
                  accessibilityLabel="Clear origin filter"
                >
                  <Ionicons
                    name="close-circle"
                    size={16}
                    color={theme.colors.textMuted}
                  />
                </Pressable>
              ) : null}
            </View>

            <View
              style={[
                styles.searchBox,
                {
                  backgroundColor: theme.colors.background,
                  borderColor: theme.colors.border,
                },
              ]}
            >
              <Ionicons name="flag-outline" size={16} color={theme.colors.textMuted} />
              <TextInput
                value={filters.destination}
                onChangeText={(text) => onChangeFilters({ destination: text })}
                placeholder="To (destination)"
                placeholderTextColor={theme.colors.textMuted}
                accessibilityLabel="Filter by destination"
                style={[styles.searchInput, { color: theme.colors.text }]}
              />
              {filters.destination ? (
                <Pressable
                  onPress={() => onChangeFilters({ destination: '' })}
                  hitSlop={8}
                  accessibilityRole="button"
                  accessibilityLabel="Clear destination filter"
                >
                  <Ionicons
                    name="close-circle"
                    size={16}
                    color={theme.colors.textMuted}
                  />
                </Pressable>
              ) : null}
            </View>
          </View>

          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.chipsRow}
            keyboardShouldPersistTaps="handled"
          >
            <Pressable
              onPress={() => {
                void triggerLightHaptic();
                onChangeFilters({ availableOnly: !filters.availableOnly });
              }}
              accessibilityRole="button"
              accessibilityLabel="Only rides with available seats"
              accessibilityState={{ selected: filters.availableOnly }}
              style={[
                styles.filterChip,
                {
                  backgroundColor: filters.availableOnly
                    ? theme.colors.successSoft
                    : theme.colors.chipBg,
                  borderColor: filters.availableOnly
                    ? theme.colors.success
                    : theme.colors.border,
                },
              ]}
            >
              <Ionicons
                name={
                  filters.availableOnly
                    ? 'checkmark-circle'
                    : 'checkmark-circle-outline'
                }
                size={15}
                color={
                  filters.availableOnly ? theme.colors.success : theme.colors.chipText
                }
              />
              <Text
                style={[
                  styles.filterChipText,
                  {
                    color: filters.availableOnly
                      ? theme.colors.success
                      : theme.colors.chipText,
                  },
                ]}
              >
                Seats open
              </Text>
            </Pressable>

            {TIME_OPTIONS.map((option) => {
              const selected = filters.timeRange === option.key;
              return (
                <Pressable
                  key={option.key}
                  onPress={() => {
                    void triggerLightHaptic();
                    onChangeFilters({ timeRange: option.key });
                  }}
                  accessibilityRole="button"
                  accessibilityLabel={`Filter by ${option.label}`}
                  accessibilityState={{ selected }}
                  style={[
                    styles.filterChip,
                    {
                      backgroundColor: selected
                        ? theme.colors.chipActiveBg
                        : theme.colors.chipBg,
                      borderColor: selected
                        ? theme.colors.chipActiveBg
                        : theme.colors.border,
                    },
                  ]}
                >
                  <Text
                    style={[
                      styles.filterChipText,
                      {
                        color: selected
                          ? theme.colors.chipActiveText
                          : theme.colors.chipText,
                      },
                    ]}
                  >
                    {option.label}
                  </Text>
                </Pressable>
              );
            })}
          </ScrollView>
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    borderWidth: 1,
    padding: 12,
    marginBottom: 12,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    minHeight: MIN_TOUCH_TARGET - 8,
  },
  toggleHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    minHeight: MIN_TOUCH_TARGET - 8,
  },
  headerTitle: {
    fontSize: 14,
    fontWeight: '700',
    marginLeft: 6,
  },
  countText: {
    fontSize: 13,
    marginLeft: 4,
  },
  chevron: {
    marginLeft: 6,
  },
  clearBtn: {
    minHeight: MIN_TOUCH_TARGET - 8,
    paddingHorizontal: 8,
    justifyContent: 'center',
  },
  clearText: {
    fontSize: 13,
    fontWeight: '700',
  },
  body: {
    marginTop: 8,
  },
  inputsRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 10,
  },
  searchBox: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 10,
    minHeight: MIN_TOUCH_TARGET,
    gap: 6,
  },
  searchInput: {
    flex: 1,
    fontSize: 14,
    paddingVertical: 8,
  },
  chipsRow: {
    gap: 8,
    paddingRight: 4,
  },
  filterChip: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: MIN_TOUCH_TARGET - 8,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 9999,
    borderWidth: 1,
    gap: 5,
  },
  filterChipText: {
    fontSize: 13,
    fontWeight: '600',
  },
});
