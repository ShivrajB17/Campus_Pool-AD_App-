import { BottomTabNavigationProp } from '@react-navigation/bottom-tabs';
import { CompositeNavigationProp, useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import React, { useMemo, useState } from 'react';
import { Alert, FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { EmptyState, RideCard } from '../components';
import { MIN_TOUCH_TARGET } from '../constants/theme';
import { useAppState } from '../hooks/useAppState';
import { useTheme } from '../hooks/useTheme';
import { MainTabParamList, RootStackParamList } from '../navigation/types';
import {
  triggerErrorHaptic,
  triggerLightHaptic,
  triggerWarningHaptic,
} from '../services/haptics';
import { MyRidesSegment, Ride } from '../types';
import { isPastRide } from '../utils/time';

type MyRidesNavProp = CompositeNavigationProp<
  BottomTabNavigationProp<MainTabParamList, 'MyRides'>,
  NativeStackNavigationProp<RootStackParamList>
>;

const SEGMENTS: { key: MyRidesSegment; label: string }[] = [
  { key: 'created', label: 'Created' },
  { key: 'joined', label: 'Joined' },
  { key: 'past', label: 'Past' },
];

export function MyRidesScreen() {
  const { theme } = useTheme();
  const navigation = useNavigation<MyRidesNavProp>();
  const {
    state: { rides, user },
    leaveRide,
    cancelRide,
  } = useAppState();
  const [segment, setSegment] = useState<MyRidesSegment>('created');

  const segmentedRides = useMemo(() => {
    if (!user) {
      return { created: [], joined: [], past: [] };
    }
    const created: Ride[] = [];
    const joined: Ride[] = [];
    const past: Ride[] = [];

    for (const ride of rides) {
      const isCreator = ride.creatorId === user.id;
      const isParticipant = ride.riders.some((r) => r.id === user.id);
      if (!isCreator && !isParticipant) {
        continue;
      }
      if (isPastRide(ride.departureTime)) {
        past.push(ride);
      } else if (isCreator) {
        created.push(ride);
      } else {
        joined.push(ride);
      }
    }

    const byAsc = (a: Ride, b: Ride) =>
      new Date(a.departureTime).getTime() - new Date(b.departureTime).getTime();
    const byDesc = (a: Ride, b: Ride) =>
      new Date(b.departureTime).getTime() - new Date(a.departureTime).getTime();

    return {
      created: created.sort(byAsc),
      joined: joined.sort(byAsc),
      past: past.sort(byDesc),
    };
  }, [rides, user]);

  const currentList = segmentedRides[segment];

  const handleQuickCancel = (ride: Ride) => {
    Alert.alert(
      'Cancel this ride?',
      `Remove your ${ride.origin} → ${ride.destination} ride?`,
      [
        { text: 'Keep', style: 'cancel' },
        {
          text: 'Cancel Ride',
          style: 'destructive',
          onPress: () => {
            const res = cancelRide(ride.id);
            if (!res.ok) {
              void triggerErrorHaptic();
              Alert.alert('Error', res.error ?? 'Could not cancel ride.');
              return;
            }
            void triggerWarningHaptic();
          },
        },
      ]
    );
  };

  const handleQuickLeave = (ride: Ride) => {
    Alert.alert(
      'Leave this ride?',
      `Leave the ride from ${ride.origin} to ${ride.destination}?`,
      [
        { text: 'Stay', style: 'cancel' },
        {
          text: 'Leave',
          style: 'destructive',
          onPress: () => {
            const res = leaveRide(ride.id);
            if (!res.ok) {
              void triggerErrorHaptic();
              Alert.alert('Error', res.error ?? 'Could not leave ride.');
              return;
            }
            void triggerWarningHaptic();
          },
        },
      ]
    );
  };

  const renderRide = ({ item }: { item: Ride }) => {
    const quickActionProps =
      segment === 'created'
        ? {
            quickActionLabel: 'Cancel Ride',
            quickActionVariant: 'danger' as const,
            onQuickAction: () => handleQuickCancel(item),
          }
        : segment === 'joined'
          ? {
              quickActionLabel: 'Leave Ride',
              quickActionVariant: 'outline' as const,
              onQuickAction: () => handleQuickLeave(item),
            }
          : {};

    return (
      <RideCard
        ride={item}
        currentUserId={user?.id}
        onPress={() => navigation.navigate('RideDetails', { rideId: item.id })}
        {...quickActionProps}
      />
    );
  };

  const emptyConfig = {
    created: {
      icon: 'add-circle-outline' as const,
      title: 'No rides posted yet',
      description:
        'Post your upcoming cab or auto trip so campus commuters can join and split the fare.',
      actionLabel: 'Post a Ride',
      onAction: () => navigation.navigate('Post'),
    },
    joined: {
      icon: 'people-outline' as const,
      title: 'No joined rides',
      description:
        'Browse the feed to join a ride heading to your gate, hostel, station, or airport.',
      actionLabel: 'Browse Rides',
      onAction: () => navigation.navigate('Feed'),
    },
    past: {
      icon: 'time-outline' as const,
      title: 'No past rides',
      description: 'Completed rides you hosted or joined will appear here.',
      actionLabel: undefined,
      onAction: undefined,
    },
  }[segment];

  return (
    <SafeAreaView
      edges={['top']}
      style={[styles.safe, { backgroundColor: theme.colors.background }]}
    >
      <View style={styles.header}>
        <Text style={[styles.title, { color: theme.colors.text }]}>My Rides</Text>
        <Text style={[styles.subtitle, { color: theme.colors.textSecondary }]}>
          Manage rides you created, joined, or completed
        </Text>

        <View
          style={[
            styles.segmentBar,
            {
              backgroundColor: theme.colors.surfaceMuted,
              borderColor: theme.colors.border,
            },
          ]}
        >
          {SEGMENTS.map((seg) => {
            const active = segment === seg.key;
            const count = segmentedRides[seg.key].length;
            return (
              <Pressable
                key={seg.key}
                onPress={() => {
                  void triggerLightHaptic();
                  setSegment(seg.key);
                }}
                accessibilityRole="tab"
                accessibilityLabel={`${seg.label} rides (${count})`}
                accessibilityState={{ selected: active }}
                style={[
                  styles.segmentBtn,
                  active && {
                    backgroundColor: theme.colors.surface,
                    shadowColor: theme.colors.shadow,
                  },
                ]}
              >
                <Text
                  style={[
                    styles.segmentText,
                    {
                      color: active ? theme.colors.primary : theme.colors.textSecondary,
                    },
                  ]}
                >
                  {seg.label} ({count})
                </Text>
              </Pressable>
            );
          })}
        </View>
      </View>

      <FlatList
        data={currentList}
        keyExtractor={(item) => item.id}
        renderItem={renderRide}
        contentContainerStyle={styles.listContent}
        ListEmptyComponent={
          <EmptyState
            icon={emptyConfig.icon}
            title={emptyConfig.title}
            description={emptyConfig.description}
            actionLabel={emptyConfig.actionLabel}
            onAction={emptyConfig.onAction}
          />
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
    paddingHorizontal: 16,
    paddingTop: 8,
    paddingBottom: 12,
  },
  title: {
    fontSize: 24,
    fontWeight: '800',
  },
  subtitle: {
    fontSize: 13,
    marginTop: 2,
    marginBottom: 14,
  },
  segmentBar: {
    flexDirection: 'row',
    borderRadius: 12,
    borderWidth: 1,
    padding: 4,
    gap: 4,
  },
  segmentBtn: {
    flex: 1,
    minHeight: MIN_TOUCH_TARGET - 4,
    borderRadius: 9,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 8,
  },
  segmentText: {
    fontSize: 13,
    fontWeight: '700',
  },
  listContent: {
    paddingHorizontal: 16,
    paddingBottom: 24,
  },
});
