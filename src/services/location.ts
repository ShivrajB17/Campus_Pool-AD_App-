import * as Location from 'expo-location';
import { CAMPUS_PRESETS } from '../constants/presets';

export interface LocationLookupResult {
  status: 'success' | 'denied' | 'unavailable' | 'error';
  label?: string;
  matchedPreset?: string;
  message?: string;
}

function matchCampusPreset(addressText: string): string | undefined {
  const lower = addressText.toLowerCase();
  for (const preset of CAMPUS_PRESETS) {
    if (lower.includes(preset.label.toLowerCase())) {
      return preset.label;
    }
    for (const kw of preset.keywords) {
      if (lower.includes(kw)) {
        return preset.label;
      }
    }
  }
  return undefined;
}

function formatGeocodeAddress(place: Location.LocationGeocodedAddress): string {
  const parts = [place.name, place.street, place.district, place.city]
    .filter((part): part is string => Boolean(part && part.trim()))
    .map((part) => part.trim());

  const unique: string[] = [];
  for (const part of parts) {
    if (!unique.some((u) => u.toLowerCase() === part.toLowerCase())) {
      unique.push(part);
    }
  }

  return unique.slice(0, 2).join(', ');
}

export async function detectPickupLocation(): Promise<LocationLookupResult> {
  try {
    const servicesEnabled = await Location.hasServicesEnabledAsync();
    if (!servicesEnabled) {
      return {
        status: 'unavailable',
        message: 'Location services are turned off. Pick a campus preset below.',
      };
    }

    const currentPermission = await Location.getForegroundPermissionsAsync();
    let finalStatus = currentPermission.status;

    if (finalStatus === Location.PermissionStatus.UNDETERMINED) {
      const requested = await Location.requestForegroundPermissionsAsync();
      finalStatus = requested.status;
    }

    if (finalStatus !== Location.PermissionStatus.GRANTED) {
      return {
        status: 'denied',
        message: 'Location permission denied. Choose a campus preset below.',
      };
    }

    const position = await Location.getCurrentPositionAsync({
      accuracy: Location.Accuracy.Balanced,
    });

    const places = await Location.reverseGeocodeAsync({
      latitude: position.coords.latitude,
      longitude: position.coords.longitude,
    });

    if (!places.length) {
      return {
        status: 'success',
        label: 'Main Gate',
        matchedPreset: 'Main Gate',
        message: 'Snapped to Main Gate. You can edit or pick another preset.',
      };
    }

    const readable = formatGeocodeAddress(places[0]);
    const matchedPreset = readable ? matchCampusPreset(readable) : undefined;
    const label = matchedPreset ?? (readable || 'Main Gate');

    return {
      status: 'success',
      label,
      matchedPreset,
      message: matchedPreset
        ? `Snapped to campus preset: ${matchedPreset}`
        : `Detected: ${label}`,
    };
  } catch {
    return {
      status: 'error',
      message: 'Could not detect location offline. Pick a campus preset below.',
    };
  }
}
