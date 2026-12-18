/**
 * Core domain types for Lens Tracker.
 */

export type LensDurationPreset = "daily" | "14days" | "30days" | "90days" | "custom";

export interface LensDuration {
  preset: LensDurationPreset;
  /** Total wearable days for this lens type. */
  days: number;
}

export type CardState = "safe" | "warning" | "expired";

export interface LensRecord {
  /** UUID */
  id: string;
  /** ISO date string (yyyy-MM-dd) the lens was worn/replaced */
  replacedAt: string;
  /** Duration in days that was active at the time of this record */
  durationDays: number;
  /** Free-form note, optional */
  note?: string;
  /** Whether this record was created/edited after the fact */
  isBackdated?: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface CurrentLens {
  /** ISO date string (yyyy-MM-dd) */
  startedAt: string;
  durationDays: number;
  recordId: string;
}

export type ThemeMode = "light" | "dark" | "system";
export type AppLanguage = "tr" | "en" | "de" | "fr" | "es";

export interface NotificationSettings {
  enabled: boolean;
  notifyOnExpired: boolean;
}

export interface StockSettings {
  enabled: boolean;
  pairsRemaining: number;
  lowStockThreshold: number;
  autoDecreaseOnReplace: boolean;
}

export interface AppSettings {
  duration: LensDuration;
  theme: ThemeMode;
  language: AppLanguage;
  notifications: NotificationSettings;
  stock: StockSettings;
  hasCompletedOnboarding: boolean;
}

export interface WidgetPayload {
  remainingDays: number;
  totalDays: number;
  currentDay: number;
  lastReplacementDate: string;
  state: CardState;
  title: string;
  currentDayLabel: string;
  remainingLabel: string;
  progressLabel: string;
  statusLabel: string;
  noActiveLensLabel: string;
  disabled: boolean;
}
