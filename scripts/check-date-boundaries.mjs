import assert from "node:assert/strict";
import { addDays, differenceInCalendarDays, format, parseISO } from "date-fns";

const started = parseISO("2026-11-19");
const durationDays = 30;
const replacementDate = addDays(started, durationDays);

function cycleFor(dateISO) {
  const currentDay = differenceInCalendarDays(parseISO(dateISO), started) + 1;
  const remainingDays = durationDays - currentDay + 1;
  const state = remainingDays < 0 ? "expired" : remainingDays <= 5 ? "warning" : "safe";
  return { currentDay, remainingDays, state };
}

assert.deepEqual(cycleFor("2026-12-18"), {
  currentDay: 30,
  remainingDays: 1,
  state: "warning",
});
assert.deepEqual(cycleFor("2026-12-19"), {
  currentDay: 31,
  remainingDays: 0,
  state: "warning",
});
assert.deepEqual(cycleFor("2026-12-20"), {
  currentDay: 32,
  remainingDays: -1,
  state: "expired",
});

assert.equal(format(replacementDate, "yyyy-MM-dd"), "2026-12-19");
console.log("Date boundary checks passed: Day 30, Day 31 replacement day, Day 32 overdue.");
