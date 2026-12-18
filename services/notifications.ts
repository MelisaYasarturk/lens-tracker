import * as Notifications from "expo-notifications";
import * as Device from "expo-device";
import { AppState, Platform } from "react-native";
import { addDays } from "date-fns";

import { NOTIFICATION_CHANNEL_ID } from "@/constants/theme";
import { getReplacementDate } from "@/utils/date";
import type { NotificationSettings } from "@/types";
import i18n from "@/services/i18n";
import { useLensStore } from "@/store/useLensStore";
import {
  registerLanguageChangeSync,
  registerNotificationSettingsSync,
  useSettingsStore,
} from "@/store/useSettingsStore";

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

const LENS_NOTIFICATION_TAG = "lens-reminder";
const STOCK_NOTIFICATION_TAG = "lens-stock";
const DEV_TEST_NOTIFICATION_PREFIX = "dev-test-";
const COUNTDOWN_MILESTONES = [14, 7, 5, 3, 2, 1] as const;
const DAILY_REMINDER_HOUR = 21;
const MORNING_REMINDER_HOUR = 9;
// Keep development scheduling quarantined until native pending counts are verified.
const ENABLE_DEVELOPMENT_AUTOMATIC_SCHEDULING = false;

let syncQueue: Promise<void> | null = null;
let syncVersion = 0;
let lastSynchronizedFingerprint: string | null = null;
let syncExecutionCounter = 0;
let developmentQuarantineCompleted = false;
let activeScheduleContext: { executionId: number; reason: string; cycleId: string } | null = null;

type NotificationSyncReason =
  | "startup"
  | "foreground"
  | "language-change"
  | "settings-change"
  | "cycle-change"
  | "manual"
  | "unspecified";

export type LensNotificationPlanItem = {
  type: "daily-removal" | "countdown" | "replacement-day-morning" | "replacement-day-evening" | "overdue";
  notificationKey: string;
  date: Date | null;
  hour: number;
  repeats: boolean;
  daysRemaining?: number;
};

export type DevelopmentProductionPlanIntegrationResult = {
  day31: LensNotificationPlanItem[];
  day32: LensNotificationPlanItem[];
  day31HasReplacementPair: boolean;
  day32HasOnlyOneOverdueReminder: boolean;
  repeatedPlanIdentical: boolean;
  nativeIdentifiers: string[];
  cancelledNativeIdentifiers: string[];
};

export async function ensureNotificationChannel() {
  if (Platform.OS === "android") {
    await Notifications.setNotificationChannelAsync(NOTIFICATION_CHANNEL_ID, {
      name: "Lens Reminders",
      importance: Notifications.AndroidImportance.HIGH,
      vibrationPattern: [0, 250, 250, 250],
      lightColor: "#122C4F",
    });
  }
}

export async function requestNotificationPermissions(): Promise<boolean> {
  if (!Device.isDevice) console.warn("[notifications] Not running on a physical device.");
  const { granted: existingGranted } = await Notifications.getPermissionsAsync();
  let finalGranted = existingGranted;
  if (!existingGranted) {
    const { granted } = await Notifications.requestPermissionsAsync();
    finalGranted = granted;
  }
  if (finalGranted) await ensureNotificationChannel();
  return finalGranted;
}

export async function getNotificationPermissionStatus() {
  const { granted } = await Notifications.getPermissionsAsync();
  return granted;
}

async function cancelTaggedNotifications(tag: string) {
  const scheduled = await Notifications.getAllScheduledNotificationsAsync();
  const matching = scheduled.filter((notification) => {
    const data = notification.content.data as Record<string, unknown> | undefined;
    return data?.tag === tag;
  });
  await Promise.all(matching.map(async (notification) => {
    await Notifications.cancelScheduledNotificationAsync(notification.identifier);
    if (__DEV__) console.log(`[notifications] cancelled ${notification.identifier} tag=${tag}`);
  }));
  const remaining = (await Notifications.getAllScheduledNotificationsAsync()).filter((notification) => {
    const data = notification.content.data as Record<string, unknown> | undefined;
    return data?.tag === tag;
  });
  if (remaining.length > 0) {
    throw new Error(
      `[notifications] cancellation verification failed for ${tag}: ${remaining.map((item) => item.identifier).join(",")}`
    );
  }
  return matching.map((notification) => notification.identifier);
}

async function cancelAllLensReminders() {
  await cancelTaggedNotifications(LENS_NOTIFICATION_TAG);
}

function withTime(date: Date, hour: number): Date {
  const result = new Date(date);
  result.setHours(hour, 0, 0, 0);
  return result;
}

function scheduleAt(
  date: Date,
  content: Notifications.NotificationContentInput,
  notificationKey: string,
  cycleId: string
) {
  const scheduledAt = date.toLocaleString();
  const request = Notifications.scheduleNotificationAsync({
    content: {
      ...content,
      data: { ...(content.data ?? {}), tag: LENS_NOTIFICATION_TAG, notificationKey, cycleId },
    },
    trigger: { date, channelId: NOTIFICATION_CHANNEL_ID },
  });
  return request.then((identifier) => {
    if (__DEV__) console.log(
      `[notifications] scheduled execution=${activeScheduleContext?.executionId ?? "unknown"} reason=${activeScheduleContext?.reason ?? "unknown"} id=${identifier} type=${content.data && "type" in content.data ? String(content.data.type) : "unknown"} cycle=${cycleId} at=${scheduledAt} trigger=date repeats=false`
    );
    return identifier;
  }).catch((error) => {
    if (__DEV__) console.warn(`[notifications] schedule failed execution=${activeScheduleContext?.executionId ?? "unknown"} type=${String(content.data && "type" in content.data ? content.data.type : "unknown")}`, error);
    throw error;
  });
}

function scheduleDailyAt(
  hour: number,
  content: Notifications.NotificationContentInput,
  notificationKey: string,
  cycleId: string
) {
  const request = Notifications.scheduleNotificationAsync({
    content: {
      ...content,
      data: { ...(content.data ?? {}), tag: LENS_NOTIFICATION_TAG, notificationKey, cycleId },
    },
    trigger: { hour, minute: 0, repeats: true, channelId: NOTIFICATION_CHANNEL_ID },
  });
  return request.then((identifier) => {
    if (__DEV__) console.log(
      `[notifications] scheduled execution=${activeScheduleContext?.executionId ?? "unknown"} reason=${activeScheduleContext?.reason ?? "unknown"} id=${identifier} type=${content.data && "type" in content.data ? String(content.data.type) : "unknown"} cycle=${cycleId} at=${hour.toString().padStart(2, "0")}:00 trigger=daily repeats=true`
    );
    return identifier;
  }).catch((error) => {
    if (__DEV__) console.warn(`[notifications] schedule failed execution=${activeScheduleContext?.executionId ?? "unknown"} type=${String(content.data && "type" in content.data ? content.data.type : "unknown")}`, error);
    throw error;
  });
}

function countdownContent(days: number) {
  return {
    title: i18n.t(`notifications.countdown${days}Title`),
    body: i18n.t(`notifications.countdown${days}Body`),
    data: { type: "countdown", daysRemaining: days },
  };
}

function planItemIsFuture(item: LensNotificationPlanItem, now: Date) {
  return item.date === null || item.date > now;
}

/** Builds the production plan without touching native notification storage. */
export function buildLensNotificationPlan(
  startedAtISO: string,
  durationDays: number,
  settings: NotificationSettings,
  cycleId: string,
  now = new Date()
): LensNotificationPlanItem[] {
  if (!settings.enabled) return [];

  const replacementDate = getReplacementDate(startedAtISO, durationDays);
  const plan: LensNotificationPlanItem[] = [];
  const daysUntilReplacement = Math.max(
    0,
    Math.ceil((replacementDate.getTime() - now.getTime()) / 86400000)
  );

  for (let offset = 0; offset <= daysUntilReplacement; offset += 1) {
    const date = addDays(now, offset);
    const triggerDate = withTime(date, DAILY_REMINDER_HOUR);
    if (triggerDate <= now) continue;
    if (triggerDate.toDateString() === replacementDate.toDateString()) continue;
    if (triggerDate > withTime(replacementDate, DAILY_REMINDER_HOUR)) break;
    plan.push({
      type: "daily-removal",
      notificationKey: `daily-removal-${date.toISOString().slice(0, 10)}`,
      date: triggerDate,
      hour: DAILY_REMINDER_HOUR,
      repeats: false,
    });
  }

  for (const days of COUNTDOWN_MILESTONES) {
    const triggerDate = withTime(addDays(replacementDate, -days), MORNING_REMINDER_HOUR);
    if (triggerDate > now) {
      plan.push({
        type: "countdown",
        notificationKey: `countdown-${days}`,
        date: triggerDate,
        hour: MORNING_REMINDER_HOUR,
        repeats: false,
        daysRemaining: days,
      });
    }
  }

  const replacementMorning = withTime(replacementDate, MORNING_REMINDER_HOUR);
  if (replacementMorning > now) {
    plan.push({
      type: "replacement-day-morning",
      notificationKey: "replacement-day-morning",
      date: replacementMorning,
      hour: MORNING_REMINDER_HOUR,
      repeats: false,
    });
  }

  const replacementEvening = withTime(replacementDate, DAILY_REMINDER_HOUR);
  if (replacementEvening > now) {
    plan.push({
      type: "replacement-day-evening",
      notificationKey: "replacement-day-evening",
      date: replacementEvening,
      hour: DAILY_REMINDER_HOUR,
      repeats: false,
    });
  }

  const today = new Date(now);
  today.setHours(0, 0, 0, 0);
  if (settings.notifyOnExpired && replacementDate < today) {
    plan.push({
      type: "overdue",
      notificationKey: "overdue-daily",
      date: null,
      hour: MORNING_REMINDER_HOUR,
      repeats: true,
    });
  }

  return plan.filter((item) => planItemIsFuture(item, now));
}

async function scheduleLensRemindersInternal(
  startedAtISO: string,
  durationDays: number,
  settings: NotificationSettings,
  cycleId: string,
  executionId: number,
  reason: NotificationSyncReason
) {
  activeScheduleContext = { executionId, reason, cycleId };
  const pendingBefore = await getLensNotificationDiagnostics();
  if (__DEV__) console.log(`[notifications] sync execution=${executionId} reason=${reason} pendingBefore=${pendingBefore.length}`);
  await cancelAllLensReminders();
  if (!settings.enabled || !(await getNotificationPermissionStatus())) {
    activeScheduleContext = null;
    return false;
  }

  const now = new Date();
  const jobs: Promise<unknown>[] = [];
  const plan = buildLensNotificationPlan(startedAtISO, durationDays, settings, cycleId, now);
  for (const item of plan) {
    const content = item.type === "daily-removal"
      ? { title: i18n.t("notifications.dailyRemovalTitle"), body: i18n.t("notifications.dailyRemovalBody"), data: { type: item.type } }
      : item.type === "countdown"
      ? countdownContent(item.daysRemaining ?? 0)
      : item.type === "replacement-day-morning"
      ? { title: i18n.t("notifications.replacementDayMorningTitle"), body: i18n.t("notifications.replacementDayMorningBody"), data: { type: item.type } }
      : item.type === "replacement-day-evening"
      ? { title: i18n.t("notifications.replacementDayEveningTitle"), body: i18n.t("notifications.replacementDayEveningBody"), data: { type: item.type } }
      : { title: i18n.t("notifications.overdueTitle"), body: i18n.t("notifications.overdueBody"), data: { type: item.type } };

    jobs.push(item.repeats
      ? scheduleDailyAt(item.hour, content, item.notificationKey, cycleId)
      : scheduleAt(item.date as Date, content, item.notificationKey, cycleId));
  }

  await Promise.all(jobs);
  const pendingAfter = await getLensNotificationDiagnostics();
  if (__DEV__) console.log(
    `[notifications] sync execution=${executionId} reason=${reason} pendingAfter=${pendingAfter.length} ids=${pendingAfter.map((item) => item.identifier).join(",")}`
  );
  activeScheduleContext = null;
  return true;
}

function notificationFingerprint() {
  const { currentLens } = useLensStore.getState();
  const { settings } = useSettingsStore.getState();
  return JSON.stringify({
    cycleId: currentLens?.recordId ?? null,
    startedAt: currentLens?.startedAt ?? null,
    durationDays: currentLens?.durationDays ?? null,
    notifications: settings.notifications,
    language: i18n.language,
  });
}

async function synchronizeCurrentLensNotifications(reason: NotificationSyncReason) {
  if (__DEV__ && !ENABLE_DEVELOPMENT_AUTOMATIC_SCHEDULING) {
    if (!developmentQuarantineCompleted) {
      await cleanupLensNotificationsForDevelopment();
      developmentQuarantineCompleted = true;
      console.warn("[notifications] Automatic scheduling is disabled in development; pending Lens Routine notifications were cleared.");
    }
    return;
  }

  const fingerprint = notificationFingerprint();
  if (fingerprint === lastSynchronizedFingerprint) return;

  const executionId = ++syncExecutionCounter;
  let completed = false;
  {
    const { currentLens } = useLensStore.getState();
    const { settings } = useSettingsStore.getState();
    if (!currentLens) {
      await cancelAllLensReminders();
      completed = true;
    } else {
      completed = await scheduleLensRemindersInternal(
        currentLens.startedAt,
        currentLens.durationDays,
        settings.notifications,
        currentLens.recordId,
        executionId,
        reason
      );
    }
  }
  if (completed) lastSynchronizedFingerprint = fingerprint;
}

export function synchronizeLensNotifications(reason: NotificationSyncReason = "unspecified"): Promise<void> {
  syncVersion += 1;
  if (!syncQueue) {
    syncQueue = (async () => {
      let handledVersion = 0;
      while (handledVersion !== syncVersion) {
        handledVersion = syncVersion;
        await synchronizeCurrentLensNotifications(reason);
      }
    })().finally(() => {
      syncQueue = null;
    });
  }
  return syncQueue;
}

export async function sendLowStockNotification() {
  if (__DEV__ && !ENABLE_DEVELOPMENT_AUTOMATIC_SCHEDULING) {
    console.warn("[notifications] Low-stock scheduling is disabled in development.");
    return;
  }
  if (!(await getNotificationPermissionStatus())) return;
  await cancelTaggedNotifications(STOCK_NOTIFICATION_TAG);
  const identifier = await Notifications.scheduleNotificationAsync({
    content: {
      title: i18n.t("notifications.lowStockTitle"),
      body: i18n.t("notifications.lowStockBody"),
      data: { tag: STOCK_NOTIFICATION_TAG, type: "low-stock" },
    },
    trigger: null,
  });
  if (__DEV__) console.log(`[notifications] scheduled low-stock id=${identifier} trigger=immediate repeats=false`);
}

export async function cancelLowStockNotifications() {
  await cancelTaggedNotifications(STOCK_NOTIFICATION_TAG);
}

export async function cancelDevelopmentTestNotifications(): Promise<string[]> {
  if (!__DEV__) return [];
  const scheduled = await Notifications.getAllScheduledNotificationsAsync();
  const matching = scheduled.filter((notification) => notification.identifier.startsWith(DEV_TEST_NOTIFICATION_PREFIX));
  await Promise.all(matching.map((notification) => Notifications.cancelScheduledNotificationAsync(notification.identifier)));
  if (__DEV__) console.log(`[notifications] cancelled development tests ids=${matching.map((item) => item.identifier).join(",")}`);
  return matching.map((notification) => notification.identifier);
}

export async function sendDevelopmentTestNotification(): Promise<string | null> {
  if (!__DEV__) return null;
  if (!(await getNotificationPermissionStatus())) return null;
  await cancelDevelopmentTestNotifications();
  const identifier = `${DEV_TEST_NOTIFICATION_PREFIX}${Date.now()}`;
  const nativeIdentifier = await Notifications.scheduleNotificationAsync({
    identifier,
    content: {
      title: "Lens Routine test notification",
      body: "This is the one-time development notification test.",
      data: { tag: DEV_TEST_NOTIFICATION_PREFIX, type: "development-test" },
    },
    trigger: { type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL, seconds: 10, repeats: false },
  });
  console.log(`[notifications] scheduled development test id=${nativeIdentifier} trigger=10s repeats=false`);
  return nativeIdentifier;
}

function integrationPlanSnapshot(plan: LensNotificationPlanItem[]) {
  return plan.map((item) => ({
    type: item.type,
    notificationKey: item.notificationKey,
    localDate: item.date?.toLocaleString() ?? "09:00 local time",
    repeats: item.repeats,
    daysRemaining: item.daysRemaining,
  }));
}

/**
 * Development-only integration test. It uses the actual production plan
 * builder, but native scheduling is restricted to two dev-test identifiers.
 */
export async function runDevelopmentProductionPlanIntegrationTest(): Promise<DevelopmentProductionPlanIntegrationResult | null> {
  if (!__DEV__) return null;
  const { currentLens } = useLensStore.getState();
  const { settings } = useSettingsStore.getState();
  if (!currentLens) throw new Error("An active lens cycle is required for the integration test.");

  const replacementDate = getReplacementDate(currentLens.startedAt, currentLens.durationDays);
  const day31 = withTime(replacementDate, 0);
  const day32 = withTime(addDays(replacementDate, 1), 0);
  const integrationSettings = { ...settings.notifications, enabled: true };
  const day31Plan = buildLensNotificationPlan(currentLens.startedAt, currentLens.durationDays, integrationSettings, currentLens.recordId, day31);
  const day32Plan = buildLensNotificationPlan(currentLens.startedAt, currentLens.durationDays, integrationSettings, currentLens.recordId, day32);
  const repeatedPlan = buildLensNotificationPlan(currentLens.startedAt, currentLens.durationDays, integrationSettings, currentLens.recordId, day32);

  const day31Replacement = day31Plan.filter((item) => item.type.startsWith("replacement-day-"));
  const day32Overdue = day32Plan.filter((item) => item.type === "overdue");
  if (day31Replacement.length !== 2 || day32Overdue.length !== 1 || day32Plan.length !== 1) {
    throw new Error("Production plan boundary assertion failed for simulated Day 31/Day 32.");
  }

  await cancelDevelopmentTestNotifications();
  const runId = Date.now();
  const testSpecs = [
    { identifier: `${DEV_TEST_NOTIFICATION_PREFIX}plan-day31-${runId}`, seconds: 10 },
    { identifier: `${DEV_TEST_NOTIFICATION_PREFIX}plan-day32-${runId}`, seconds: 20 },
  ] as const;
  const nativeIdentifiers = await Promise.all(testSpecs.map(async ({ identifier, seconds }) => {
    return Notifications.scheduleNotificationAsync({
      identifier,
      content: {
        title: "Lens Routine scheduler integration test",
        body: `Development-only ${identifier.includes("day31") ? "Day 31" : "Day 32"} test notification.`,
        data: { tag: DEV_TEST_NOTIFICATION_PREFIX, type: "development-plan-test" },
      },
      trigger: { type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL, seconds, repeats: false },
    });
  }));
  const cancelledNativeIdentifiers = await cancelDevelopmentTestNotifications();

  return {
    day31: day31Plan,
    day32: day32Plan,
    day31HasReplacementPair: day31Replacement.length === 2 && day31Replacement.every((item) => [9, 21].includes(item.hour)),
    day32HasOnlyOneOverdueReminder: day32Overdue.length === 1 && day32Overdue[0]?.hour === MORNING_REMINDER_HOUR && day32Overdue[0].repeats,
    repeatedPlanIdentical: JSON.stringify(integrationPlanSnapshot(day32Plan)) === JSON.stringify(integrationPlanSnapshot(repeatedPlan)),
    nativeIdentifiers,
    cancelledNativeIdentifiers,
  };
}

export async function synchronizeNotificationSettings(reason: NotificationSyncReason = "settings-change") {
  await synchronizeLensNotifications(reason);
  if (!useSettingsStore.getState().settings.notifications.enabled) await cancelLowStockNotifications();
}

export async function cancelAllReminders() {
  lastSynchronizedFingerprint = null;
  await Promise.all([cancelAllLensReminders(), cancelLowStockNotifications()]);
}

export type LensNotificationDiagnostic = {
  identifier: string;
  title: string;
  body: string;
  trigger: unknown;
  cycleId?: string;
  type?: string;
  language?: string;
  repeats: boolean;
};

/** Development-only inspection of Lens Routine's pending notifications. */
export async function getLensNotificationDiagnostics(): Promise<LensNotificationDiagnostic[]> {
  if (!__DEV__) return [];
  const scheduled = await Notifications.getAllScheduledNotificationsAsync();
  const diagnostics = scheduled.flatMap((notification) => {
    const data = notification.content.data as Record<string, unknown> | undefined;
    if (data?.tag !== LENS_NOTIFICATION_TAG && data?.tag !== STOCK_NOTIFICATION_TAG) return [];
    const trigger = notification.trigger as { repeats?: boolean } | null;
    return [{
      identifier: notification.identifier,
      title: notification.content.title ?? "",
      body: notification.content.body ?? "",
      trigger: notification.trigger,
      cycleId: typeof data.cycleId === "string" ? data.cycleId : undefined,
      type: typeof data.type === "string" ? data.type : undefined,
      language: i18n.language,
      repeats: trigger?.repeats === true,
    }];
  });
  console.log(`[notifications] diagnostic pendingTotal=${scheduled.length} pendingLensRoutine=${diagnostics.length}`, diagnostics);
  return diagnostics;
}

/** Development-only cleanup for recovering from a notification flood. */
export async function cleanupLensNotificationsForDevelopment(): Promise<void> {
  if (!__DEV__) return;
  await Promise.all([cancelAllLensReminders(), cancelLowStockNotifications()]);
  await Notifications.dismissAllNotificationsAsync();
  lastSynchronizedFingerprint = null;
}

export type NotificationSchedulePreview = {
  type: string;
  cycleId: string;
  localDate: string;
  repeats: boolean;
};

/** Returns the production schedule without touching native notification storage. */
export function getNotificationSchedulePreview(now = new Date()): NotificationSchedulePreview[] {
  const { currentLens } = useLensStore.getState();
  const { settings } = useSettingsStore.getState();
  if (!currentLens || !settings.notifications.enabled) return [];

  return buildLensNotificationPlan(
    currentLens.startedAt,
    currentLens.durationDays,
    settings.notifications,
    currentLens.recordId,
    now
  ).map((item) => ({
    type: item.type,
    cycleId: currentLens.recordId,
    localDate: item.date?.toLocaleString() ?? "09:00 local time",
    repeats: item.repeats,
  }));
}

export function subscribeToNotificationResponses(onResponse: (response: Notifications.NotificationResponse) => void) {
  return Notifications.addNotificationResponseReceivedListener(onResponse);
}

export function subscribeToNotificationForeground(onActive: () => void) {
  return AppState.addEventListener("change", (state) => {
    if (state === "active") onActive();
  });
}

registerNotificationSettingsSync(() => synchronizeNotificationSettings("settings-change"));
registerLanguageChangeSync(() => synchronizeNotificationSettings("language-change"));
