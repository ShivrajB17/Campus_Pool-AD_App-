import { Ionicons } from '@expo/vector-icons';
import { RouteProp, useNavigation, useRoute } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import React from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { EmptyState, PrimaryButton, SeatBadge } from '../components';
import { MIN_TOUCH_TARGET } from '../constants/theme';
import { useAppState } from '../hooks/useAppState';
import { useTheme } from '../hooks/useTheme';
import { RootStackParamList } from '../navigation/types';
import {
  triggerErrorHaptic,
  triggerSuccessHaptic,
  triggerWarningHaptic,
} from '../services/haptics';
import { openPhoneDialer, openSmsComposer } from '../services/linking';
import {
  calculatePerPersonFare,
  formatInr,
  getOccupiedSeats,
  getPerPersonFare,
  getRemainingSeats,
} from '../utils/fare';
import { formatDepartureTime, isPastRide } from '../utils/time';

type DetailsRouteProp = RouteProp<RootStackParamList, 'RideDetails'>;
type DetailsNavProp = NativeStackNavigationProp<RootStackParamList, 'RideDetails'>;

export function RideDetailsScreen() {
  const { theme } = useTheme();
  const route = useRoute<DetailsRouteProp>();
  const navigation = useNavigation<DetailsNavProp>();
  const {
    state: { rides, user },
    joinRide,
    leaveRide,
    cancelRide,
  } = useAppState();

  const ride = rides.find((r) => r.id === route.params.rideId);

  if (!ride) {
    return (
      <SafeAreaView
        edges={['bottom']}
        style={[styles.safe, { backgroundColor: theme.colors.background }]}
      >
        <View style={styles.missingWrapper}>
          <EmptyState
            icon="alert-circle-outline"
            title="Ride unavailable"
            description="This ride may have been cancelled by the host."
            actionLabel="Back to Feed"
            onAction={() => navigation.goBack()}
          />
        </View>
      </SafeAreaView>
    );
  }

  const occupied = getOccupiedSeats(ride);
  const remaining = getRemainingSeats(ride);
  const perPerson = getPerPersonFare(ride);
  const past = isPastRide(ride.departureTime);
  const isCreator = Boolean(user && ride.creatorId === user.id);
  const isJoined = Boolean(user && ride.riders.some((r) => r.id === user.id));

  const smsIntro = `Hi! Reaching out on CampusPool about the ride from ${ride.origin} to ${ride.destination} (${formatDepartureTime(
    ride.departureTime
  )}).`;

  const handleJoin = () => {
    const res = joinRide(ride.id);
    if (!res.ok) {
      void triggerErrorHaptic();
      Alert.alert('Cannot join ride', res.error ?? 'Something went wrong.');
      return;
    }
    void triggerSuccessHaptic();
  };

  const handleLeave = () => {
    Alert.alert(
      'Leave this ride?',
      'Your seat will open up for other students and the per-person fare will update.',
      [
        { text: 'Stay', style: 'cancel' },
        {
          text: 'Leave Ride',
          style: 'destructive',
          onPress: () => {
            const res = leaveRide(ride.id);
            if (!res.ok) {
              void triggerErrorHaptic();
              Alert.alert('Cannot leave', res.error ?? 'Unable to leave.');
              return;
            }
            void triggerWarningHaptic();
          },
        },
      ]
    );
  };

  const handleCancel = () => {
    Alert.alert(
      'Cancel this ride?',
      'This will remove the ride for all joined students. Make sure to inform them if needed.',
      [
        { text: 'Keep Ride', style: 'cancel' },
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
            navigation.goBack();
          },
        },
      ]
    );
  };

  return (
    <SafeAreaView
      edges={['bottom']}
      style={[styles.safe, { backgroundColor: theme.colors.background }]}
    >
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <View
          style={[
            styles.card,
            {
              backgroundColor: theme.colors.surface,
              borderColor: theme.colors.border,
              borderRadius: theme.radii.lg,
            },
          ]}
        >
          <View style={styles.badgeRow}>
            <View style={styles.timeRow}>
              <Ionicons
                name="time-outline"
                size={16}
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

          <View style={styles.routeBlock}>
            <View style={styles.routePoint}>
              <Ionicons name="radio-button-on" size={16} color={theme.colors.primary} />
              <View style={styles.routePointText}>
                <Text style={[styles.routeLabel, { color: theme.colors.textMuted }]}>
                  PICKUP
                </Text>
                <Text style={[styles.routePlace, { color: theme.colors.text }]}>
                  {ride.origin}
                </Text>
              </View>
            </View>

            <View
              style={[styles.routeConnector, { backgroundColor: theme.colors.border }]}
            />

            <View style={styles.routePoint}>
              <Ionicons name="location" size={16} color={theme.colors.success} />
              <View style={styles.routePointText}>
                <Text style={[styles.routeLabel, { color: theme.colors.textMuted }]}>
                  DROP-OFF
                </Text>
                <Text style={[styles.routePlace, { color: theme.colors.text }]}>
                  {ride.destination}
                </Text>
              </View>
            </View>
          </View>

          <View
            style={[
              styles.statsGrid,
              {
                backgroundColor: theme.colors.background,
                borderColor: theme.colors.border,
              },
            ]}
          >
            <View style={styles.statCell}>
              <Text style={[styles.statLabel, { color: theme.colors.textMuted }]}>
                Per person
              </Text>
              <Text style={[styles.statValue, { color: theme.colors.primary }]}>
                {formatInr(perPerson)}
              </Text>
            </View>
            <View
              style={[styles.statDivider, { backgroundColor: theme.colors.border }]}
            />
            <View style={styles.statCell}>
              <Text style={[styles.statLabel, { color: theme.colors.textMuted }]}>
                Total fare
              </Text>
              <Text style={[styles.statValue, { color: theme.colors.text }]}>
                {formatInr(ride.totalFare)}
              </Text>
            </View>
            <View
              style={[styles.statDivider, { backgroundColor: theme.colors.border }]}
            />
            <View style={styles.statCell}>
              <Text style={[styles.statLabel, { color: theme.colors.textMuted }]}>
                Seats
              </Text>
              <Text style={[styles.statValue, { color: theme.colors.text }]}>
                {occupied}/{ride.totalSeats}
              </Text>
            </View>
          </View>

          {ride.notes ? (
            <View
              style={[
                styles.notesBox,
                {
                  backgroundColor: theme.colors.surfaceMuted,
                  borderRadius: theme.radii.md,
                },
              ]}
            >
              <Text style={[styles.notesLabel, { color: theme.colors.textSecondary }]}>
                Host Notes
              </Text>
              <Text style={[styles.notesText, { color: theme.colors.text }]}>
                {ride.notes}
              </Text>
            </View>
          ) : null}
        </View>

        <View
          style={[
            styles.card,
            {
              backgroundColor: theme.colors.surface,
              borderColor: theme.colors.border,
              borderRadius: theme.radii.lg,
            },
          ]}
        >
          <Text style={[styles.sectionTitle, { color: theme.colors.text }]}>
            Riders ({occupied}/{ride.totalSeats})
          </Text>
          <Text style={[styles.sectionSub, { color: theme.colors.textSecondary }]}>
            {remaining > 0
              ? `${remaining} ${remaining === 1 ? 'seat' : 'seats'} still open · fare splits live as students join`
              : 'Ride is currently full'}
          </Text>

          {ride.riders.map((rider, index) => {
            const isHost = rider.id === ride.creatorId;
            const isMe = Boolean(user && rider.id === user.id);

            return (
              <View
                key={rider.id}
                style={[
                  styles.riderRow,
                  index > 0 && {
                    borderTopWidth: StyleSheet.hairlineWidth,
                    borderTopColor: theme.colors.border,
                  },
                ]}
              >
                <View style={styles.riderInfo}>
                  <View
                    style={[
                      styles.avatar,
                      {
                        backgroundColor: isHost
                          ? theme.colors.primarySoft
                          : theme.colors.surfaceMuted,
                      },
                    ]}
                  >
                    <Text
                      style={[
                        styles.avatarText,
                        {
                          color: isHost
                            ? theme.colors.primary
                            : theme.colors.textSecondary,
                        },
                      ]}
                    >
                      {rider.name.charAt(0).toUpperCase()}
                    </Text>
                  </View>
                  <View style={styles.riderNameBlock}>
                    <View style={styles.nameBadgeRow}>
                      <Text
                        style={[styles.riderName, { color: theme.colors.text }]}
                        numberOfLines={1}
                      >
                        {rider.name}
                        {isMe ? ' (You)' : ''}
                      </Text>
                      {isHost ? (
                        <View
                          style={[
                            styles.hostBadge,
                            { backgroundColor: theme.colors.primarySoft },
                          ]}
                        >
                          <Text
                            style={[
                              styles.hostBadgeText,
                              { color: theme.colors.primary },
                            ]}
                          >
                            Host
                          </Text>
                        </View>
                      ) : null}
                    </View>
                    <Text
                      style={[styles.riderPhone, { color: theme.colors.textMuted }]}
                    >
                      {rider.phone}
                    </Text>
                  </View>
                </View>

                {!isMe ? (
                  <View style={styles.contactActions}>
                    <Pressable
                      onPress={() => {
                        void openPhoneDialer(rider.phone);
                      }}
                      accessibilityRole="button"
                      accessibilityLabel={`Call ${rider.name}`}
                      style={({ pressed }) => [
                        styles.iconActionBtn,
                        {
                          backgroundColor: theme.colors.successSoft,
                          opacity: pressed ? 0.75 : 1,
                        },
                      ]}
                    >
                      <Ionicons name="call" size={18} color={theme.colors.success} />
                    </Pressable>
                    <Pressable
                      onPress={() => {
                        void openSmsComposer(rider.phone, smsIntro);
                      }}
                      accessibilityRole="button"
                      accessibilityLabel={`Send SMS to ${rider.name}`}
                      style={({ pressed }) => [
                        styles.iconActionBtn,
                        {
                          backgroundColor: theme.colors.primarySoft,
                          opacity: pressed ? 0.75 : 1,
                        },
                      ]}
                    >
                      <Ionicons
                        name="chatbubble-ellipses"
                        size={18}
                        color={theme.colors.primary}
                      />
                    </Pressable>
                  </View>
                ) : null}
              </View>
            );
          })}
        </View>
      </ScrollView>

      <View
        style={[
          styles.footer,
          {
            backgroundColor: theme.colors.surface,
            borderTopColor: theme.colors.border,
          },
        ]}
      >
        {past ? (
          <PrimaryButton
            title="Ride Already Departed"
            onPress={() => undefined}
            disabled
            variant="outline"
          />
        ) : isCreator ? (
          <PrimaryButton
            title="Cancel Ride"
            onPress={handleCancel}
            variant="danger"
            icon="trash-outline"
            skipHaptic
          />
        ) : isJoined ? (
          <PrimaryButton
            title="Leave Ride"
            onPress={handleLeave}
            variant="outline"
            icon="exit-outline"
            skipHaptic
          />
        ) : remaining <= 0 ? (
          <PrimaryButton
            title="Ride is Full"
            onPress={() => undefined}
            disabled
            variant="outline"
          />
        ) : (
          <PrimaryButton
            title={`Join Ride · ${formatInr(
              calculatePerPersonFare(ride.totalFare, occupied + 1)
            )} / person`}
            onPress={handleJoin}
            icon="checkmark-circle-outline"
            skipHaptic
          />
        )}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
  },
  missingWrapper: {
    flex: 1,
    padding: 16,
    justifyContent: 'center',
  },
  scrollContent: {
    padding: 16,
    paddingBottom: 24,
  },
  card: {
    borderWidth: 1,
    padding: 16,
    marginBottom: 14,
  },
  badgeRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  timeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  timeText: {
    fontSize: 14,
    fontWeight: '700',
  },
  routeBlock: {
    marginBottom: 16,
  },
  routePoint: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  routePointText: {
    flex: 1,
  },
  routeLabel: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.6,
  },
  routePlace: {
    fontSize: 18,
    fontWeight: '700',
    marginTop: 2,
  },
  routeConnector: {
    width: 2,
    height: 18,
    marginLeft: 7,
    marginVertical: 4,
  },
  statsGrid: {
    flexDirection: 'row',
    borderWidth: 1,
    borderRadius: 12,
    paddingVertical: 12,
  },
  statCell: {
    flex: 1,
    alignItems: 'center',
  },
  statLabel: {
    fontSize: 12,
    fontWeight: '500',
  },
  statValue: {
    fontSize: 18,
    fontWeight: '800',
    marginTop: 2,
  },
  statDivider: {
    width: 1,
    marginVertical: 4,
  },
  notesBox: {
    marginTop: 14,
    padding: 12,
  },
  notesLabel: {
    fontSize: 12,
    fontWeight: '700',
    marginBottom: 4,
  },
  notesText: {
    fontSize: 14,
    lineHeight: 20,
  },
  sectionTitle: {
    fontSize: 17,
    fontWeight: '700',
  },
  sectionSub: {
    fontSize: 13,
    marginTop: 2,
    marginBottom: 12,
  },
  riderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 12,
  },
  riderInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    marginRight: 8,
  },
  avatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  avatarText: {
    fontSize: 16,
    fontWeight: '700',
  },
  riderNameBlock: {
    flex: 1,
  },
  nameBadgeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  riderName: {
    fontSize: 15,
    fontWeight: '600',
    flexShrink: 1,
  },
  hostBadge: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 9999,
  },
  hostBadgeText: {
    fontSize: 11,
    fontWeight: '700',
  },
  riderPhone: {
    fontSize: 13,
    marginTop: 2,
  },
  contactActions: {
    flexDirection: 'row',
    gap: 8,
  },
  iconActionBtn: {
    width: MIN_TOUCH_TARGET,
    height: MIN_TOUCH_TARGET,
    borderRadius: 22,
    justifyContent: 'center',
    alignItems: 'center',
  },
  footer: {
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 14,
    borderTopWidth: 1,
  },
});
