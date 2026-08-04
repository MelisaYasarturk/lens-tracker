# 👁️ Lens Tracker

> *"Tap once. Let the app remember everything."*

A production-ready **React Native (Expo, TypeScript)** mobile application to track contact lens replacement cycles with automatic countdowns, stock management, and smart local notifications.

---

## ✨ Features

* ⏳ **Smart Countdown & History:** Tracks active lens status, progress, and historical wear logs.
* 📦 **Stock Management:** Automatically decrements stock on replacement and alerts when running low.
* 🔔 **Local Reminders:** Configurable notifications (e.g., 5, 1, or 0 days before expiry) via `expo-notifications`.
* 🌍 **Localization:** Automatic language detection with full Turkish (TR) and English (EN) support.
* 🎨 **Theme & Animations:** Dark/Light mode support with smooth animations powered by `react-native-reanimated`.
* 🧩 **Widget-Ready:** Background data bridge prepared for future iOS (WidgetKit) and Android widgets.

---

## 📱 Screenshots

<p align="center">
  <img src="docs/screenshots/onboarding.PNG" width="200" />
  <img src="docs/screenshots/home.PNG" width="200" />
  <img src="docs/screenshots/settings.PNG" width="200" />
  <img src="docs/screenshots/stock.PNG" width="200" />
</p>

---

## 🛠️ Tech Stack

* **Framework:** Expo (SDK 51), Expo Router
* **Language:** TypeScript (Strict Mode)
* **State Management:** Zustand + AsyncStorage
* **Styling:** NativeWind (Tailwind CSS for RN) & Dynamic Theme Tokens
* **Localization:** i18next + `expo-localization`
* **Animations:** `react-native-reanimated`

---

## 🚀 Getting Started

### Prerequisites
* Node.js 18+
* Expo Go app or iOS/Android Simulator

### Installation

1. **Clone the repository:**
   ```bash
   git clone [https://github.com/username/lens-tracker.git](https://github.com/username/lens-tracker.git)
   cd lens-tracker
