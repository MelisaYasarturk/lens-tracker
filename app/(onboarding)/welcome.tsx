import React from "react";
import { View, Text } from "react-native";
import { useRouter } from "expo-router";
import { useTranslation } from "react-i18next";
import Animated, { FadeInDown, FadeIn } from "react-native-reanimated";

import { Screen } from "@/components/ui/Screen";
import { Button } from "@/components/ui/Button";
import { useTheme } from "@/hooks/useTheme";
import { LensIllustration } from "@/components/brand/LensIllustration";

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
          <View style={{ width: 160, height: 160, marginBottom: 40 }}>
            <LensIllustration colors={colors} />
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
