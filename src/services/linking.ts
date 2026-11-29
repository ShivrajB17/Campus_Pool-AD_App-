import { Alert, Linking, Platform } from 'react-native';
import { normalizePhone } from '../utils/validation';
import { triggerErrorHaptic, triggerLightHaptic } from './haptics';

export async function openPhoneDialer(phone: string): Promise<void> {
  const cleaned = normalizePhone(phone);
  if (!cleaned) {
    await triggerErrorHaptic();
    Alert.alert('Invalid number', 'No phone number is available for this rider.');
    return;
  }

  const url = `tel:${cleaned}`;
  try {
    const supported = await Linking.canOpenURL(url);
    if (!supported) {
      await triggerErrorHaptic();
      Alert.alert(
        'Dialer unavailable',
        `This device cannot open phone calls directly. Number: ${cleaned}`
      );
      return;
    }
    await triggerLightHaptic();
    await Linking.openURL(url);
  } catch {
    await triggerErrorHaptic();
    Alert.alert(
      'Unable to call',
      `Could not launch the phone app. You can dial ${cleaned} manually.`
    );
  }
}

export async function openSmsComposer(phone: string, body?: string): Promise<void> {
  const cleaned = normalizePhone(phone);
  if (!cleaned) {
    await triggerErrorHaptic();
    Alert.alert('Invalid number', 'No phone number is available for this rider.');
    return;
  }

  const separator = Platform.OS === 'ios' ? '&' : '?';
  const encodedBody = body ? `${separator}body=${encodeURIComponent(body)}` : '';
  const url = `sms:${cleaned}${encodedBody}`;

  try {
    const supported = await Linking.canOpenURL(url);
    if (!supported) {
      await triggerErrorHaptic();
      Alert.alert(
        'Messaging unavailable',
        `This device cannot open SMS messages directly. Number: ${cleaned}`
      );
      return;
    }
    await triggerLightHaptic();
    await Linking.openURL(url);
  } catch {
    await triggerErrorHaptic();
    Alert.alert(
      'Unable to send SMS',
      `Could not launch the messaging app. You can text ${cleaned} manually.`
    );
  }
}
