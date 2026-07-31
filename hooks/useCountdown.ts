import { useEffect, useMemo, useState } from "react";
import { useLensStore } from "@/store/useLensStore";
import { getCardState, getCurrentDay, getRemainingDays } from "@/utils/date";
import type { CardState } from "@/types";

export interface CountdownResult {
  hasActiveLens: boolean;
  startedAt: string | null;
  currentDay: number;
  remainingDays: number;
  totalDays: number;
  progress: number; // 0..1
  state: CardState;
}

/**
 * Derives all countdown figures for the active lens and re-evaluates them
 * once per minute so the UI stays accurate across midnight rollovers
 * without requiring a manual refresh.
 */
export function useCountdown(): CountdownResult {
  const currentLens = useLensStore((s) => s.currentLens);
  const [, forceTick] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => forceTick((n) => n + 1), 60_000);
    return () => clearInterval(interval);
  }, []);

  return useMemo(() => {
    if (!currentLens) {
      return {
        hasActiveLens: false,
        startedAt: null,
        currentDay: 0,
        remainingDays: 0,
        totalDays: 0,
        progress: 0,
        state: "safe" as CardState,
      };
    }

    const currentDay = getCurrentDay(currentLens.startedAt);
    const remainingDays = getRemainingDays(currentLens.startedAt, currentLens.durationDays);
    const state = getCardState(remainingDays, currentLens.durationDays);
    const progress = Math.min(1, Math.max(0, currentDay / currentLens.durationDays));

    return {
      hasActiveLens: true,
      startedAt: currentLens.startedAt,
      currentDay,
      remainingDays,
      totalDays: currentLens.durationDays,
      progress,
      state,
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentLens]);
}
