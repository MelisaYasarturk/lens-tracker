import { create } from "zustand";
import type { CurrentLens, LensRecord } from "@/types";
import { getItem, setItem, StorageKeys } from "@/services/storage";
import { generateUUID } from "@/utils/uuid";
import { todayISO } from "@/utils/date";

interface LensState {
  currentLens: CurrentLens | null;
  history: LensRecord[];
  isHydrated: boolean;
  hydrate: () => Promise<void>;
  /**
   * Starts a new lens cycle: creates a history record and sets it as the
   * current lens. Returns the created record so callers (e.g. stock logic,
   * notification scheduling) can react to it.
   */
  startNewLens: (params: { date?: string; durationDays: number }) => Promise<LensRecord>;
  updateRecord: (id: string, updates: Partial<Pick<LensRecord, "replacedAt" | "note">>) => Promise<void>;
  deleteRecord: (id: string) => Promise<void>;
  resetAll: () => Promise<void>;
}

async function persistCurrent(currentLens: CurrentLens | null) {
  await setItem(StorageKeys.CURRENT_LENS, currentLens);
}

async function persistHistory(history: LensRecord[]) {
  await setItem(StorageKeys.HISTORY, history);
}

/** Recomputes `currentLens` as the most recent history record, or null. */
function deriveCurrentFromHistory(history: LensRecord[]): CurrentLens | null {
  if (history.length === 0) return null;
  const latest = [...history].sort((a, b) => (a.replacedAt < b.replacedAt ? 1 : -1))[0];
  return {
    startedAt: latest.replacedAt,
    durationDays: latest.durationDays,
    recordId: latest.id,
  };
}

export const useLensStore = create<LensState>((set, get) => ({
  currentLens: null,
  history: [],
  isHydrated: false,

  hydrate: async () => {
    const [storedCurrent, storedHistory] = await Promise.all([
      getItem<CurrentLens>(StorageKeys.CURRENT_LENS),
      getItem<LensRecord[]>(StorageKeys.HISTORY),
    ]);
    const history = storedHistory ?? [];
    // Current lens is always derived from the latest history entry to
    // avoid the two falling out of sync.
    const currentLens = history.length > 0 ? deriveCurrentFromHistory(history) : storedCurrent;
    set({ currentLens, history, isHydrated: true });
  },

  startNewLens: async ({ date, durationDays }) => {
    const now = new Date().toISOString();
    const replacedAt = date ?? todayISO();
    const record: LensRecord = {
      id: generateUUID(),
      replacedAt,
      durationDays,
      isBackdated: !!date,
      createdAt: now,
      updatedAt: now,
    };

    const nextHistory = [record, ...get().history];
    const nextCurrent: CurrentLens = {
      startedAt: record.replacedAt,
      durationDays: record.durationDays,
      recordId: record.id,
    };

    set({ history: nextHistory, currentLens: nextCurrent });
    await Promise.all([persistHistory(nextHistory), persistCurrent(nextCurrent)]);
    return record;
  },

  updateRecord: async (id, updates) => {
    const nextHistory = get().history.map((r) =>
      r.id === id
        ? { ...r, ...updates, updatedAt: new Date().toISOString(), isBackdated: true }
        : r
    );
    const nextCurrent = deriveCurrentFromHistory(nextHistory);
    set({ history: nextHistory, currentLens: nextCurrent });
    await Promise.all([persistHistory(nextHistory), persistCurrent(nextCurrent)]);
  },

  deleteRecord: async (id) => {
    const nextHistory = get().history.filter((r) => r.id !== id);
    const nextCurrent = deriveCurrentFromHistory(nextHistory);
    set({ history: nextHistory, currentLens: nextCurrent });
    await Promise.all([persistHistory(nextHistory), persistCurrent(nextCurrent)]);
  },

  resetAll: async () => {
    set({ history: [], currentLens: null });
    await Promise.all([persistHistory([]), persistCurrent(null)]);
  },
}));
