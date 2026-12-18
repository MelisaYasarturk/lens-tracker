import React, { useState } from "react";
import { View, Text, Pressable, TextInput } from "react-native";
import { useTranslation } from "react-i18next";
import Animated, { FadeIn } from "react-native-reanimated";

import type { LensDurationPreset } from "@/types";
import { useTheme } from "@/hooks/useTheme";
import { Radius } from "@/constants/theme";
import { DURATION_PRESETS } from "@/constants/theme";

interface DurationSelectorProps {
  selectedPreset: LensDurationPreset;
  customDays?: number;
  onSelect: (preset: LensDurationPreset, days: number) => void;
}

const PRESETS: LensDurationPreset[] = ["daily", "14days", "30days", "90days", "custom"];

export function DurationSelector({ selectedPreset, customDays, onSelect }: DurationSelectorProps) {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const [customValue, setCustomValue] = useState(customDays ? String(customDays) : "");

  return (
    <View style={{ gap: 12 }}>
      {PRESETS.map((preset) => {
        const isSelected = preset === selectedPreset;
        return (
          <Pressable
            key={preset}
            onPress={() => {
              if (preset === "custom") {
                const parsed = parseInt(customValue, 10);
                onSelect(preset, Number.isFinite(parsed) && parsed > 0 ? parsed : 0);
              } else {
                onSelect(preset, DURATION_PRESETS[preset]);
              }
            }}
            style={{
              flexDirection: "row",
              alignItems: "center",
              justifyContent: "space-between",
              backgroundColor: isSelected ? colors.primary : colors.surface,
              borderRadius: Radius.lg,
              paddingVertical: 16,
              paddingHorizontal: 20,
              borderWidth: isSelected ? 0 : 1,
              borderColor: colors.border,
            }}
          >
            <Text
              style={{
                fontSize: 16,
                fontWeight: "600",
                color: isSelected ? colors.background : colors.text,
              }}
            >
              {t(`duration.${preset}`)}
            </Text>
            {preset !== "custom" && (
              <Text
                style={{
                  fontSize: 14,
                  color: isSelected ? "rgba(255,255,255,0.8)" : colors.textSecondary,
                }}
              >
                {DURATION_PRESETS[preset]} {t("common.days")}
              </Text>
            )}
          </Pressable>
        );
      })}

      {selectedPreset === "custom" && (
        <Animated.View entering={FadeIn.duration(200)} style={{ marginTop: 4 }}>
          <TextInput
            value={customValue}
            onChangeText={(text) => {
              const digitsOnly = text.replace(/[^0-9]/g, "");
              setCustomValue(digitsOnly);
              const parsed = parseInt(digitsOnly, 10);
              onSelect("custom", Number.isFinite(parsed) && parsed > 0 ? parsed : 0);
            }}
            keyboardType="number-pad"
            placeholder={t("settings.customDurationLabel") ?? ""}
            placeholderTextColor={colors.textSecondary}
            style={{
              backgroundColor: colors.surface,
              borderRadius: Radius.lg,
              paddingVertical: 16,
              paddingHorizontal: 20,
              fontSize: 16,
              color: colors.text,
              borderWidth: 1,
              borderColor: colors.border,
            }}
          />
        </Animated.View>
      )}
    </View>
  );
}
