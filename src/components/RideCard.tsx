import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { MIN_TOUCH_TARGET } from '../constants/theme';
import { useTheme } from '../hooks/useTheme';
import { triggerLightHaptic } from '../services/haptics';
import { Ride } from '../types';
import {
  formatInr,
  getOccupiedSeats,
  getPerPersonFare,
  getRemainingSeats,
} from '../utils/fare';
import { formatDepartureTime, isPastRide } from '../utils/time';
import { SeatBadge } from './SeatBadge';

interface RideCardProps {
  ride: Ride;
  currentUserId?: string;
  onPress: () => void;
  quickActionLabel?: string;
  quickActionVariant?: 'danger' | 'outline';
  onQuickAction?: () => void;
}

export function RideCard({
  ride,
  currentUserId,
  onPress,
  quickActionLabel,
  quickActionVariant = 'outline',
  onQuickAction,
}: RideCardProps) {
  const { theme } = useTheme();
  const occupied = getOccupiedSeats(ride);
  const remaining = getRemainingSeats(ride);
  const perPerson = getPerPersonFare(ride);
  const past = isPastRide(ride.departureTime);

  const isCreator = Boolean(currentUserId && ride.creatorId === currentUserId);
  const isJoined = Boolean(
    currentUserId && ride.riders.some((r) => r.id === currentUserId)
  );

  return (
    <Pressable
      onPress={() => {
        void triggerLightHaptic();
        onPress();
      }}
      accessibilityRole="button"
      accessibilityLabel={`Ride from ${ride.origin} to ${ride.destination}, departing ${formatDepartureTime(
        ride.departureTime
      )}, ${formatInr(perPerson)} per person, ${remaining} seats left`}
      style={({ pressed }) => [
        styles.card,
        {
          backgroundColor: theme.colors.surface,
          borderColor: theme.colors.border,
          borderRadius: theme.radii.lg,
          opacity: past ? 0.72 : pressed ? 0.92 : 1,
          shadowColor: theme.colors.shadow,
        },
      ]}
    >
      <View style={styles.topRow}>
        <View style={styles.timeRow}>
          <Ionicons
            name="time-outline"
            size={15}
            color={past ? theme.colors.textMuted : theme.colors.primary}
          />
          <Text
            style={[
              styles.timeText,
              {
                color: past ? theme.colors.textMuted : theme.colors.primary,
              },
            ]}
          >
            {formatDepartureTime(ride.departureTime)}
          </Text>
        </View>
        <SeatBadge
          totalSeats={ride.totalSeats}
          occupiedSeats={occupied}
          departureTime={ride.departureTime}
        />
      </View>

      <View style={styles.routeRow}>
        <Text
          style={[styles.routeText, { color: theme.colors.text }]}
          numberOfLines={2}
        >
          {ride.origin} <Text style={{ color: theme.colors.primary }}>→</Text>{' '}
          {ride.destination}
        </Text>
      </View>

      <View style={styles.metaRow}>
        <View style={styles.fareBlock}>
          <Text style={[styles.fareValue, { color: theme.colors.text }]}>
            {formatInr(perPerson)}
            <Text style={[styles.fareUnit, { color: theme.colors.textMuted }]}>
              {' '}
              / person
            </Text>
          </Text>
          <Text style={[styles.totalFareText, { color: theme.colors.textMuted }]}>
            Total {formatInr(ride.totalFare)} · {occupied}/{ride.totalSeats} riders
          </Text>
        </View>

        <View style={styles.rightMeta}>
          {isCreator ? (
            <View
              style={[styles.roleTag, { backgroundColor: theme.colors.primarySoft }]}
            >
              <Text style={[styles.roleTagText, { color: theme.colors.primary }]}>
                Host
              </Text>
            </View>
          ) : isJoined ? (
            <View
              style={[styles.roleTag, { backgroundColor: theme.colors.successSoft }]}
            >
              <Text style={[styles.roleTagText, { color: theme.colors.success }]}>
                Joined
              </Text>
            </View>
          ) : (
            <Text style={[styles.hostName, { color: theme.colors.textSecondary }]}>
              by {ride.creatorName.split(' ')[0]}
            </Text>
          )}
        </View>
      </View>

      {quickActionLabel && onQuickAction ? (
        <View style={[styles.actionRow, { borderTopColor: theme.colors.border }]}>
          <Pressable
            onPress={(e) => {
              e.stopPropagation();
              onQuickAction();
            }}
            accessibilityRole="button"
            accessibilityLabel={quickActionLabel}
            style={({ pressed }) => [
              styles.quickActionBtn,
              {
                borderColor:
                  quickActionVariant === 'danger'
                    ? theme.colors.danger
                    : theme.colors.border,
                backgroundColor:
                  quickActionVariant === 'danger'
                    ? theme.colors.dangerSoft
                    : theme.colors.surfaceMuted,
                opacity: pressed ? 0.8 : 1,
              },
            ]}
          >
            <Text
              style={[
                styles.quickActionText,
                {
                  color:
                    quickActionVariant === 'danger'
                      ? theme.colors.danger
                      : theme.colors.text,
                },
              ]}
            >
              {quickActionLabel}
            </Text>
          </Pressable>
        </View>
      ) : null}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    borderWidth: 1,
    padding: 16,
    marginBottom: 12,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 6,
    elevation: 2,
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  timeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    flexShrink: 1,
  },
  timeText: {
    fontSize: 13,
    fontWeight: '700',
  },
  routeRow: {
    marginBottom: 12,
  },
  routeText: {
    fontSize: 17,
    fontWeight: '700',
    lineHeight: 23,
  },
  metaRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
  },
  fareBlock: {
    flex: 1,
  },
  fareValue: {
    fontSize: 18,
    fontWeight: '800',
  },
  fareUnit: {
    fontSize: 13,
    fontWeight: '500',
  },
  totalFareText: {
    fontSize: 12,
    marginTop: 2,
  },
  rightMeta: {
    marginLeft: 8,
    alignItems: 'flex-end',
  },
  hostName: {
    fontSize: 12,
    fontWeight: '500',
  },
  roleTag: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 9999,
  },
  roleTagText: {
    fontSize: 12,
    fontWeight: '700',
  },
  actionRow: {
    marginTop: 12,
    paddingTop: 10,
    borderTopWidth: StyleSheet.hairlineWidth,
    flexDirection: 'row',
    justifyContent: 'flex-end',
  },
  quickActionBtn: {
    minHeight: MIN_TOUCH_TARGET - 6,
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 10,
    borderWidth: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  quickActionText: {
    fontSize: 13,
    fontWeight: '700',
  },
});
