import { Ionicons } from '@expo/vector-icons';
import DateTimePicker, {
  DateTimePickerEvent,
} from '@react-native-community/datetimepicker';
import { BottomTabNavigationProp } from '@react-navigation/bottom-tabs';
import { useNavigation } from '@react-navigation/native';
import React, { useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { FormInput, PresetChips, PrimaryButton } from '../components';
import { NOTES_MAX_LENGTH } from '../constants/presets';
import { MIN_TOUCH_TARGET } from '../constants/theme';
import { useAppState } from '../hooks/useAppState';
import { useTheme } from '../hooks/useTheme';
import { MainTabParamList } from '../navigation/types';
import {
  triggerErrorHaptic,
  triggerLightHaptic,
  triggerSuccessHaptic,
} from '../services/haptics';
import { detectPickupLocation } from '../services/location';
import { RideFormErrors } from '../types';
import { calculatePerPersonFare, formatInr } from '../utils/fare';
import { formatDepartureTime, getDefaultDepartureDate } from '../utils/time';
import { hasErrors, validateRideForm } from '../utils/validation';

const SEAT_QUICK_OPTIONS = ['2', '3', '4', '6'];

export function PostRideScreen() {
  const { theme } = useTheme();
  const navigation = useNavigation<BottomTabNavigationProp<MainTabParamList, 'Post'>>();
  const { createRide } = useAppState();

  const [origin, setOrigin] = useState('');
  const [destination, setDestination] = useState('');
  const [departureTime, setDepartureTime] = useState<Date>(() =>
    getDefaultDepartureDate()
  );
  const [totalSeats, setTotalSeats] = useState('4');
  const [totalFare, setTotalFare] = useState('');
  const [notes, setNotes] = useState('');
  const [errors, setErrors] = useState<RideFormErrors>({});

  const [locating, setLocating] = useState(false);
  const [locationBanner, setLocationBanner] = useState<{
    text: string;
    tone: 'info' | 'warning';
  } | null>(null);

  const [pickerMode, setPickerMode] = useState<'date' | 'time' | null>(null);

  const handleUseLocation = async () => {
    void triggerLightHaptic();
    setLocating(true);
    setLocationBanner(null);
    try {
      const result = await detectPickupLocation();
      if (result.status === 'success' && result.label) {
        setOrigin(result.label);
        setErrors((prev) => ({ ...prev, origin: undefined }));
        setLocationBanner({
          text: result.message ?? `Using ${result.label}`,
          tone: 'info',
        });
      } else {
        setLocationBanner({
          text: result.message ?? 'Location unavailable. Select a campus preset below.',
          tone: 'warning',
        });
      }
    } finally {
      setLocating(false);
    }
  };

  const handlePickerChange = (event: DateTimePickerEvent, selectedDate?: Date) => {
    if (Platform.OS === 'android') {
      const currentMode = pickerMode;
      setPickerMode(null);
      if (event.type !== 'set' || !selectedDate) {
        return;
      }
      setDepartureTime((prev) => {
        const updated = new Date(prev);
        if (currentMode === 'date') {
          updated.setFullYear(
            selectedDate.getFullYear(),
            selectedDate.getMonth(),
            selectedDate.getDate()
          );
        } else {
          updated.setHours(selectedDate.getHours(), selectedDate.getMinutes(), 0, 0);
        }
        return updated;
      });
      setErrors((prev) => ({ ...prev, departureTime: undefined }));
      return;
    }

    if (selectedDate) {
      setDepartureTime(selectedDate);
      setErrors((prev) => ({ ...prev, departureTime: undefined }));
    }
  };

  const parsedFare = Number(totalFare);
  const parsedSeats = Number(totalSeats);
  const showFarePreview = Number.isFinite(parsedFare) && parsedFare > 0;

  const handleSubmit = () => {
    const nextErrors = validateRideForm({
      origin,
      destination,
      departureTime,
      totalSeats,
      totalFare,
      notes,
    });
    setErrors(nextErrors);

    if (hasErrors(nextErrors)) {
      void triggerErrorHaptic();
      return;
    }

    const res = createRide({
      origin,
      destination,
      departureTime: departureTime.toISOString(),
      totalSeats: Number(totalSeats.trim()),
      totalFare: Number(totalFare.trim()),
      notes,
    });

    if (!res.ok) {
      void triggerErrorHaptic();
      setErrors({ origin: res.error ?? 'Could not post ride.' });
      return;
    }

    void triggerSuccessHaptic();
    setOrigin('');
    setDestination('');
    setDepartureTime(getDefaultDepartureDate());
    setTotalSeats('4');
    setTotalFare('');
    setNotes('');
    setErrors({});
    setLocationBanner(null);
    navigation.navigate('Feed');
  };

  return (
    <SafeAreaView
      edges={['top']}
      style={[styles.safe, { backgroundColor: theme.colors.background }]}
    >
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
        >
          <Text style={[styles.title, { color: theme.colors.text }]}>Post a Ride</Text>
          <Text style={[styles.subtitle, { color: theme.colors.textSecondary }]}>
            Share your cab or auto details so other students can split the fare.
          </Text>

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
            <View style={styles.sectionHeaderRow}>
              <Text style={[styles.sectionLabel, { color: theme.colors.text }]}>
                Pickup Location
              </Text>
              <Pressable
                onPress={() => {
                  void handleUseLocation();
                }}
                disabled={locating}
                accessibilityRole="button"
                accessibilityLabel="Use my current location"
                style={({ pressed }) => [
                  styles.locationBtn,
                  {
                    backgroundColor: theme.colors.primarySoft,
                    opacity: locating ? 0.6 : pressed ? 0.8 : 1,
                  },
                ]}
              >
                <Ionicons
                  name="navigate-outline"
                  size={15}
                  color={theme.colors.primary}
                />
                <Text style={[styles.locationBtnText, { color: theme.colors.primary }]}>
                  {locating ? 'Locating…' : 'Use my location'}
                </Text>
              </Pressable>
            </View>

            {locationBanner ? (
              <View
                style={[
                  styles.banner,
                  {
                    backgroundColor:
                      locationBanner.tone === 'warning'
                        ? theme.colors.warningSoft
                        : theme.colors.primarySoft,
                  },
                ]}
              >
                <Ionicons
                  name={
                    locationBanner.tone === 'warning'
                      ? 'information-circle-outline'
                      : 'checkmark-circle-outline'
                  }
                  size={16}
                  color={
                    locationBanner.tone === 'warning'
                      ? theme.colors.warning
                      : theme.colors.primary
                  }
                />
                <Text
                  style={[
                    styles.bannerText,
                    {
                      color:
                        locationBanner.tone === 'warning'
                          ? theme.colors.warning
                          : theme.colors.primary,
                    },
                  ]}
                >
                  {locationBanner.text}
                </Text>
              </View>
            ) : null}

            <FormInput
              label="Origin"
              value={origin}
              onChangeText={(text) => {
                setOrigin(text);
                if (errors.origin) {
                  setErrors((prev) => ({ ...prev, origin: undefined }));
                }
              }}
              onClear={() => setOrigin('')}
              placeholder="e.g. Main Gate"
              leftIcon="locate-outline"
              error={errors.origin}
            />

            <PresetChips
              title="Quick pickup presets"
              selectedValue={origin}
              onSelect={(label) => {
                setOrigin(label);
                setErrors((prev) => ({ ...prev, origin: undefined }));
              }}
            />

            <FormInput
              label="Destination"
              value={destination}
              onChangeText={(text) => {
                setDestination(text);
                if (errors.destination) {
                  setErrors((prev) => ({ ...prev, destination: undefined }));
                }
              }}
              onClear={() => setDestination('')}
              placeholder="e.g. Airport"
              leftIcon="flag-outline"
              error={errors.destination}
            />

            <PresetChips
              title="Quick destination presets"
              selectedValue={destination}
              disabledValue={origin}
              onSelect={(label) => {
                setDestination(label);
                setErrors((prev) => ({ ...prev, destination: undefined }));
              }}
            />

            <Text
              style={[
                styles.fieldLabel,
                { color: theme.colors.text, marginBottom: theme.spacing.xs },
              ]}
            >
              Departure Date & Time
            </Text>
            <View style={styles.dateTimeRow}>
              <Pressable
                onPress={() => {
                  void triggerLightHaptic();
                  setPickerMode((prev) => (prev === 'date' ? null : 'date'));
                }}
                accessibilityRole="button"
                accessibilityLabel="Select departure date"
                style={[
                  styles.dateTimeBtn,
                  {
                    backgroundColor: theme.colors.background,
                    borderColor: errors.departureTime
                      ? theme.colors.danger
                      : theme.colors.border,
                  },
                ]}
              >
                <Ionicons
                  name="calendar-outline"
                  size={18}
                  color={theme.colors.primary}
                />
                <Text
                  style={[styles.dateTimeBtnText, { color: theme.colors.text }]}
                  numberOfLines={1}
                >
                  {departureTime.toLocaleDateString('en-US', {
                    weekday: 'short',
                    month: 'short',
                    day: 'numeric',
                  })}
                </Text>
              </Pressable>

              <Pressable
                onPress={() => {
                  void triggerLightHaptic();
                  setPickerMode((prev) => (prev === 'time' ? null : 'time'));
                }}
                accessibilityRole="button"
                accessibilityLabel="Select departure time"
                style={[
                  styles.dateTimeBtn,
                  {
                    backgroundColor: theme.colors.background,
                    borderColor: errors.departureTime
                      ? theme.colors.danger
                      : theme.colors.border,
                  },
                ]}
              >
                <Ionicons name="time-outline" size={18} color={theme.colors.primary} />
                <Text
                  style={[styles.dateTimeBtnText, { color: theme.colors.text }]}
                  numberOfLines={1}
                >
                  {departureTime.toLocaleTimeString('en-US', {
                    hour: 'numeric',
                    minute: '2-digit',
                  })}
                </Text>
              </Pressable>
            </View>
            <Text style={[styles.helperDate, { color: theme.colors.textMuted }]}>
              Scheduled: {formatDepartureTime(departureTime.toISOString())}
            </Text>
            {errors.departureTime ? (
              <Text
                style={[styles.errorText, { color: theme.colors.danger }]}
                accessibilityLiveRegion="polite"
              >
                {errors.departureTime}
              </Text>
            ) : null}

            {pickerMode ? (
              <View style={styles.pickerContainer}>
                <DateTimePicker
                  value={departureTime}
                  mode={pickerMode}
                  display={Platform.OS === 'ios' ? 'spinner' : 'default'}
                  minimumDate={new Date()}
                  onChange={handlePickerChange}
                />
                {Platform.OS === 'ios' ? (
                  <PrimaryButton
                    title="Done"
                    variant="secondary"
                    onPress={() => setPickerMode(null)}
                    style={styles.donePickerBtn}
                  />
                ) : null}
              </View>
            ) : null}

            <View style={styles.seatsSection}>
              <Text
                style={[
                  styles.fieldLabel,
                  { color: theme.colors.text, marginBottom: theme.spacing.xs },
                ]}
              >
                Total Seats (1–8, including you)
              </Text>
              <View style={styles.seatQuickRow}>
                {SEAT_QUICK_OPTIONS.map((seatCount) => {
                  const selected = totalSeats.trim() === seatCount;
                  return (
                    <Pressable
                      key={seatCount}
                      onPress={() => {
                        void triggerLightHaptic();
                        setTotalSeats(seatCount);
                        setErrors((prev) => ({
                          ...prev,
                          totalSeats: undefined,
                        }));
                      }}
                      accessibilityRole="button"
                      accessibilityLabel={`${seatCount} total seats`}
                      accessibilityState={{ selected }}
                      style={[
                        styles.seatPill,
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
                          styles.seatPillText,
                          {
                            color: selected
                              ? theme.colors.chipActiveText
                              : theme.colors.chipText,
                          },
                        ]}
                      >
                        {seatCount} seats
                      </Text>
                    </Pressable>
                  );
                })}
              </View>
              <FormInput
                label="Or enter custom seats (1–8)"
                value={totalSeats}
                onChangeText={(text) => {
                  setTotalSeats(text);
                  if (errors.totalSeats) {
                    setErrors((prev) => ({ ...prev, totalSeats: undefined }));
                  }
                }}
                keyboardType="number-pad"
                placeholder="4"
                leftIcon="people-outline"
                error={errors.totalSeats}
              />
            </View>

            <FormInput
              label="Total Cab / Auto Fare (₹)"
              value={totalFare}
              onChangeText={(text) => {
                setTotalFare(text);
                if (errors.totalFare) {
                  setErrors((prev) => ({ ...prev, totalFare: undefined }));
                }
              }}
              keyboardType="decimal-pad"
              placeholder="e.g. 400"
              leftIcon="cash-outline"
              helperText={
                showFarePreview
                  ? `You'll pay ${formatInr(parsedFare)} solo · ${formatInr(
                      calculatePerPersonFare(
                        parsedFare,
                        Number.isInteger(parsedSeats) && parsedSeats >= 2
                          ? parsedSeats
                          : 2
                      )
                    )} per person if ${
                      Number.isInteger(parsedSeats) && parsedSeats >= 2
                        ? parsedSeats
                        : 2
                    } ride`
                  : 'Fare splits automatically as students join.'
              }
              error={errors.totalFare}
            />

            <FormInput
              label="Notes (Optional)"
              value={notes}
              onChangeText={(text) => {
                setNotes(text);
                if (errors.notes) {
                  setErrors((prev) => ({ ...prev, notes: undefined }));
                }
              }}
              placeholder="Luggage space, pickup landmark, cab type..."
              leftIcon="document-text-outline"
              multiline
              maxLength={NOTES_MAX_LENGTH + 20}
              helperText={`${notes.trim().length}/${NOTES_MAX_LENGTH} characters`}
              error={errors.notes}
            />

            <PrimaryButton
              title="Publish Ride"
              onPress={handleSubmit}
              icon="checkmark-circle-outline"
              style={styles.submitBtn}
              skipHaptic
            />
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
  },
  flex: {
    flex: 1,
  },
  scrollContent: {
    padding: 16,
    paddingBottom: 36,
  },
  title: {
    fontSize: 24,
    fontWeight: '800',
  },
  subtitle: {
    fontSize: 14,
    marginTop: 4,
    marginBottom: 14,
  },
  card: {
    borderWidth: 1,
    padding: 16,
  },
  sectionHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  sectionLabel: {
    fontSize: 15,
    fontWeight: '700',
  },
  locationBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: MIN_TOUCH_TARGET - 6,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 9999,
    gap: 5,
  },
  locationBtnText: {
    fontSize: 13,
    fontWeight: '700',
  },
  banner: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 10,
    borderRadius: 10,
    marginBottom: 12,
    gap: 8,
  },
  bannerText: {
    flex: 1,
    fontSize: 13,
    fontWeight: '500',
  },
  fieldLabel: {
    fontSize: 14,
    fontWeight: '600',
  },
  dateTimeRow: {
    flexDirection: 'row',
    gap: 10,
  },
  dateTimeBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: MIN_TOUCH_TARGET,
    paddingHorizontal: 12,
    borderRadius: 12,
    borderWidth: 1,
    gap: 8,
  },
  dateTimeBtnText: {
    fontSize: 14,
    fontWeight: '600',
  },
  helperDate: {
    fontSize: 12,
    marginTop: 6,
    marginBottom: 10,
  },
  errorText: {
    fontSize: 12,
    fontWeight: '500',
    marginBottom: 10,
  },
  pickerContainer: {
    marginBottom: 14,
  },
  donePickerBtn: {
    marginTop: 8,
  },
  seatsSection: {
    marginTop: 4,
  },
  seatQuickRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 10,
  },
  seatPill: {
    flex: 1,
    minHeight: MIN_TOUCH_TARGET - 6,
    borderRadius: 10,
    borderWidth: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  seatPillText: {
    fontSize: 13,
    fontWeight: '600',
  },
  submitBtn: {
    marginTop: 6,
  },
});
