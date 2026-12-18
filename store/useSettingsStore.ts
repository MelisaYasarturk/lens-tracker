import { create } from "zustand";
import type { AppSettings, LensDuration, ThemeMode, AppLanguage } from "@/types";
import { getItem, setItem, StorageKeys } from "@/services/storage";
import { changeLanguage, resolveDeviceLanguage } from "@/services/i18n";
import { DURATION_PRESETS } from "@/constants/theme";

const DEFAULT_SETTINGS: AppSettings = {
  duration: { preset: "30days", days: DURATION_PRESETS["30days"] },
  theme: "system",
  language: "tr",
  notifications: {
    enabled: true,
    notifyOnExpired: true,
  },
  stock: {
    enabled: false,
    pairsRemaining: 0,
    lowStockThreshold: 1,
    autoDecreaseOnReplace: true,
  },
  hasCompletedOnboarding: false,
};

type NotificationSettingsSyncListener = () => Promise<void>;
const notificationSettingsSyncListeners = new Set<NotificationSettingsSyncListener>();

export function registerNotificationSettingsSync(listener: NotificationSettingsSyncListener) {
  notificationSettingsSyncListeners.add(listener);
  return () => notificationSettingsSyncListeners.delete(listener);
}

type LanguageChangeSyncListener = () => Promise<void>;
const languageChangeSyncListeners = new Set<LanguageChangeSyncListener>();

export function registerLanguageChangeSync(listener: LanguageChangeSyncListener) {
  languageChangeSyncListeners.add(listener);
  return () => languageChangeSyncListeners.delete(listener);
}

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

async function runSyncListeners(listeners: Set<() => Promise<void>>, label: string) {
  await Promise.all(
    [...listeners].map(async (listener) => {
      try {
        await listener();
      } catch (error) {
        console.warn(`[settings] ${label} synchronization failed`, error);
      }
    })
  );
}

export const useSettingsStore = create<SettingsState>((set, get) => ({
  settings: DEFAULT_SETTINGS,
  isHydrated: false,

  hydrate: async () => {
    const stored = await getItem<AppSettings>(StorageKeys.SETTINGS);
    const legacyStored = stored as (AppSettings & {
      widgetsEnabled?: boolean;
      notifications?: AppSettings["notifications"] & { hour?: string; remindDaysBefore?: number[] };
    }) | null;
    const { widgetsEnabled: _legacyWidgetsEnabled, ...storedWithoutWidgetSetting } = legacyStored ?? {};
    const legacyNotifications = legacyStored?.notifications ?? ({} as NonNullable<typeof legacyStored>["notifications"]);
    const { hour: _legacyHour, remindDaysBefore: _legacyReminderDays, ...storedNotifications } = legacyNotifications;
    const merged = stored
      ? {
          ...DEFAULT_SETTINGS,
          ...storedWithoutWidgetSetting,
          notifications: { ...DEFAULT_SETTINGS.notifications, ...storedNotifications },
        }
      : { ...DEFAULT_SETTINGS, language: resolveDeviceLanguage() };
    set({ settings: merged, isHydrated: true });
    await changeLanguage(merged.language);
    await persist(merged);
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
    await runSyncListeners(languageChangeSyncListeners, "Language");
  },

  setNotificationSettings: async (partial) => {
    const next = {
      ...get().settings,
      notifications: { ...get().settings.notifications, ...partial },
    };
    set({ settings: next });
    await persist(next);
    await runSyncListeners(notificationSettingsSyncListeners, "Notification");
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
