import * as Haptics from 'expo-haptics';
import { Platform } from 'react-native';

function isHapticsSupported(): boolean {
  return Platform.OS === 'ios' || Platform.OS === 'android';
}

export async function triggerLightHaptic(): Promise<void> {
  if (!isHapticsSupported()) {
    return;
  }
  try {
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
  } catch {
    // Safe no-op on unsupported devices/simulators
  }
}

export async function triggerSuccessHaptic(): Promise<void> {
  if (!isHapticsSupported()) {
    return;
  }
  try {
    await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
  } catch {
    // Safe no-op
  }
}

export async function triggerWarningHaptic(): Promise<void> {
  if (!isHapticsSupported()) {
    return;
  }
  try {
    await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
  } catch {
    // Safe no-op
  }
}

export async function triggerErrorHaptic(): Promise<void> {
  if (!isHapticsSupported()) {
    return;
  }
  try {
    await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
  } catch {
    // Safe no-op
  }
}
