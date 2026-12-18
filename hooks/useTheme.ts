import { useColorScheme } from "react-native";
import { useMemo } from "react";
import { Colors, type ThemePalette } from "@/constants/theme";
import { useSettingsStore } from "@/store/useSettingsStore";

export interface UseThemeResult {
  colors: ThemePalette | typeof Colors.dark;
  isDark: boolean;
}

/**
 * Resolves the active theme palette based on the user's stored preference
 * ("light" | "dark" | "system") and, when set to "system", the device's
 * current color scheme.
 */
export function useTheme(): UseThemeResult {
  const themeMode = useSettingsStore((s) => s.settings.theme);
  const systemScheme = useColorScheme();

  return useMemo(() => {
    const isDark = themeMode === "system" ? systemScheme === "dark" : themeMode === "dark";
    return { colors: isDark ? Colors.dark : Colors.light, isDark };
  }, [themeMode, systemScheme]);
}
