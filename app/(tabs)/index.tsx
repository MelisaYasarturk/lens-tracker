import React, { useState } from "react";
import { View, Text, ScrollView } from "react-native";
import { useTranslation } from "react-i18next";
import Animated, { FadeIn } from "react-native-reanimated";

import { Screen } from "@/components/ui/Screen";
import { Button } from "@/components/ui/Button";
import { LensCountdownCard } from "@/components/lens/LensCountdownCard";
import { ConfirmReplaceModal } from "@/components/lens/ConfirmReplaceModal";
import { useTheme } from "@/hooks/useTheme";
import { useCountdown } from "@/hooks/useCountdown";
import { useReplaceLens } from "@/features/lens/hooks/useReplaceLens";
import { useSettingsStore } from "@/store/useSettingsStore";
import { formatDisplayDate } from "@/utils/date";

export default function HomeScreen() {
  const { t, i18n } = useTranslation();
  const { colors } = useTheme();
  const countdown = useCountdown();
  const { replaceLens, isProcessing } = useReplaceLens();
  const language = useSettingsStore((s) => s.settings.language);
  const [modalVisible, setModalVisible] = useState(false);

  const handleConfirm = async () => {
    await replaceLens();
    setModalVisible(false);
  };

  return (
    <Screen>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingTop: 16, paddingBottom: 32 }}
      >
        <Text style={{ fontSize: 26, fontWeight: "800", color: colors.text, marginBottom: 20 }}>
          {t("tabs.home")}
        </Text>

        {countdown.hasActiveLens ? (
          <>
            <LensCountdownCard countdown={countdown} />

            <View style={{ marginTop: 20, marginBottom: 24 }}>
              <Text style={{ fontSize: 13, color: colors.textSecondary }}>
                {t("home.lastReplacement")}
              </Text>
              <Text style={{ fontSize: 15, fontWeight: "600", color: colors.text, marginTop: 2 }}>
                {countdown.startedAt ? formatDisplayDate(countdown.startedAt, language) : "—"}
              </Text>
            </View>
          </>
        ) : (
          <Animated.View entering={FadeIn.duration(300)} style={{ alignItems: "center", paddingVertical: 60 }}>
            <View
              style={{
                width: 96,
                height: 96,
                borderRadius: 48,
                backgroundColor: `${colors.primary}12`,
                marginBottom: 20,
              }}
            />
            <Text style={{ fontSize: 17, fontWeight: "700", color: colors.text, marginBottom: 6 }}>
              {t("home.noActiveLens")}
            </Text>
            <Text style={{ fontSize: 14, color: colors.textSecondary, textAlign: "center" }}>
              {t("home.startFirstLens")}
            </Text>
          </Animated.View>
        )}

        <Button
          label={t("home.newLensButton")}
          onPress={() => setModalVisible(true)}
          variant="primary"
        />
      </ScrollView>

      <ConfirmReplaceModal
        visible={modalVisible}
        onCancel={() => setModalVisible(false)}
        onConfirm={handleConfirm}
        loading={isProcessing}
      />
    </Screen>
  );
}
