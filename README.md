# CampusPool

**Campus Commute & Ride/Cab Pool Matcher for College Students**

CampusPool helps students share cab and auto rides across campus gates, hostels, railway stations, airports, malls, and off-campus housing—eliminating messy group chats and splitting fares live without needing an internet connection.

---

## Features

- **100% Offline-First**: All rides, student profile, theme preference, and filter settings persist locally via a wrapped `AsyncStorage` service (`src/services/storage.ts`) with debounced writes and safe corruption recovery.
- **Seeded Demo Rides**: Ships with 9 realistic upcoming rides relative to the current time, plus a **Reset Demo Data** control in **Profile & Settings**.
- **Smart Ride Feed**:
  - Live per-person fare calculation (`totalFare / occupiedSeats`, rounded to 2 decimals in `₹`)
  - Color-coded seat availability badges (Green / Amber "1 seat left" / Red "Full")
  - Combined filters for origin, destination, available seats only, and departure window (`All times`, `Today`, `Tonight`, `Tomorrow`) with one-tap **Clear all**
  - Sorted by soonest departure; past rides automatically hidden from the active feed
  - Pull-to-refresh and friendly empty states
- **Fast Ride Posting**:
  - Campus quick-select preset chips (`Main Gate`, `Hostel Block A`, `Hostel Block B`, `Library`, `Railway Station`, `Airport`, `City Mall`, `Off-campus PG Area`)
  - **Use my location** (`expo-location`) with foreground permission handling, reverse-geocoding, campus preset snapping, and silent fallback when permission is denied or offline
  - Native date & time picker (`@react-native-community/datetimepicker`)
  - Strict inline validation and live per-person fare preview
- **Ride Details & Coordination**:
  - Live Join / Leave seat updates (prevents overbooking, double-joining, and creator leaving their own ride)
  - Host **Cancel Ride** with confirmation dialog
  - One-tap **Call (`tel:`)** and **SMS (`sms:`)** buttons for host and co-riders with graceful fallback when unsupported
- **My Rides**: Segmented control for **Created**, **Joined**, and **Past** rides with quick Leave / Cancel actions.
- **Mobile Polish**: Light & Dark mode support (`System`, `Light`, `Dark`), `expo-haptics` feedback, 44px+ touch targets, accessibility labels, keyboard-avoiding forms, and Android hardware back handling.

---

## Screenshots

| Onboarding & Feed | Post a Ride | Ride Details & My Rides |
| :---: | :---: | :---: |
| _[Add screenshot: Feed light/dark]_ | _[Add screenshot: Post Ride + GPS]_ | _[Add screenshot: Ride Details + Split Fare]_ |

---

## Architecture Notes

```text
src/
├── components/     # Reusable UI primitives (RideCard, FilterBar, PresetChips, SeatBadge, PrimaryButton, FormInput, EmptyState)
├── constants/      # Theme palettes (light/dark), campus presets, storage keys
├── context/        # AppContext (Context + useReducer single source of truth) & ThemeContext
├── hooks/          # useAppState, useTheme, useFilteredRides
├── navigation/     # Native Stack + Bottom Tab navigation (AppNavigator, MainTabNavigator)
├── screens/        # Onboarding, RideFeed, PostRide, RideDetails, MyRides, ProfileSettings
├── services/       # StorageService (AsyncStorage wrapper), location, haptics, linking
├── types/          # Strict TypeScript interfaces
└── utils/          # Pure fare, time, filter, and validation logic + Jest unit tests
```

- **Derived State**: `occupiedSeats`, `remainingSeats`, and `perPersonFare` are never persisted—they are always derived from `ride.riders` and `ride.totalFare` via `src/utils/fare.ts`.
- **Storage Abstraction**: UI components and screens never import `AsyncStorage`; all persistence flows through `storageService`.

---

## Getting Started

### Prerequisites
- Node.js 18+ and npm
- Expo Go app on Android/iOS (for quick testing) or Android Studio / EAS CLI (for `.apk` builds)

### Install & Run Locally

```bash
npm install
npx expo start
```

- Scan the QR code with **Expo Go** on Android or the Camera app on iOS.
- Or run directly on a connected Android emulator/device:

```bash
npx expo start --android
```

### Verification Commands

```bash
npm test          # Run Jest unit tests for fare, time, filters, and validation
npm run typecheck # Run TypeScript strict check (tsc --noEmit)
npm run lint      # Run Expo ESLint checks
```

---

## Building an Installable Android `.apk`

`eas.json` is pre-configured with a `preview` profile (`"buildType": "apk"`) and `app.json` uses package ID `com.campuspool.app`.

### Option 1: Cloud Build via EAS (Recommended)

```bash
npm install -g eas-cli
eas login
eas build -p android --profile preview
```

Once complete, EAS provides a direct download link / QR code for the installable `.apk`.

### Option 2: Offline / Local Gradle Build

Requires Android SDK + JDK installed locally:

```bash
npx expo prebuild --platform android
cd android
./gradlew assembleRelease
```

The signed/unsigned release APK will be generated at:
`android/app/build/outputs/apk/release/app-release.apk`
