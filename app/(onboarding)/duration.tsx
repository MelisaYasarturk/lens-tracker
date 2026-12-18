import React, { useState } from "react";
import { View, Text, KeyboardAvoidingView, Platform } from "react-native";
import { useRouter } from "expo-router";
import { useTranslation } from "react-i18next";

import { Screen } from "@/components/ui/Screen";
import { Button } from "@/components/ui/Button";
import { DurationSelector } from "@/components/lens/DurationSelector";
import { useTheme } from "@/hooks/useTheme";
import { useSettingsStore } from "@/store/useSettingsStore";
import type { LensDurationPreset } from "@/types";

export default function DurationScreen() {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const router = useRouter();
  const setDuration = useSettingsStore((s) => s.setDuration);
  const currentDuration = useSettingsStore((s) => s.settings.duration);

  const [preset, setPreset] = useState<LensDurationPreset>(currentDuration.preset);
  const [days, setDays] = useState(currentDuration.days);

  const canContinue = days > 0;

  const handleContinue = async () => {
    await setDuration({ preset, days });
    router.push("/(onboarding)/notifications");
  };

  return (
    <Screen edges={["top", "bottom", "left", "right"]}>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <View style={{ flex: 1, paddingTop: 24 }}>
          <Text style={{ fontSize: 26, fontWeight: "800", color: colors.text, marginBottom: 8 }}>
            {t("onboarding.durationTitle")}
          </Text>
          <Text style={{ fontSize: 14, color: colors.textSecondary, marginBottom: 28, lineHeight: 20 }}>
            {t("onboarding.durationSubtitle")}
          </Text>

          <DurationSelector
            selectedPreset={preset}
            customDays={preset === "custom" ? days : undefined}
            onSelect={(p, d) => {
              setPreset(p);
              setDays(d);
            }}
          />

          <View style={{ flex: 1 }} />

          <View style={{ paddingBottom: 24 }}>
            <Button label={t("common.next")} onPress={handleContinue} disabled={!canContinue} />
          </View>
        </View>
      </KeyboardAvoidingView>
    </Screen>
  );
}
