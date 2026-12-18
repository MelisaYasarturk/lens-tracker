import AsyncStorage from "@react-native-async-storage/async-storage";
import { addDays, differenceInCalendarDays, startOfDay } from "date-fns";
import i18n from "@/services/i18n";
import { useLensStore } from "@/store/useLensStore";
import { registerLanguageChangeSync } from "@/store/useSettingsStore";
import {
  getCardState,
  getCurrentDayOnDate,
  getRemainingDaysOnDate,
  getReplacementDate,
  todayISO,
} from "@/utils/date";
import type { CardState, CurrentLens, WidgetPayload } from "@/types";
import { LensRoutineHorizontal, LensRoutineSmall } from "@/widgets/LensRoutineWidgets";

const WIDGET_DATA_KEY = "@lens_tracker/widget_snapshot";

function labels(state: CardState = "safe") {
  const statusKey = state === "safe" ? "home.stateSafe" : state === "warning" ? "home.stateWarning" : "home.stateExpired";
  return {
    title: i18n.t("home.title"),
    currentDayLabel: i18n.t("home.currentDay"),
    remainingLabel: i18n.t("common.days").toLowerCase(),
    progressLabel: i18n.t("home.progress"),
    statusLabel: i18n.t(statusKey),
    noActiveLensLabel: i18n.t("home.noActiveLens"),
  };
}

function emptyPayload(disabled: boolean): WidgetPayload {
  return {
    remainingDays: 0,
    totalDays: 0,
    currentDay: 0,
    lastReplacementDate: "",
    state: "safe",
    ...labels(),
    disabled,
  };
}

function payloadForDate(currentLens: CurrentLens, date: Date): WidgetPayload {
  const currentDay = getCurrentDayOnDate(currentLens.startedAt, date);
  const remainingDays = getRemainingDaysOnDate(currentLens.startedAt, currentLens.durationDays, date);
  const state: CardState = getCardState(remainingDays, currentLens.durationDays);
  return {
    currentDay,
    remainingDays,
    totalDays: currentLens.durationDays,
    lastReplacementDate: currentLens.startedAt,
    state,
    ...labels(state),
    disabled: false,
  };
}

function refreshNativeWidgets(payload: WidgetPayload, currentLens: CurrentLens | null) {
  LensRoutineSmall.updateSnapshot(payload);
  LensRoutineHorizontal.updateSnapshot(payload);

  if (currentLens && !payload.disabled) {
    const today = startOfDay(new Date());
    const replacementDate = getReplacementDate(currentLens.startedAt, currentLens.durationDays);
    const timeline = Array.from(
      { length: Math.max(1, differenceInCalendarDays(replacementDate, today) + 2) },
      (_, index) => {
        const date = addDays(today, index);
        return { date, props: payloadForDate(currentLens, date) };
      }
    );
    LensRoutineSmall.updateTimeline(timeline);
    LensRoutineHorizontal.updateTimeline(timeline);
  } else {
    LensRoutineSmall.reload();
    LensRoutineHorizontal.reload();
  }
}

export async function updateWidgetData(payload: WidgetPayload): Promise<void> {
  try {
    await AsyncStorage.setItem(WIDGET_DATA_KEY, JSON.stringify(payload));
    refreshNativeWidgets(payload, null);
  } catch (error) {
    console.error("[widget] Failed to persist widget snapshot", error);
  }
}

export async function refreshWidgetData(): Promise<void> {
  const { currentLens } = useLensStore.getState();
  const payload = currentLens
    ? payloadForDate(currentLens, new Date())
    : emptyPayload(false);

  try {
    await AsyncStorage.setItem(WIDGET_DATA_KEY, JSON.stringify(payload));
    refreshNativeWidgets(payload, currentLens);
  } catch (error) {
    console.error("[widget] Failed to synchronize widget data", error);
  }
}

export async function readWidgetData(): Promise<WidgetPayload | null> {
  try {
    const raw = await AsyncStorage.getItem(WIDGET_DATA_KEY);
    return raw ? (JSON.parse(raw) as WidgetPayload) : null;
  } catch {
    return null;
  }
}

export function emptyWidgetPayload() {
  return emptyPayload(false);
}

export function isWidgetDateCurrent(payload: WidgetPayload) {
  return !payload.disabled && payload.lastReplacementDate !== "" && payload.lastReplacementDate <= todayISO();
}

registerLanguageChangeSync(refreshWidgetData);
