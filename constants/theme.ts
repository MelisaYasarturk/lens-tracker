import type { LensDurationPreset } from "@/types";

export const Colors = {
  light: {
    primary: "#122C4F",
    accent: "#5B88B2",
    background: "#FBF9E4",
    surface: "#FFFFFF",
    surfaceSecondary: "#FFFFFF",
    success: "#DCF4A2",
    successText: "#4D681F",
    warning: "#9A6700",
    danger: "#B42318",
    text: "#122C4F",
    textSecondary: "#536B84",
    border: "#D9D7C5",
    tabInactive: "#7A8FA5",
  },
  dark: {
    primary: "#FBF9E4",
    accent: "#5B88B2",
    background: "#122C4F",
    surface: "#1B3A63",
    surfaceSecondary: "#24466F",
    success: "#DCF4A2",
    successText: "#DCF4A2",
    warning: "#F5B84A",
    danger: "#FF8A80",
    text: "#FBF9E4",
    textSecondary: "#B9C9D8",
    border: "#31557C",
    tabInactive: "#91A8BD",
  },
} as const;

export type ThemePalette = (typeof Colors)[keyof typeof Colors];

export const Spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 48,
};

export const Radius = {
  sm: 12,
  md: 16,
  lg: 24,
  xl: 28,
  pill: 999,
};

export const Shadow = {
  card: {
    shadowColor: "#122C4F",
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.08,
    shadowRadius: 24,
    elevation: 4,
  },
  button: {
    shadowColor: "#122C4F",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 12,
    elevation: 3,
  },
};

export const DURATION_PRESETS: Record<LensDurationPreset, number> = {
  daily: 1,
  "14days": 14,
  "30days": 30,
  "90days": 90,
  custom: 0, // resolved dynamically from user input
};

export const NOTIFICATION_CHANNEL_ID = "lens-reminders";
