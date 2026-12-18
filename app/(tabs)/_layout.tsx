import React from "react";
import { Tabs } from "expo-router";
import { View } from "react-native";
import { useTranslation } from "react-i18next";

import { useTheme } from "@/hooks/useTheme";

function TabIcon({ focused, shape }: { focused: boolean; shape: "circle" | "square" | "hexagon" | "gear" }) {
  const { colors, isDark } = useTheme();
  const color = focused ? (isDark ? colors.accent : colors.primary) : colors.tabInactive;

  // Simple geometric glyphs keep the tab bar dependency-free while still
  // reading clearly at small sizes; swap for an icon set (e.g. lucide) if desired.
  const commonStyle = { width: 22, height: 22, borderWidth: 2.2, borderColor: color };

  if (shape === "circle") {
    return <View style={[commonStyle, { borderRadius: 11 }]} />;
  }
  if (shape === "square") {
    return <View style={[commonStyle, { borderRadius: 5 }]} />;
  }
  if (shape === "gear") {
    return <View style={[commonStyle, { borderRadius: 11, borderStyle: "dashed" }]} />;
  }
  return <View style={[commonStyle, { borderRadius: 6, transform: [{ rotate: "45deg" }] }]} />;
}

export default function TabsLayout() {
  const { t } = useTranslation();
  const { colors, isDark } = useTheme();

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: isDark ? colors.accent : colors.primary,
        tabBarInactiveTintColor: colors.tabInactive,
        tabBarStyle: {
          backgroundColor: colors.surface,
          borderTopColor: colors.border,
          borderTopWidth: 0.5,
          height: 84,
          paddingTop: 8,
          paddingBottom: 24,
        },
        tabBarLabelStyle: { fontSize: 11, fontWeight: "600" },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: t("tabs.home") ?? "",
          tabBarIcon: ({ focused }) => <TabIcon focused={focused} shape="circle" />,
        }}
      />
      <Tabs.Screen
        name="history"
        options={{
          title: t("tabs.history") ?? "",
          tabBarIcon: ({ focused }) => <TabIcon focused={focused} shape="square" />,
        }}
      />
      <Tabs.Screen
        name="stock"
        options={{
          title: t("tabs.stock") ?? "",
          tabBarIcon: ({ focused }) => <TabIcon focused={focused} shape="hexagon" />,
        }}
      />
      <Tabs.Screen
        name="settings"
        options={{
          title: t("tabs.settings") ?? "",
          tabBarIcon: ({ focused }) => <TabIcon focused={focused} shape="gear" />,
        }}
      />
    </Tabs>
  );
}
