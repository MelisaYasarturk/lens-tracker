import type { LensDurationPreset } from "@/types";

export const Colors = {
  light: {
    primary: "#0F2244",
    accent: "#334C7D",
    background: "#F6F7FB",
    surface: "#FFFFFF",
    success: "#22C55E",
    warning: "#F59E0B",
    danger: "#EF4444",
    text: "#111827",
    textSecondary: "#6B7280",
    border: "#E5E7EB",
    tabInactive: "#9CA3AF",
  },
  dark: {
    primary: "#3B5A94",
    accent: "#5A78B0",
    background: "#111827",
    surface: "#1F2937",
    success: "#22C55E",
    warning: "#F59E0B",
    danger: "#EF4444",
    text: "#F9FAFB",
    textSecondary: "#9CA3AF",
    border: "#374151",
    tabInactive: "#6B7280",
  },
} as const;

export type ThemePalette = typeof Colors.light;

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
    shadowColor: "#0F2244",
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.08,
    shadowRadius: 24,
    elevation: 4,
  },
  button: {
    shadowColor: "#0F2244",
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
