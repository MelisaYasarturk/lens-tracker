import { useState, useCallback } from "react";

import { useLensStore } from "@/store/useLensStore";
import { useSettingsStore } from "@/store/useSettingsStore";
import { scheduleLensReminders, sendLowStockNotification } from "@/services/notifications";
import { updateWidgetData } from "@/services/widget";
import { getCardState, getCurrentDay, getRemainingDays, todayISO } from "@/utils/date";

interface ReplaceLensOptions {
  /** Provide when logging a backdated replacement (History screen edit). */
  date?: string;
}

/**
 * Encapsulates the full "replace lens" side-effect chain described in the
 * product spec:
 *  1. Reset the countdown (new history record + current lens)
 *  2. Optionally decrease stock by one pair, firing a low-stock notice
 *  3. Refresh the widget snapshot
 *  4. Reschedule reminder notifications
 */
export function useReplaceLens() {
  const [isProcessing, setIsProcessing] = useState(false);
  const startNewLens = useLensStore((s) => s.startNewLens);
  const settings = useSettingsStore((s) => s.settings);
  const setStockSettings = useSettingsStore((s) => s.setStockSettings);

  const replaceLens = useCallback(
    async (options: ReplaceLensOptions = {}) => {
      setIsProcessing(true);
      try {
        const durationDays = settings.duration.days;
        const record = await startNewLens({ date: options.date, durationDays });

        // Stock handling
        if (settings.stock.enabled && settings.stock.autoDecreaseOnReplace) {
          const nextPairs = Math.max(0, settings.stock.pairsRemaining - 1);
          await setStockSettings({ pairsRemaining: nextPairs });
          if (nextPairs <= settings.stock.lowStockThreshold) {
            await sendLowStockNotification();
          }
        }

        // Widget snapshot
        const currentDay = getCurrentDay(record.replacedAt);
        const remainingDays = getRemainingDays(record.replacedAt, durationDays);
        await updateWidgetData({
          currentDay,
          remainingDays,
          totalDays: durationDays,
          lastReplacementDate: record.replacedAt,
          state: getCardState(remainingDays, durationDays),
        });

        // Notifications
        await scheduleLensReminders(record.replacedAt, durationDays, settings.notifications);

        return record;
      } finally {
        setIsProcessing(false);
      }
    },
    [settings, startNewLens, setStockSettings]
  );

  return { replaceLens, isProcessing };
}
