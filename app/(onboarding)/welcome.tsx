import React from "react";
import { View, Text, Image } from "react-native";
import { useRouter } from "expo-router";
import { useTranslation } from "react-i18next";
import Animated, { FadeInDown, FadeIn } from "react-native-reanimated";

import { Screen } from "@/components/ui/Screen";
import { Button } from "@/components/ui/Button";
import { useTheme } from "@/hooks/useTheme";

export default function WelcomeScreen() {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const router = useRouter();

  return (
    <Screen edges={["top", "bottom", "left", "right"]}>
      <View style={{ flex: 1, justifyContent: "space-between", paddingTop: 40, paddingBottom: 24 }}>
        <Animated.View
          entering={FadeIn.duration(500)}
          style={{ flex: 1, alignItems: "center", justifyContent: "center" }}
        >
          <View
            style={{
              width: 160,
              height: 160,
              borderRadius: 80,
              backgroundColor: `${colors.primary}12`,
              alignItems: "center",
              justifyContent: "center",
              marginBottom: 40,
            }}
          >
            <View
              style={{
                width: 96,
                height: 96,
                borderRadius: 48,
                borderWidth: 6,
                borderColor: colors.primary,
              }}
            />
          </View>
        </Animated.View>

        <Animated.View entering={FadeInDown.duration(500).delay(150)}>
          <Text
            style={{
              fontSize: 28,
              fontWeight: "800",
              color: colors.text,
              textAlign: "center",
              lineHeight: 36,
              marginBottom: 12,
            }}
          >
            {t("onboarding.welcomeTitle")}
          </Text>
          <Text
            style={{
              fontSize: 15,
              color: colors.textSecondary,
              textAlign: "center",
              marginBottom: 32,
              lineHeight: 22,
            }}
          >
            {t("onboarding.welcomeSubtitle")}
          </Text>
          <Button label={t("onboarding.getStarted")} onPress={() => router.push("/(onboarding)/duration")} />
        </Animated.View>
      </View>
    </Screen>
  );
}
