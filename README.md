# 👁️ Lens Routine

> *“Tap once. Let the app remember everything.”*

Lens Routine is a React Native mobile app for tracking contact-lens replacement cycles. It shows the current cycle day, remaining days, replacement status and history in a focused, responsive interface for iOS and Android.

## Features

- Contact-lens replacement cycle tracking with configurable durations.
- Current day, remaining days and replacement-status feedback.
- Lens replacement history, including editing and deleting records.
- Stock tracking with optional low-stock notifications.
- Light and dark themes with responsive layouts.
- Five supported languages: Turkish, English, German, French and Spanish.
- Localized notification content and scheduled replacement reminders.
- Home-screen widgets with small and horizontal/medium layouts on iOS and Android.
- Native iOS WidgetKit and Android App Widget implementations.

## Visual identity

The interface uses a compact, card-based design with shared light/dark theme tokens and the Lens Routine palette:

- Midnight: `#122C4F`
- Pearl: `#FBF9E4`
- Denim: `#5B88B2`
- Avocado: `#DCF4A2`

The same palette is used across the main app, notification styling and widgets. Widget layouts are designed to keep the status badge, progress indicator and cycle information readable at small sizes.

## Screenshots

<p align="center">
  <img src="docs/screenshots/onboarding.PNG" width="200" alt="Lens Routine onboarding" />
  <img src="docs/screenshots/home.PNG" width="200" alt="Lens Routine home screen" />
  <img src="docs/screenshots/settings.PNG" width="200" alt="Lens Routine settings" />
  <img src="docs/screenshots/stock.PNG" width="200" alt="Lens Routine stock" />
  <img src="docs/screenshots/onboarding.PNG" width="200" />
  <img src="docs/screenshots/home.PNG" width="200" />
  <img src="docs/screenshots/settings.PNG" width="200" />
  <img src="docs/screenshots/stock.PNG" width="200" />
</p>

## Tech stack

- React Native `0.88.2`
- Expo SDK 58
- TypeScript
- Expo Router
- NativeWind and Tailwind CSS
- Zustand
- AsyncStorage
- Expo Notifications
- Expo Widgets
- iOS WidgetKit and Android native App Widget providers
- i18next and `expo-localization`

The app stores user data locally. The widget bridge is implemented in `services/widget.ts`; native widget layouts live in `widgets/`, with the generated iOS and Android native targets under `ios/` and `android/`.

## Getting started

### Prerequisites

- Node.js compatible with Expo SDK 58
- npm
- Xcode and an iOS simulator or device for iOS development
- Android Studio and an Android emulator or device for Android development

Because the project includes native widgets and notification modules, use an Expo development build for device testing. Expo Go does not provide the complete native widget target configuration.

### Installation

```bash
npm install
```

### Start the JavaScript development server

```bash
npm start
```

### Build and run the iOS development version

```bash
npm run ios
```

### Build and run the Android development version

```bash
npm run android
```

The `ios` and `android` scripts use `expo run`, so they build the native development projects and launch the selected simulator or connected device.

## Notifications

Production scheduling is based on the active lens cycle, notification settings and the selected language. The scheduler cancels and rebuilds Lens Routine reminders when relevant data changes. Replacement-day reminders are scheduled for 09:00 and 21:00 on the replacement day; overdue reminders begin on the following day at 09:00.

Automatic production notification scheduling remains disabled in development builds while native pending-notification behavior is being verified. This quarantine does not disable the user-triggered development test notification tools described below.

The repository does not claim that all production notification behavior has been fully verified on physical devices. Device-level delivery, permission and platform scheduling behavior should be tested separately before release.

## Development-only notification diagnostics

The notification diagnostics screen is available only in development builds. It is not a normal user-facing Settings feature and is excluded from release behavior.

Open it with the development deep link:

```text
lenstracker://notification-diagnostics
```

The screen can inspect pending Lens Routine notifications, show the current schedule preview, compare repeated dry-run plans, clean development notification state and send or cancel development test notifications. Its controls never enable automatic production scheduling and use only `dev-test-` identifiers for native test notifications.

## Validation commands

```bash
npm run typecheck
npm run check:locales
npm run check:date-boundaries
git diff --check
```

The project also defines:

```bash
npm run lint
```

The lint command currently requires an ESLint 9 flat configuration file (`eslint.config.js`, `eslint.config.mjs` or `eslint.config.cjs`) to be present.

## Project structure

```text
app/                  Expo Router screens and layouts
components/            Reusable UI and brand components
constants/             Theme tokens and app constants
features/              Lens-domain hooks and actions
hooks/                 Shared React hooks
locales/               Turkish, English, German, French and Spanish translations
services/              Storage, localization, notifications and widget bridges
store/                 Zustand stores
utils/                 Date and utility functions
widgets/               Expo Widgets layouts and platform adapters
ios/                   Native iOS app and WidgetKit target
android/               Native Android app and App Widget providers
```
