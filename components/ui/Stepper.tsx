import React from "react";
import { View, Text, Pressable } from "react-native";
import * as Haptics from "expo-haptics";

import { useTheme } from "@/hooks/useTheme";
import { Radius } from "@/constants/theme";

interface StepperProps {
  value: number;
  onChange: (value: number) => void;
  min?: number;
  max?: number;
}

export function Stepper({ value, onChange, min = 0, max = 999 }: StepperProps) {
  const { colors } = useTheme();

  const decrement = () => {
    if (value <= min) return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    onChange(value - 1);
  };

  const increment = () => {
    if (value >= max) return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    onChange(value + 1);
  };

  return (
    <View
      style={{
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        backgroundColor: colors.background,
        borderRadius: Radius.lg,
        padding: 8,
      }}
    >
      <Pressable
        onPress={decrement}
        disabled={value <= min}
        style={{
          width: 44,
          height: 44,
          borderRadius: Radius.md,
          backgroundColor: colors.surface,
          alignItems: "center",
          justifyContent: "center",
          opacity: value <= min ? 0.4 : 1,
        }}
      >
        <Text style={{ fontSize: 22, fontWeight: "600", color: colors.primary }}>−</Text>
      </Pressable>

      <Text style={{ fontSize: 24, fontWeight: "700", color: colors.text, minWidth: 48, textAlign: "center" }}>
        {value}
      </Text>

      <Pressable
        onPress={increment}
        disabled={value >= max}
        style={{
          width: 44,
          height: 44,
          borderRadius: Radius.md,
          backgroundColor: colors.surface,
          alignItems: "center",
          justifyContent: "center",
          opacity: value >= max ? 0.4 : 1,
        }}
      >
        <Text style={{ fontSize: 22, fontWeight: "600", color: colors.primary }}>+</Text>
      </Pressable>
    </View>
  );
}
