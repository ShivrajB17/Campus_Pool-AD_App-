import React, { useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { FormInput, PrimaryButton } from '../components';
import { useAppState } from '../hooks/useAppState';
import { useTheme } from '../hooks/useTheme';
import { triggerErrorHaptic, triggerSuccessHaptic } from '../services/haptics';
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
      await triggerErrorHaptic();
      return;
    }

    setSaving(true);
    try {
      await saveProfile(name, phone);
      await triggerSuccessHaptic();
    } finally {
      setSaving(false);
    }
  };

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: theme.colors.background }]}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
        >
          <View
            style={[styles.heroBadge, { backgroundColor: theme.colors.primarySoft }]}
          >
            <Ionicons name="car-sport" size={38} color={theme.colors.primary} />
          </View>

          <Text style={[styles.title, { color: theme.colors.text }]}>
            Welcome to CampusPool
          </Text>
          <Text style={[styles.subtitle, { color: theme.colors.textSecondary }]}>
            Discover, post, and split cab or auto rides with fellow students — fast,
            simple, and works 100% offline.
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
            <FormInput
              label="Your Name"
              value={name}
              onChangeText={(text) => {
                setName(text);
                if (errors.name) {
                  setErrors((prev) => ({ ...prev, name: undefined }));
                }
              }}
              placeholder="e.g. Ananya Sharma"
              leftIcon="person-outline"
              autoCapitalize="words"
              returnKeyType="next"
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
              placeholder="e.g. +91 9876543210"
              leftIcon="call-outline"
              keyboardType="phone-pad"
              returnKeyType="done"
              helperText="Shown to co-riders so you can call or SMS to coordinate pickup."
              error={errors.phone}
            />

            <PrimaryButton
              title="Get Started"
              onPress={() => {
                void handleContinue();
              }}
              loading={saving}
              icon="arrow-forward"
              style={styles.submitBtn}
              skipHaptic
            />
          </View>

          <View style={styles.offlineNote}>
            <Ionicons
              name="cloud-offline-outline"
              size={16}
              color={theme.colors.textMuted}
            />
            <Text style={[styles.offlineText, { color: theme.colors.textMuted }]}>
              Saved locally on your device. No account or internet required.
            </Text>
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
    flexGrow: 1,
    justifyContent: 'center',
    padding: 20,
  },
  heroBadge: {
    width: 72,
    height: 72,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 18,
  },
  title: {
    fontSize: 28,
    fontWeight: '800',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 15,
    lineHeight: 22,
    marginBottom: 24,
  },
  card: {
    borderWidth: 1,
    padding: 18,
  },
  submitBtn: {
    marginTop: 6,
  },
  offlineNote: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    marginTop: 18,
  },
  offlineText: {
    fontSize: 13,
  },
});
