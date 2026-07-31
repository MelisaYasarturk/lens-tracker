import React, { useState } from "react";
import { View, Text } from "react-native";
import { useRouter } from "expo-router";
import { useTranslation } from "react-i18next";

import { Screen } from "@/components/ui/Screen";
import { Button } from "@/components/ui/Button";
import { useTheme } from "@/hooks/useTheme";
import { useSettingsStore } from "@/store/useSettingsStore";
import { requestNotificationPermissions } from "@/services/notifications";

export default function NotificationPermissionScreen() {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const router = useRouter();
  const completeOnboarding = useSettingsStore((s) => s.completeOnboarding);
  const setNotificationSettings = useSettingsStore((s) => s.setNotificationSettings);
  const [isRequesting, setIsRequesting] = useState(false);

  const finishOnboarding = async () => {
    await completeOnboarding();
    router.replace("/(tabs)");
  };

  const handleAllow = async () => {
    setIsRequesting(true);
    try {
      const granted = await requestNotificationPermissions();
      await setNotificationSettings({ enabled: granted });
    } finally {
      setIsRequesting(false);
      await finishOnboarding();
    }
  };

  const handleLater = async () => {
    await setNotificationSettings({ enabled: false });
    await finishOnboarding();
  };

  return (
    <Screen edges={["top", "bottom", "left", "right"]}>
      <View style={{ flex: 1, justifyContent: "space-between", paddingTop: 40, paddingBottom: 24 }}>
        <View style={{ flex: 1, alignItems: "center", justifyContent: "center" }}>
          <View
            style={{
              width: 140,
              height: 140,
              borderRadius: 70,
              backgroundColor: `${colors.warning}18`,
              alignItems: "center",
              justifyContent: "center",
              marginBottom: 32,
            }}
          >
            <View
              style={{
                width: 72,
                height: 72,
                borderRadius: 36,
                borderWidth: 5,
                borderColor: colors.warning,
              }}
            />
          </View>
          <Text
            style={{
              fontSize: 24,
              fontWeight: "800",
              color: colors.text,
              textAlign: "center",
              marginBottom: 12,
            }}
          >
            {t("onboarding.notificationTitle")}
          </Text>
          <Text
            style={{
              fontSize: 15,
              color: colors.textSecondary,
              textAlign: "center",
              lineHeight: 22,
              paddingHorizontal: 12,
            }}
          >
            {t("onboarding.notificationSubtitle")}
          </Text>
        </View>

        <View style={{ gap: 12 }}>
          <Button label={t("onboarding.allow")} onPress={handleAllow} loading={isRequesting} />
          <Button
            label={t("onboarding.later")}
            onPress={handleLater}
            variant="ghost"
            disabled={isRequesting}
          />
        </View>
      </View>
    </Screen>
  );
}
