import { Ionicons } from '@expo/vector-icons';
import React, { useState } from 'react';
import {
  ActivityIndicator,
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
import { ProfileFormErrors } from '../types';
import { hasErrors, validateProfile } from '../utils/validation';

export function OnboardingScreen() {
  const { theme } = useTheme();
  const { saveProfile } = useAppState();
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [errors, setErrors] = useState<ProfileFormErrors>({});
  const [saving, setSaving] = useState(false);

  const handleContinue = async () => {
    const nextErrors = validateProfile(name, phone);
    setErrors(nextErrors);
    if (hasErrors(nextErrors)) {
      return;
    }

    setSaving(true);
    try {
      await saveProfile(name, phone);
    } finally {
      setSaving(false);
    }
  };

  return (
    <SafeAreaView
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
          <View
            style={[
              styles.heroBadge,
              { backgroundColor: theme.colors.primarySoft },
            ]}
          >
            <Ionicons name="car-sport" size={38} color={theme.colors.primary} />
          </View>

          <Text style={[styles.title, { color: theme.colors.text }]}>
            Welcome to CampusPool
          </Text>
          <Text
            style={[styles.subtitle, { color: theme.colors.textSecondary }]}
          >
            Discover, post, and split cab or auto rides with fellow students —
            fast, simple, and works 100% offline.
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
            <Text style={[styles.label, { color: theme.colors.text }]}>
              Your Name
            </Text>
            <TextInput
              value={name}
              onChangeText={(text) => {
                setName(text);
                if (errors.name) {
                  setErrors((prev) => ({ ...prev, name: undefined }));
                }
              }}
              placeholder="e.g. Ananya Sharma"
              placeholderTextColor={theme.colors.textMuted}
              autoCapitalize="words"
              accessibilityLabel="Your Name"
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
              onChangeText={(text) => {
                setPhone(text);
                if (errors.phone) {
                  setErrors((prev) => ({ ...prev, phone: undefined }));
                }
              }}
              placeholder="e.g. +91 9876543210"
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
                void handleContinue();
              }}
              disabled={saving}
              accessibilityRole="button"
              accessibilityLabel="Get Started"
              style={[
                styles.button,
                { backgroundColor: theme.colors.primary, marginTop: 18 },
              ]}
            >
              {saving ? (
                <ActivityIndicator color="#FFFFFF" />
              ) : (
                <Text style={styles.buttonText}>Get Started</Text>
              )}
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
  scrollContent: { flexGrow: 1, justifyContent: 'center', padding: 20 },
  heroBadge: {
    width: 72,
    height: 72,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 18,
  },
  title: { fontSize: 28, fontWeight: '800', marginBottom: 8 },
  subtitle: { fontSize: 15, lineHeight: 22, marginBottom: 24 },
  card: { borderWidth: 1, padding: 18 },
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
});
