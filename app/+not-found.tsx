import React from "react";
import { View, Text } from "react-native";
import { Link, Stack } from "expo-router";

import { useTheme } from "@/hooks/useTheme";

export default function NotFoundScreen() {
  const { colors } = useTheme();
  return (
    <>
      <Stack.Screen options={{ title: "Oops!" }} />
      <View
        style={{
          flex: 1,
          alignItems: "center",
          justifyContent: "center",
          backgroundColor: colors.background,
          padding: 24,
        }}
      >
        <Text style={{ fontSize: 18, fontWeight: "700", color: colors.text, marginBottom: 12 }}>
          This screen doesn't exist.
        </Text>
        <Link href="/(tabs)" style={{ color: colors.primary, fontWeight: "600" }}>
          Go back home
        </Link>
      </View>
    </>
  );
}
