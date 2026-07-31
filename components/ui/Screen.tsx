import React from "react";
import { View, ViewProps, StatusBar } from "react-native";
import { SafeAreaView, Edge } from "react-native-safe-area-context";

import { useTheme } from "@/hooks/useTheme";

interface ScreenProps extends ViewProps {
  edges?: Edge[];
  padded?: boolean;
}

export function Screen({ children, style, edges = ["top", "left", "right"], padded = true, ...rest }: ScreenProps) {
  const { colors, isDark } = useTheme();

  return (
    <SafeAreaView
      edges={edges}
      style={[{ flex: 1, backgroundColor: colors.background }, style]}
      {...rest}
    >
      <StatusBar barStyle={isDark ? "light-content" : "dark-content"} />
      <View style={{ flex: 1, paddingHorizontal: padded ? 20 : 0 }}>{children}</View>
    </SafeAreaView>
  );
}
