import { create } from "zustand";
import type { AppSettings, LensDuration, ThemeMode, AppLanguage } from "@/types";
import { getItem, setItem, StorageKeys } from "@/services/storage";
import { changeLanguage } from "@/services/i18n";
import { DURATION_PRESETS } from "@/constants/theme";

const DEFAULT_SETTINGS: AppSettings = {
  duration: { preset: "30days", days: DURATION_PRESETS["30days"] },
  theme: "system",
  language: "tr",
  notifications: {
    enabled: true,
    hour: "09:00",
    remindDaysBefore: [5, 1, 0],
    notifyOnExpired: true,
  },
  stock: {
    enabled: false,
    pairsRemaining: 0,
    lowStockThreshold: 1,
    autoDecreaseOnReplace: true,
  },
  hasCompletedOnboarding: false,
  widgetsEnabled: true,
};

interface SettingsState {
  settings: AppSettings;
  isHydrated: boolean;
  hydrate: () => Promise<void>;
  setDuration: (duration: LensDuration) => Promise<void>;
  setTheme: (theme: ThemeMode) => Promise<void>;
  setLanguage: (language: AppLanguage) => Promise<void>;
  setNotificationSettings: (partial: Partial<AppSettings["notifications"]>) => Promise<void>;
  setStockSettings: (partial: Partial<AppSettings["stock"]>) => Promise<void>;
  completeOnboarding: () => Promise<void>;
  resetSettings: () => Promise<void>;
}

async function persist(settings: AppSettings) {
  await setItem(StorageKeys.SETTINGS, settings);
}

export const useSettingsStore = create<SettingsState>((set, get) => ({
  settings: DEFAULT_SETTINGS,
  isHydrated: false,

  hydrate: async () => {
    const stored = await getItem<AppSettings>(StorageKeys.SETTINGS);
    const merged = stored ? { ...DEFAULT_SETTINGS, ...stored } : DEFAULT_SETTINGS;
    set({ settings: merged, isHydrated: true });
    await changeLanguage(merged.language);
  },

  setDuration: async (duration) => {
    const next = { ...get().settings, duration };
    set({ settings: next });
    await persist(next);
  },

  setTheme: async (theme) => {
    const next = { ...get().settings, theme };
    set({ settings: next });
    await persist(next);
  },

  setLanguage: async (language) => {
    const next = { ...get().settings, language };
    set({ settings: next });
    await persist(next);
    await changeLanguage(language);
  },

  setNotificationSettings: async (partial) => {
    const next = {
      ...get().settings,
      notifications: { ...get().settings.notifications, ...partial },
    };
    set({ settings: next });
    await persist(next);
  },

  setStockSettings: async (partial) => {
    const next = {
      ...get().settings,
      stock: { ...get().settings.stock, ...partial },
    };
    set({ settings: next });
    await persist(next);
  },

  completeOnboarding: async () => {
    const next = { ...get().settings, hasCompletedOnboarding: true };
    set({ settings: next });
    await persist(next);
  },

  resetSettings: async () => {
    set({ settings: DEFAULT_SETTINGS });
    await persist(DEFAULT_SETTINGS);
    await changeLanguage(DEFAULT_SETTINGS.language);
  },
}));
