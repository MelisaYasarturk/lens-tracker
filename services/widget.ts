import AsyncStorage from "@react-native-async-storage/async-storage";
import type { WidgetPayload } from "@/types";

/**
 * Widget bridge.
 *
 * Expo's managed workflow does not ship native Home Screen / App Widget
 * support out of the box (iOS WidgetKit and Android App Widgets both
 * require native config plugins / an Xcode target and an Android
 * AppWidgetProvider written in Swift/Kotlin respectively).
 *
 * This service prepares the app so that widget support can be added with
 * a native dev client and minimal changes:
 *  - It keeps a single, always-up-to-date JSON snapshot of the data a
 *    widget would render, stored under WIDGET_DATA_KEY.
 *  - On iOS, once an App Group + WidgetKit extension is added, replace
 *    the AsyncStorage write below with a write to the shared App Group
 *    UserDefaults (e.g. via `react-native-shared-group-preferences` or a
 *    small native module), then call `WidgetCenter.shared.reloadAllTimelines()`.
 *  - On Android, once an AppWidgetProvider is added, replace the write
 *    below with a broadcast/native module call that triggers
 *    `AppWidgetManager.updateAppWidget(...)`.
 *
 * Every call site in the app already calls `updateWidgetData()` after any
 * state change that should be reflected in a widget, so wiring the native
 * side later requires no changes to feature code.
 */

const WIDGET_DATA_KEY = "@lens_tracker/widget_snapshot";

export async function updateWidgetData(payload: WidgetPayload): Promise<void> {
  try {
    await AsyncStorage.setItem(WIDGET_DATA_KEY, JSON.stringify(payload));
    // TODO(native): trigger native widget reload here once a config plugin
    // / dev client with WidgetKit + AppWidgetProvider is added.
  } catch (error) {
    console.error("[widget] Failed to persist widget snapshot", error);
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
