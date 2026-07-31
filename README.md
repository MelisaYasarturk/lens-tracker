# Lens Tracker

"Tap once. Let the app remember everything."

A production-ready React Native (Expo, TypeScript) app that tracks reusable
contact lens replacement cycles: countdown, history, stock, reminders, and
a widget-ready data layer.

## Getting Started

```bash
npm install
npx expo start
```

Requires Node 18+. Run on a device/simulator with Expo Go, or build a dev
client (`npx expo run:ios` / `npx expo run:android`) if you plan to add the
native widget extensions described below.

## Tech Stack

- Expo (SDK 51) + Expo Router (file-based navigation, typed routes)
- TypeScript, strict mode
- NativeWind (Tailwind for RN) — utility classes available via `className`,
  though most components use themed inline styles for full light/dark control
- Zustand for state (`store/useSettingsStore.ts`, `store/useLensStore.ts`)
- AsyncStorage for persistence (`services/storage.ts`)
- expo-notifications + expo-device for local reminders
- i18next + expo-localization for TR/EN, device-language auto-detect
- react-native-reanimated for all animation (progress bar, card entrance,
  button press, modal transitions, screen transitions)

## Folder Structure

```
app/                     Expo Router routes
  (onboarding)/           Welcome → Duration → Notification permission
  (tabs)/                 Home, History, Stock, Settings + tab bar
components/
  ui/                     Generic design-system primitives (Button, Card,
                          ProgressBar, Modal, Stepper, SettingsRow, ...)
  lens/                   Domain components (CountdownCard, DurationSelector,
                          ConfirmReplaceModal, EditRecordModal, ...)
  settings/               Settings-specific modals (time picker)
features/
  lens/hooks/             useReplaceLens — orchestrates the full "new lens"
                          side-effect chain (history, stock, widget, notifs)
hooks/                    useTheme, useCountdown
services/                 storage, i18n, notifications, widget bridge
store/                    Zustand stores
types/                    Shared TypeScript types
constants/                Design tokens (colors, spacing, radius, shadow)
locales/                  tr.json, en.json
utils/                    date.ts (all countdown math), uuid.ts
```

## Design System

Colors, spacing, and radii are centralized in `constants/theme.ts` and match
the supplied spec exactly (`#0F2244` primary, `#334C7D` accent, etc.). Light
and dark palettes both live there; `hooks/useTheme.ts` resolves the active
palette from the user's stored preference and, in "system" mode, the device
color scheme via `useColorScheme()`.

## State & Data Flow

- `useLensStore` owns `history: LensRecord[]` and derives `currentLens` from
  the most recent record, so the two can never drift out of sync.
- `useSettingsStore` owns duration, theme, language, notification prefs,
  stock prefs, and the onboarding flag — all persisted to AsyncStorage.
- `useReplaceLens` (in `features/lens/hooks`) is the single entry point for
  "I put on new lenses": it writes the history record, optionally
  decrements stock (firing a low-stock notification if needed), refreshes
  the widget snapshot, and reschedules reminders — in that order, so a
  failure partway through never leaves notifications stale.

## Notifications

`services/notifications.ts` schedules local notifications relative to the
lens expiry date: N days before (configurable, default 5/1/0) and,
optionally, one the day after expiry. Rescheduling always cancels this
app's previously scheduled reminders first (tagged via `data.tag`) so
changing the duration, the time-of-day, or replacing early never results in
duplicate or stale alerts.

## Widgets

Expo's managed workflow does not include native Home Screen widgets
(WidgetKit on iOS, AppWidgetProvider on Android) — both require native
targets that Expo Go can't run. `services/widget.ts` keeps a single
always-current JSON snapshot (`remainingDays`, `progress`, `state`, etc.) in
AsyncStorage, called after every state change that should be reflected in a
widget. To ship the native pieces:

1. Eject to a dev client / prebuild (`npx expo prebuild`).
2. iOS: add a WidgetKit extension + App Group, and swap the AsyncStorage
   write in `updateWidgetData()` for a shared UserDefaults write, then call
   `WidgetCenter.shared.reloadAllTimelines()`.
3. Android: add an `AppWidgetProvider`, and swap the write for a native
   module call that triggers `AppWidgetManager.updateAppWidget(...)`.

No feature code needs to change — every call site already calls
`updateWidgetData()`.

## Localization

All strings live in `locales/tr.json` / `locales/en.json`. `services/i18n.ts`
detects the device language on first launch (defaulting to Turkish if
unsupported) and persists a manual override the instant the user changes it
in Settings — `i18next`'s `changeLanguage()` re-renders every `useTranslation()`
consumer immediately, no restart required.

## Known Gaps / Next Steps

- App icon/splash are solid placeholder PNGs — swap `assets/images/*` with
  final artwork before shipping.
- Native widget extensions are architected for but not implemented (see
  above) — they require ejecting from Expo Go.
- Tab bar icons are simple geometric placeholders; swap in an icon set
  (e.g. `lucide-react-native`) for the final visual pass.
