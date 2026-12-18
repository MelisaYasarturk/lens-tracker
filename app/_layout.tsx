import "react-native-gesture-handler";
import "@/global.css";

import React, { useEffect, useState } from "react";
import { AppState } from "react-native";
import { Stack, useRouter, useSegments } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { I18nextProvider } from "react-i18next";

import { useSettingsStore } from "@/store/useSettingsStore";
import { useLensStore } from "@/store/useLensStore";
import i18n, { initI18n } from "@/services/i18n";
import {
  ensureNotificationChannel,
  subscribeToNotificationResponses,
  synchronizeLensNotifications,
} from "@/services/notifications";
import { refreshWidgetData } from "@/services/widget";

SplashScreen.preventAutoHideAsync().catch(() => {
  /* no-op: already hidden or not supported on this platform */
});

export default function RootLayout() {
  const [appReady, setAppReady] = useState(false);
  const settingsHydrate = useSettingsStore((s) => s.hydrate);
  const lensHydrate = useLensStore((s) => s.hydrate);
  const settings = useSettingsStore((s) => s.settings);
  const isSettingsHydrated = useSettingsStore((s) => s.isHydrated);
  const router = useRouter();
  const segments = useSegments();

  useEffect(() => {
    async function bootstrap() {
      initI18n();
      await Promise.all([settingsHydrate(), lensHydrate(), ensureNotificationChannel()]);
      await Promise.all([synchronizeLensNotifications("startup"), refreshWidgetData()]);
      setAppReady(true);
    }
    bootstrap();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!appReady) return;
    SplashScreen.hideAsync().catch(() => {});
  }, [appReady]);

  useEffect(() => {
    if (!appReady || !isSettingsHydrated) return;

    const inOnboarding = segments[0] === "(onboarding)";
    if (!settings.hasCompletedOnboarding && !inOnboarding) {
      router.replace("/(onboarding)/welcome");
    } else if (settings.hasCompletedOnboarding && inOnboarding) {
      router.replace("/(tabs)");
    }
  }, [appReady, isSettingsHydrated, settings.hasCompletedOnboarding, segments, router]);

  useEffect(() => {
    if (!appReady) return;
    const foregroundSubscription = AppState.addEventListener("change", (state) => {
      if (state === "active") {
        void synchronizeLensNotifications("foreground");
        void refreshWidgetData();
      }
    });
    const responseSubscription = subscribeToNotificationResponses(() => {
      router.replace("/(tabs)");
    });
    return () => {
      foregroundSubscription.remove();
      responseSubscription.remove();
    };
  }, [appReady, router]);

  if (!appReady) return null;

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <I18nextProvider i18n={i18n}>
          <Stack screenOptions={{ headerShown: false }}>
            <Stack.Screen name="(onboarding)" options={{ animation: "fade" }} />
            <Stack.Screen name="(tabs)" options={{ animation: "fade" }} />
          </Stack>
        </I18nextProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
