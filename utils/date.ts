import {
  differenceInCalendarDays,
  addDays,
  format,
  parseISO,
  isValid,
} from "date-fns";
import type { CardState } from "@/types";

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
  const started = parseISODate(startedAtISO);
  const elapsed = differenceInCalendarDays(new Date(), started);
  return Math.max(1, elapsed + 1);
}

/** Days remaining until the lens must be replaced. Can be negative if expired. */
export function getRemainingDays(startedAtISO: string, durationDays: number): number {
  const currentDay = getCurrentDay(startedAtISO);
  return durationDays - currentDay + 1;
}

export function getExpiryDate(startedAtISO: string, durationDays: number): Date {
  const started = parseISODate(startedAtISO);
  return addDays(started, durationDays - 1);
}

export function getCardState(remainingDays: number, durationDays: number): CardState {
  if (remainingDays <= 0) return "expired";
  // Warning window: last 20% of duration, minimum 1 day, capped at 5 days.
  const warningThreshold = Math.min(5, Math.max(1, Math.round(durationDays * 0.2)));
  if (remainingDays <= warningThreshold) return "warning";
  return "safe";
}

export function formatDisplayDate(iso: string, locale: "tr" | "en" = "tr"): string {
  const date = parseISODate(iso);
  return format(date, locale === "tr" ? "d MMMM yyyy" : "MMMM d, yyyy");
}

export function formatShortDate(iso: string): string {
  const date = parseISODate(iso);
  return format(date, "d MMM");
}
