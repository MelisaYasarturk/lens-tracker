import * as Notifications from "expo-notifications";
import * as Device from "expo-device";
import { Platform } from "react-native";

import { NOTIFICATION_CHANNEL_ID } from "@/constants/theme";
import { addDays, parseISODate } from "@/utils/date";
import type { NotificationSettings } from "@/types";
import i18n from "@/services/i18n";

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

/** Prefix used to identify and later cancel this app's scheduled reminders. */
const NOTIFICATION_TAG = "lens-reminder";

export async function ensureNotificationChannel() {
  if (Platform.OS === "android") {
    await Notifications.setNotificationChannelAsync(NOTIFICATION_CHANNEL_ID, {
      name: "Lens Reminders",
      importance: Notifications.AndroidImportance.HIGH,
      vibrationPattern: [0, 250, 250, 250],
      lightColor: "#0F2244",
    });
  }
}

export async function requestNotificationPermissions(): Promise<boolean> {
  if (!Device.isDevice) {
    // Simulators/emulators may not support push, but local notifications
    // generally still work; we don't hard-fail here.
    console.warn("[notifications] Not running on a physical device.");
  }

  const { status: existingStatus } = await Notifications.getPermissionsAsync();
  let finalStatus = existingStatus;

  if (existingStatus !== "granted") {
    const { status } = await Notifications.requestPermissionsAsync();
    finalStatus = status;
  }

  await ensureNotificationChannel();
  return finalStatus === "granted";
}

export async function getNotificationPermissionStatus() {
  const { status } = await Notifications.getPermissionsAsync();
  return status;
}

async function cancelAllLensReminders() {
  const scheduled = await Notifications.getAllScheduledNotificationsAsync();
  const toCancel = scheduled.filter(
    (n) => (n.content.data as any)?.tag === NOTIFICATION_TAG
  );
  await Promise.all(
    toCancel.map((n) => Notifications.cancelScheduledNotificationAsync(n.identifier))
  );
}

function withTime(date: Date, hour: string): Date {
  const [h, m] = hour.split(":").map(Number);
  const result = new Date(date);
  result.setHours(h ?? 9, m ?? 0, 0, 0);
  return result;
}

/**
 * Reschedules all lens-related reminders based on the current lens cycle
 * and the user's notification preferences. Should be called any time the
 * current lens, duration, or notification settings change.
 */
export async function scheduleLensReminders(
  startedAtISO: string,
  durationDays: number,
  settings: NotificationSettings
) {
  await cancelAllLensReminders();

  if (!settings.enabled) return;

  const started = parseISODate(startedAtISO);
  const expiryDate = addDays(started, durationDays - 1);
  const now = new Date();

  const jobs: Promise<unknown>[] = [];

  for (const daysBefore of settings.remindDaysBefore) {
    const triggerDate = withTime(addDays(expiryDate, -daysBefore), settings.hour);
    if (triggerDate.getTime() <= now.getTime()) continue;

    const isToday = daysBefore === 0;
    const titleKey = isToday
      ? "notifications.todayTitle"
      : daysBefore === 1
      ? "notifications.oneDayLeftTitle"
      : "notifications.fiveDaysLeftTitle";
    const bodyKey = isToday
      ? "notifications.todayBody"
      : daysBefore === 1
      ? "notifications.oneDayLeftBody"
      : "notifications.fiveDaysLeftBody";

    jobs.push(
      Notifications.scheduleNotificationAsync({
        content: {
          title: i18n.t(titleKey),
          body: i18n.t(bodyKey),
          data: { tag: NOTIFICATION_TAG, type: "reminder", daysBefore },
        },
        trigger: {
          date: triggerDate,
          channelId: NOTIFICATION_CHANNEL_ID,
        },
      })
    );
  }

  if (settings.notifyOnExpired) {
    const expiredTrigger = withTime(addDays(expiryDate, 1), settings.hour);
    if (expiredTrigger.getTime() > now.getTime()) {
      jobs.push(
        Notifications.scheduleNotificationAsync({
          content: {
            title: i18n.t("notifications.expiredTitle"),
            body: i18n.t("notifications.expiredBody"),
            data: { tag: NOTIFICATION_TAG, type: "expired" },
          },
          trigger: {
            date: expiredTrigger,
            channelId: NOTIFICATION_CHANNEL_ID,
          },
        })
      );
    }
  }

  await Promise.all(jobs);
}

export async function sendLowStockNotification() {
  await Notifications.scheduleNotificationAsync({
    content: {
      title: i18n.t("notifications.lowStockTitle"),
      body: i18n.t("notifications.lowStockBody"),
      data: { tag: NOTIFICATION_TAG, type: "low-stock" },
    },
    trigger: null, // fires immediately
  });
}

export async function cancelAllReminders() {
  await cancelAllLensReminders();
}
