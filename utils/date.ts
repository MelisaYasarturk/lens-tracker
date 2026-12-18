import {
  differenceInCalendarDays,
  addDays,
  format,
  parseISO,
  isValid,
} from "date-fns";
import type { CardState } from "@/types";
import { de, enUS, es, fr, tr } from "date-fns/locale";
import type { AppLanguage } from "@/types";

/** Returns today's date as an ISO date string (yyyy-MM-dd), local time. */
export function todayISO(): string {
  return format(new Date(), "yyyy-MM-dd");
}

export function toISODate(date: Date): string {
  return format(date, "yyyy-MM-dd");
}

export function parseISODate(iso: string): Date {
  const parsed = parseISO(iso);
  if (!isValid(parsed)) {
    throw new Error(`Invalid ISO date string: ${iso}`);
  }
  return parsed;
}

/**
 * Current day number within the lens cycle (1-indexed).
 * Day 1 is the day the lens was worn.
 */
export function getCurrentDay(startedAtISO: string): number {
  return getCurrentDayOnDate(startedAtISO, new Date());
}

/** Current cycle day for an explicit local calendar date, useful for widgets/tests. */
export function getCurrentDayOnDate(startedAtISO: string, date: Date): number {
  const started = parseISODate(startedAtISO);
  const elapsed = differenceInCalendarDays(date, started);
  return Math.max(1, elapsed + 1);
}

/** Days remaining until the lens must be replaced. Can be negative if expired. */
export function getRemainingDays(startedAtISO: string, durationDays: number): number {
  return getRemainingDaysOnDate(startedAtISO, durationDays, new Date());
}

export function getRemainingDaysOnDate(
  startedAtISO: string,
  durationDays: number,
  date: Date
): number {
  const currentDay = getCurrentDayOnDate(startedAtISO, date);
  return durationDays - currentDay + 1;
}

/**
 * The replacement day is the calendar day immediately after the final day
 * covered by the configured cycle. For a 30-day cycle, Day 31 is this day.
 */
export function getReplacementDate(startedAtISO: string, durationDays: number): Date {
  return addDays(parseISODate(startedAtISO), durationDays);
}

export function getExpiryDate(startedAtISO: string, durationDays: number): Date {
  return getReplacementDate(startedAtISO, durationDays);
}

export function getCardState(remainingDays: number, durationDays: number): CardState {
  // remainingDays === 0 is the final replacement day (Day duration + 1).
  if (remainingDays < 0) return "expired";
  // Warning window: last 20% of duration, minimum 1 day, capped at 5 days.
  const warningThreshold = Math.min(5, Math.max(1, Math.round(durationDays * 0.2)));
  if (remainingDays <= warningThreshold) return "warning";
  return "safe";
}

const DATE_LOCALES = { tr, en: enUS, de, fr, es } as const;

export function formatDisplayDate(iso: string, locale: AppLanguage = "en"): string {
  const date = parseISODate(iso);
  return format(date, locale === "en" ? "MMMM d, yyyy" : "d MMMM yyyy", {
    locale: DATE_LOCALES[locale],
  });
}

export function formatShortDate(iso: string, locale: AppLanguage = "en"): string {
  const date = parseISODate(iso);
  return format(date, "d MMM", { locale: DATE_LOCALES[locale] });
}
