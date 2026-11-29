import { Ionicons } from '@expo/vector-icons';
import React, { useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MIN_TOUCH_TARGET } from '../constants/theme';
import { useAppState } from '../hooks/useAppState';
import { useTheme } from '../hooks/useTheme';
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

  const handleSaveProfile = async () => {
    const nextErrors = validateProfile(name, phone);
    setErrors(nextErrors);
    if (hasErrors(nextErrors)) {
      return;
    }

    setSaving(true);
    try {
      await saveProfile(name, phone);
      Alert.alert('Profile updated', 'Your student profile has been saved.');
    } finally {
      setSaving(false);
    }
  };

  const handleResetDemo = () => {
    Alert.alert(
      'Reset demo data?',
      'This restores the sample campus rides locally.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Reset Data',
          style: 'destructive',
          onPress: () => {
            void resetDemoData();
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
          <Text
            style={[styles.subtitle, { color: theme.colors.textSecondary }]}
          >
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

            <Text style={[styles.label, { color: theme.colors.text }]}>
              Full Name
            </Text>
            <TextInput
              value={name}
              onChangeText={setName}
              placeholder="Your name"
              placeholderTextColor={theme.colors.textMuted}
              accessibilityLabel="Full Name"
              style={[
                styles.input,
                {
                  color: theme.colors.text,
                  backgroundColor: theme.colors.background,
                  borderColor: errors.name
                    ? theme.colors.danger
                    : theme.colors.border,
                },
              ]}
            />
            {errors.name ? (
              <Text style={[styles.error, { color: theme.colors.danger }]}>
                {errors.name}
              </Text>
            ) : null}

            <Text
              style={[
                styles.label,
                { color: theme.colors.text, marginTop: 12 },
              ]}
            >
              Phone Number
            </Text>
            <TextInput
              value={phone}
              onChangeText={setPhone}
              placeholder="+91 9876543210"
              placeholderTextColor={theme.colors.textMuted}
              keyboardType="phone-pad"
              accessibilityLabel="Phone Number"
              style={[
                styles.input,
                {
                  color: theme.colors.text,
                  backgroundColor: theme.colors.background,
                  borderColor: errors.phone
                    ? theme.colors.danger
                    : theme.colors.border,
                },
              ]}
            />
            {errors.phone ? (
              <Text style={[styles.error, { color: theme.colors.danger }]}>
                {errors.phone}
              </Text>
            ) : null}

            <Pressable
              onPress={() => {
                void handleSaveProfile();
              }}
              disabled={saving}
              accessibilityRole="button"
              accessibilityLabel="Save Profile"
              style={[
                styles.button,
                { backgroundColor: theme.colors.primary, marginTop: 14 },
              ]}
            >
              {saving ? (
                <ActivityIndicator color="#FFFFFF" />
              ) : (
                <Text style={styles.buttonText}>Save Profile</Text>
              )}
            </Pressable>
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
                    onPress={() => setPreference(opt.key)}
                    accessibilityRole="button"
                    accessibilityLabel={`Theme ${opt.label}`}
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
                        selected
                          ? theme.colors.chipActiveText
                          : theme.colors.chipText
                      }
                    />
                    <Text
                      style={{
                        fontSize: 14,
                        fontWeight: '600',
                        color: selected
                          ? theme.colors.chipActiveText
                          : theme.colors.chipText,
                      }}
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
            <Text
              style={[styles.infoText, { color: theme.colors.textSecondary }]}
            >
              {rides.length} rides currently saved locally.
            </Text>
            <Pressable
              onPress={handleResetDemo}
              accessibilityRole="button"
              accessibilityLabel="Reset Demo Data"
              style={[
                styles.outlineBtn,
                { borderColor: theme.colors.border },
              ]}
            >
              <Text style={[styles.outlineText, { color: theme.colors.text }]}>
                Reset Demo Data
              </Text>
            </Pressable>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  flex: { flex: 1 },
  scrollContent: { padding: 16, paddingBottom: 32 },
  title: { fontSize: 24, fontWeight: '800' },
  subtitle: { fontSize: 13, marginTop: 2, marginBottom: 14 },
  card: { borderWidth: 1, padding: 16, marginBottom: 14 },
  sectionTitle: { fontSize: 16, fontWeight: '700', marginBottom: 12 },
  label: { fontSize: 14, fontWeight: '600', marginBottom: 6 },
  input: {
    minHeight: MIN_TOUCH_TARGET,
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 12,
    fontSize: 15,
  },
  error: { fontSize: 12, marginTop: 4 },
  button: {
    minHeight: MIN_TOUCH_TARGET,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  buttonText: { color: '#FFFFFF', fontSize: 15, fontWeight: '600' },
  themeRow: { flexDirection: 'row', gap: 8 },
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
  infoText: { fontSize: 14, marginBottom: 12 },
  outlineBtn: {
    minHeight: MIN_TOUCH_TARGET,
    borderRadius: 12,
    borderWidth: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  outlineText: { fontSize: 15, fontWeight: '600' },
});
