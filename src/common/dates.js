// The restaurant works on Bangladesh time (UTC+6, no summer time).
const OFFSET = 6 * 60 * 60 * 1000;
const DAY = 24 * 60 * 60 * 1000;

export const startOfToday = (now = Date.now()) =>
  new Date(Math.floor((now + OFFSET) / DAY) * DAY - OFFSET);

// "2026-12-17" -> the first and the last moment of that day
export const dayStart = (date) => new Date(`${date}T00:00:00.000+06:00`);
export const dayEnd = (date) => new Date(`${date}T23:59:59.999+06:00`);

// What a clock in the restaurant shows now: "2026-12-17T19:30"
export const localNow = (now = Date.now()) =>
  new Date(now + OFFSET).toISOString().slice(0, 16);

// This month until now, and the same part of last month to compare it with
export const monthSpans = (now = Date.now()) => {
  const local = new Date(now + OFFSET);
  const monthStart = (add) =>
    Date.UTC(local.getUTCFullYear(), local.getUTCMonth() + add, 1) - OFFSET;
  const start = monthStart(0);
  const lastStart = monthStart(-1);
  // March 31 has no partner in February, so stop where this month starts
  const lastEnd = Math.min(lastStart + (now - start), start);

  return {
    current: { $gte: new Date(start), $lt: new Date(now) },
    last: { $gte: new Date(lastStart), $lt: new Date(lastEnd) },
  };
};
