import React from "react";
import { View, ViewProps } from "react-native";
import Animated, { FadeIn } from "react-native-reanimated";

import { useTheme } from "@/hooks/useTheme";
import { Radius, Shadow } from "@/constants/theme";

interface CardProps extends ViewProps {
  padded?: boolean;
  animated?: boolean;
}

export function Card({ style, padded = true, animated = true, children, ...rest }: CardProps) {
  const { colors } = useTheme();

  const content = (
    <View
      style={[
        {
          backgroundColor: colors.surface,
          borderRadius: Radius.xl,
          padding: padded ? 20 : 0,
          ...Shadow.card,
        },
        style,
      ]}
      {...rest}
    >
      {children}
    </View>
  );

  if (!animated) return content;

  return (
    <Animated.View entering={FadeIn.duration(350)}>
      {content}
    </Animated.View>
  );
}
