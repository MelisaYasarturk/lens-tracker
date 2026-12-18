import React from "react";
import { View, Text } from "react-native";
import { useTranslation } from "react-i18next";
import Animated, { FadeInDown } from "react-native-reanimated";

import { Card } from "@/components/ui/Card";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { useTheme } from "@/hooks/useTheme";
import type { CountdownResult } from "@/hooks/useCountdown";

interface LensCountdownCardProps {
  countdown: CountdownResult;
}

export function LensCountdownCard({ countdown }: LensCountdownCardProps) {
  const { t } = useTranslation();
  const { colors, isDark } = useTheme();
  const { currentDay, remainingDays, totalDays, progress, state } = countdown;

  const stateColor =
    state === "expired" ? colors.danger : state === "warning" ? colors.warning : colors.success;
  const stateTextColor = state === "safe" ? colors.successText : stateColor;

  const stateLabel =
    state === "expired"
      ? t("home.stateExpired")
      : state === "warning"
      ? t("home.stateWarning")
      : t("home.stateSafe");

  const remainingLabel =
    remainingDays < 0
      ? t("home.expiredDaysAgo", { count: Math.abs(remainingDays) })
      : remainingDays === 0
      ? t("home.todayIsLastDay")
      : t("home.daysLeft", { count: remainingDays });

  return (
    <Animated.View entering={FadeInDown.duration(400).springify()}>
      <Card padded animated={false}>
        <View
          style={{
            flexDirection: "row",
            justifyContent: "space-between",
            alignItems: "center",
            marginBottom: 20,
          }}
        >
          <Text style={{ fontSize: 18, fontWeight: "700", color: colors.text }}>
            {t("home.title")}
          </Text>
          <View
            style={{
              backgroundColor: state === "safe" && isDark ? colors.success : `${stateColor}1A`,
              paddingHorizontal: 12,
              paddingVertical: 6,
              borderRadius: 999,
            }}
          >
            <Text style={{ color: state === "safe" && isDark ? "#122C4F" : stateTextColor, fontSize: 12, fontWeight: "700" }}>
              {stateLabel}
            </Text>
          </View>
        </View>

        <View style={{ flexDirection: "row", justifyContent: "space-between", marginBottom: 20 }}>
          <View>
            <Text style={{ fontSize: 13, color: colors.textSecondary, marginBottom: 4 }}>
              {t("home.currentDay")}
            </Text>
            <Text style={{ fontSize: 44, fontWeight: "800", color: colors.text }}>
              {Math.max(1, currentDay)}
              <Text style={{ fontSize: 20, fontWeight: "600", color: colors.textSecondary }}>
                {" "}
                / {totalDays}
              </Text>
            </Text>
          </View>

          <View style={{ alignItems: "flex-end", justifyContent: "flex-end" }}>
            <Text style={{ fontSize: 13, color: colors.textSecondary, marginBottom: 4 }}>
              {t("home.remaining")}
            </Text>
            <Text style={{ fontSize: 18, fontWeight: "700", color: stateTextColor }}>
              {remainingLabel}
            </Text>
          </View>
        </View>

        <View style={{ gap: 8 }}>
          <View style={{ flexDirection: "row", justifyContent: "space-between" }}>
            <Text style={{ fontSize: 12, color: colors.textSecondary }}>{t("home.progress")}</Text>
            <Text style={{ fontSize: 12, color: colors.textSecondary }}>
              {Math.min(currentDay, totalDays)} / {totalDays}
            </Text>
          </View>
          <ProgressBar progress={progress} state={state} />
        </View>
      </Card>
    </Animated.View>
  );
}
