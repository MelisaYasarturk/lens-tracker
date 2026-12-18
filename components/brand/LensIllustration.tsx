import React, { useEffect } from "react";
import { StyleSheet, Text } from "react-native";
import Svg, { Ellipse } from "react-native-svg";
import Animated, {
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withTiming,
} from "react-native-reanimated";

import type { ThemePalette } from "@/constants/theme";

const AnimatedText = Animated.createAnimatedComponent(Text);

interface LensIllustrationProps {
  colors: ThemePalette;
}

export function LensIllustration({ colors }: LensIllustrationProps) {
  const reduceMotion = useReducedMotion();
  const outlineOpacity = useSharedValue(0);
  const outlineScale = useSharedValue(0.9);
  const fillOpacity = useSharedValue(0);
  const fillOffset = useSharedValue(14);
  const wordmarkOpacity = useSharedValue(0);

  useEffect(() => {
    const duration = reduceMotion ? 0 : 650;
    outlineOpacity.value = withTiming(1, { duration });
    outlineScale.value = withTiming(1, { duration });
    fillOpacity.value = withDelay(reduceMotion ? 0 : 180, withTiming(1, { duration }));
    fillOffset.value = withDelay(reduceMotion ? 0 : 180, withTiming(0, { duration }));
    wordmarkOpacity.value = withDelay(
      reduceMotion ? 0 : 420,
      withTiming(1, { duration: reduceMotion ? 0 : 450 })
    );
  }, [fillOffset, fillOpacity, outlineOpacity, outlineScale, reduceMotion, wordmarkOpacity]);

  const outlineStyle = useAnimatedStyle(() => ({
    opacity: outlineOpacity.value,
    transform: [{ scale: outlineScale.value }],
  }));
  const fillStyle = useAnimatedStyle(() => ({
    opacity: fillOpacity.value,
    transform: [{ translateX: fillOffset.value }, { translateY: fillOffset.value * 0.35 }],
  }));
  const wordmarkStyle = useAnimatedStyle(() => ({ opacity: wordmarkOpacity.value }));

  return (
    <Animated.View style={styles.container} accessible accessibilityLabel="Lens Routine">
      <Animated.View style={[styles.symbol, styles.fillSymbol, fillStyle]}>
        <Svg width={142} height={112} viewBox="0 0 142 112">
          <Ellipse
            cx="83"
            cy="65"
            rx="50"
            ry="23"
            fill={colors.accent}
            opacity={0.9}
            transform="rotate(-25 83 65)"
          />
        </Svg>
      </Animated.View>
      <Animated.View style={[styles.symbol, outlineStyle]}>
        <Svg width={142} height={112} viewBox="0 0 142 112">
          <Ellipse
            cx="71"
            cy="56"
            rx="61"
            ry="29"
            fill="none"
            stroke={colors.text}
            strokeWidth="2.5"
            transform="rotate(-25 71 56)"
          />
        </Svg>
      </Animated.View>
      <AnimatedText style={[styles.wordmark, { color: colors.text }, wordmarkStyle]}>LENS ROUTINE</AnimatedText>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: 160,
    height: 160,
    alignItems: "center",
    justifyContent: "center",
  },
  symbol: {
    position: "absolute",
    top: 10,
    left: 9,
    width: 142,
    height: 112,
    alignItems: "center",
    justifyContent: "center",
  },
  fillSymbol: {},
  wordmark: {
    position: "absolute",
    bottom: 8,
    fontSize: 9,
    fontWeight: "600",
    letterSpacing: 2.2,
  },
});
