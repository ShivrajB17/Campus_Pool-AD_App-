import { Ionicons } from '@expo/vector-icons';
import React, { useState } from 'react';
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { FormInput, PrimaryButton } from '../components';
import { MIN_TOUCH_TARGET } from '../constants/theme';
import { useAppState } from '../hooks/useAppState';
import { useTheme } from '../hooks/useTheme';
import {
  triggerErrorHaptic,
  triggerLightHaptic,
  triggerSuccessHaptic,
} from '../services/haptics';
import { ProfileFormErrors, ThemePreference } from '../types';
import { hasErrors, validateProfile } from '../utils/validation';

const THEME_OPTIONS: {
  key: ThemePreference;
  label: string;
  icon: keyof typeof Ionicons.glyphMap;
}[] = [
  { key: 'system', label: 'System', icon: 'phone-portrait-outline' },
  { key: 'light', label: 'Light', icon: 'sunny-outline' },
  { key: 'dark', label: 'Dark', icon: 'moon-outline' },
];

export function ProfileSettingsScreen() {
  const { theme, preference, setPreference } = useTheme();
  const {
    state: { user, rides },
    saveProfile,
    resetDemoData,
  } = useAppState();

  const [name, setName] = useState(user?.name ?? '');
  const [phone, setPhone] = useState(user?.phone ?? '');
  const [errors, setErrors] = useState<ProfileFormErrors>({});
  const [saving, setSaving] = useState(false);
  const [resetting, setResetting] = useState(false);

  const handleSaveProfile = async () => {
    const nextErrors = validateProfile(name, phone);
    setErrors(nextErrors);
    if (hasErrors(nextErrors)) {
      await triggerErrorHaptic();
      return;
    }

    setSaving(true);
    try {
      await saveProfile(name, phone);
      await triggerSuccessHaptic();
      Alert.alert('Profile updated', 'Your student profile has been saved.');
    } finally {
      setSaving(false);
    }
  };

  const handleResetDemo = () => {
    Alert.alert(
      'Reset demo data?',
      'This restores the sample campus rides and removes custom rides created or joined locally.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Reset Data',
          style: 'destructive',
          onPress: () => {
            setResetting(true);
            resetDemoData()
              .then(async () => {
                await triggerSuccessHaptic();
                Alert.alert(
                  'Demo data restored',
                  'Fresh upcoming sample rides are now loaded.'
                );
              })
              .finally(() => setResetting(false));
          },
        },
      ]
    );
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
          <Text style={[styles.title, { color: theme.colors.text }]}>
            Profile & Settings
          </Text>
          <Text style={[styles.subtitle, { color: theme.colors.textSecondary }]}>
            Stored locally on this device · works offline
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
            <Text style={[styles.sectionTitle, { color: theme.colors.text }]}>
              Student Profile
            </Text>

            <FormInput
              label="Full Name"
              value={name}
              onChangeText={(text) => {
                setName(text);
                if (errors.name) {
                  setErrors((prev) => ({ ...prev, name: undefined }));
                }
              }}
              placeholder="Your name"
              leftIcon="person-outline"
              autoCapitalize="words"
              error={errors.name}
            />

            <FormInput
              label="Phone Number"
              value={phone}
              onChangeText={(text) => {
                setPhone(text);
                if (errors.phone) {
                  setErrors((prev) => ({ ...prev, phone: undefined }));
                }
              }}
              placeholder="+91 9876543210"
              leftIcon="call-outline"
              keyboardType="phone-pad"
              error={errors.phone}
            />

            <PrimaryButton
              title="Save Profile"
              onPress={() => {
                void handleSaveProfile();
              }}
              loading={saving}
              icon="save-outline"
              skipHaptic
            />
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
              Appearance
            </Text>
            <View style={styles.themeRow}>
              {THEME_OPTIONS.map((opt) => {
                const selected = preference === opt.key;
                return (
                  <Pressable
                    key={opt.key}
                    onPress={() => {
                      void triggerLightHaptic();
                      setPreference(opt.key);
                    }}
                    accessibilityRole="button"
                    accessibilityLabel={`Theme ${opt.label}`}
                    accessibilityState={{ selected }}
                    style={[
                      styles.themeOption,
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
                    <Ionicons
                      name={opt.icon}
                      size={16}
                      color={
                        selected ? theme.colors.chipActiveText : theme.colors.chipText
                      }
                    />
                    <Text
                      style={[
                        styles.themeLabel,
                        {
                          color: selected
                            ? theme.colors.chipActiveText
                            : theme.colors.chipText,
                        },
                      ]}
                    >
                      {opt.label}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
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
              Demo & Local Storage
            </Text>
            <Text style={[styles.infoText, { color: theme.colors.textSecondary }]}>
              {rides.length} {rides.length === 1 ? 'ride' : 'rides'} currently saved
              locally. Resetting restores the sample campus rides with upcoming times.
            </Text>
            <PrimaryButton
              title="Reset Demo Data"
              onPress={handleResetDemo}
              variant="outline"
              loading={resetting}
              icon="refresh-outline"
              style={styles.resetBtn}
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
    paddingBottom: 32,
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
  card: {
    borderWidth: 1,
    padding: 16,
    marginBottom: 14,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '700',
    marginBottom: 12,
  },
  themeRow: {
    flexDirection: 'row',
    gap: 8,
  },
  themeOption: {
    flex: 1,
    minHeight: MIN_TOUCH_TARGET,
    borderRadius: 12,
    borderWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  themeLabel: {
    fontSize: 14,
    fontWeight: '600',
  },
  infoText: {
    fontSize: 14,
    lineHeight: 20,
    marginBottom: 14,
  },
  resetBtn: {
    marginTop: 2,
  },
});
