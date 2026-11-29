import { Ionicons } from '@expo/vector-icons';
import { BottomTabNavigationProp } from '@react-navigation/bottom-tabs';
import { CompositeNavigationProp, useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import React, { useCallback, useState } from 'react';
import {
  FlatList,
  Pressable,
  RefreshControl,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { EmptyState, FilterBar, RideCard } from '../components';
import { MIN_TOUCH_TARGET } from '../constants/theme';
import { useAppState } from '../hooks/useAppState';
import { useFilteredRides } from '../hooks/useFilteredRides';
import { useTheme } from '../hooks/useTheme';
import { MainTabParamList, RootStackParamList } from '../navigation/types';
import { triggerLightHaptic } from '../services/haptics';
import { Ride } from '../types';

type FeedNavProp = CompositeNavigationProp<
  BottomTabNavigationProp<MainTabParamList, 'Feed'>,
  NativeStackNavigationProp<RootStackParamList>
>;

export function RideFeedScreen() {
  const { theme } = useTheme();
  const navigation = useNavigation<FeedNavProp>();
  const {
    state: { user },
    updateFilters,
    clearFilters,
    refreshRides,
  } = useAppState();
  const { filteredRides, isFiltering, filters } = useFilteredRides();
  const [refreshing, setRefreshing] = useState(false);

  const handleRefresh = useCallback(async () => {
    setRefreshing(true);
    try {
      await refreshRides();
    } finally {
      setRefreshing(false);
    }
  }, [refreshRides]);

  const renderRide = useCallback(
    ({ item }: { item: Ride }) => (
      <RideCard
        ride={item}
        currentUserId={user?.id}
        onPress={() => navigation.navigate('RideDetails', { rideId: item.id })}
      />
    ),
    [navigation, user?.id]
  );

  return (
    <SafeAreaView
      edges={['top']}
      style={[styles.safe, { backgroundColor: theme.colors.background }]}
    >
      <View style={styles.header}>
        <View style={styles.headerText}>
          <Text style={[styles.title, { color: theme.colors.text }]}>CampusPool</Text>
          <Text
            style={[styles.subtitle, { color: theme.colors.textSecondary }]}
            numberOfLines={1}
          >
            Upcoming shared rides · soonest first
          </Text>
        </View>
        <Pressable
          onPress={() => {
            void triggerLightHaptic();
            navigation.navigate('Post');
          }}
          accessibilityRole="button"
          accessibilityLabel="Post a new ride"
          style={({ pressed }) => [
            styles.postPill,
            {
              backgroundColor: theme.colors.primary,
              opacity: pressed ? 0.85 : 1,
            },
          ]}
        >
          <Ionicons name="add" size={18} color="#FFFFFF" />
          <Text style={styles.postPillText}>Post</Text>
        </Pressable>
      </View>

      <FlatList
        data={filteredRides}
        keyExtractor={(item) => item.id}
        renderItem={renderRide}
        contentContainerStyle={styles.listContent}
        keyboardShouldPersistTaps="handled"
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => {
              void handleRefresh();
            }}
            tintColor={theme.colors.primary}
            colors={[theme.colors.primary]}
          />
        }
        ListHeaderComponent={
          <FilterBar
            filters={filters}
            onChangeFilters={updateFilters}
            onClearFilters={clearFilters}
            resultCount={filteredRides.length}
          />
        }
        ListEmptyComponent={
          isFiltering ? (
            <EmptyState
              icon="search-outline"
              title="No matching rides"
              description="Try adjusting your route or time filters to see more upcoming campus rides."
              actionLabel="Clear Filters"
              onAction={clearFilters}
            />
          ) : (
            <EmptyState
              icon="car-outline"
              title="No upcoming rides yet"
              description="Be the first to post a cab or auto pool and split the fare with students heading your way."
              actionLabel="Post a Ride"
              onAction={() => navigation.navigate('Post')}
            />
          )
        }
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingTop: 8,
    paddingBottom: 12,
  },
  headerText: {
    flex: 1,
    marginRight: 12,
  },
  title: {
    fontSize: 24,
    fontWeight: '800',
  },
  subtitle: {
    fontSize: 13,
    marginTop: 2,
  },
  postPill: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: MIN_TOUCH_TARGET - 4,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 9999,
    gap: 4,
  },
  postPillText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '700',
  },
  listContent: {
    paddingHorizontal: 16,
    paddingBottom: 24,
  },
});
