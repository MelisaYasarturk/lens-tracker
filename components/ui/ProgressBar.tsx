import React, { useEffect } from "react";
import { View, LayoutChangeEvent } from "react-native";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withTiming,
  Easing,
} from "react-native-reanimated";

import type { CardState } from "@/types";
import { useTheme } from "@/hooks/useTheme";
import { Radius } from "@/constants/theme";

interface ProgressBarProps {
  progress: number; // 0..1
  state: CardState;
  height?: number;
}

export function ProgressBar({ progress, state, height = 10 }: ProgressBarProps) {
  const { colors, isDark } = useTheme();
  const widthPercent = useSharedValue(0);

  useEffect(() => {
    widthPercent.value = withTiming(Math.min(1, Math.max(0, progress)) * 100, {
      duration: 600,
      easing: Easing.out(Easing.cubic),
    });
  }, [progress, widthPercent]);

  const animatedStyle = useAnimatedStyle(() => ({
    width: `${widthPercent.value}%`,
  }));

  const fillColor =
    state === "expired" ? colors.danger : state === "warning" ? colors.warning : colors.success;

  const handleLayout = (_event: LayoutChangeEvent) => {
    // Reserved for future responsive width calculations if needed.
  };

  return (
    <View
      onLayout={handleLayout}
      style={{
        height,
        borderRadius: Radius.pill,
        backgroundColor: isDark ? colors.surfaceSecondary : colors.border,
        overflow: "hidden",
        width: "100%",
      }}
    >
      <Animated.View
        style={[
          animatedStyle,
          {
            height: "100%",
            borderRadius: Radius.pill,
            backgroundColor: fillColor,
          },
        ]}
      />
    </View>
  );
}
