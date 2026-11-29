import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useTheme } from '../hooks/useTheme';
import { getRemainingSeats, getSeatStatus } from '../utils/fare';
import { isPastRide } from '../utils/time';

interface SeatBadgeProps {
  totalSeats: number;
  occupiedSeats: number;
  departureTime?: string;
}

export function SeatBadge({
  totalSeats,
  occupiedSeats,
  departureTime,
}: SeatBadgeProps) {
  const { theme } = useTheme();
  const isPast = departureTime ? isPastRide(departureTime) : false;

  const mockRide = {
    totalSeats,
    riders: Array.from({ length: occupiedSeats }, (_, i) => ({
      id: String(i),
      name: '',
      phone: '',
    })),
  };

  const remaining = getRemainingSeats(mockRide);
  const status = getSeatStatus(mockRide);

  let backgroundColor = theme.colors.successSoft;
  let textColor = theme.colors.success;
  let label = `${remaining} seats left`;

  if (isPast) {
    backgroundColor = theme.colors.surfaceMuted;
    textColor = theme.colors.textMuted;
    label = 'Departed';
  } else if (status === 'full') {
    backgroundColor = theme.colors.dangerSoft;
    textColor = theme.colors.danger;
    label = 'Full';
  } else if (status === 'low') {
    backgroundColor = theme.colors.warningSoft;
    textColor = theme.colors.warning;
    label = '1 seat left';
  }

  return (
    <View
      style={[styles.badge, { backgroundColor }]}
      accessibilityLabel={`Seat availability: ${label}`}
    >
      <Text style={[styles.text, { color: textColor }]}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 9999,
    alignSelf: 'flex-start',
  },
  text: {
    fontSize: 12,
    fontWeight: '700',
  },
});
