import AsyncStorage from "@react-native-async-storage/async-storage";

/**
 * Thin, typed wrapper around AsyncStorage so callers never touch
 * JSON.parse/stringify directly and storage keys stay centralized.
 */

export const StorageKeys = {
  SETTINGS: "@lens_tracker/settings",
  CURRENT_LENS: "@lens_tracker/current_lens",
  HISTORY: "@lens_tracker/history",
} as const;

export type StorageKey = (typeof StorageKeys)[keyof typeof StorageKeys];

export async function getItem<T>(key: StorageKey): Promise<T | null> {
  try {
    const raw = await AsyncStorage.getItem(key);
    if (raw === null) return null;
    return JSON.parse(raw) as T;
  } catch (error) {
    console.error(`[storage] Failed to read key "${key}"`, error);
    return null;
  }
}

export async function setItem<T>(key: StorageKey, value: T): Promise<void> {
  try {
    await AsyncStorage.setItem(key, JSON.stringify(value));
  } catch (error) {
    console.error(`[storage] Failed to write key "${key}"`, error);
    throw error;
  }
}

export async function removeItem(key: StorageKey): Promise<void> {
  try {
    await AsyncStorage.removeItem(key);
  } catch (error) {
    console.error(`[storage] Failed to remove key "${key}"`, error);
  }
}

export async function clearAll(): Promise<void> {
  try {
    await AsyncStorage.multiRemove(Object.values(StorageKeys));
  } catch (error) {
    console.error("[storage] Failed to clear all data", error);
    throw error;
  }
}
