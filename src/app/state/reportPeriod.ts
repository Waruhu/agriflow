import type { DateRange } from "./txStore";

export type ReportPeriod = "minggu" | "bulan" | "musim";

function toYmd(d: Date) {
  return d.toISOString().slice(0, 10);
}

export function getRange(period: ReportPeriod, now = new Date()): DateRange {
  if (period === "musim") {
    // effectively no filter for demo (wide range)
    return { start: "2000-01-01", end: "2100-01-01" };
  }
  const days = period === "minggu" ? 7 : 30;
  const end = new Date(now);
  const start = new Date(now);
  start.setDate(start.getDate() - (days - 1));
  return { start: toYmd(start), end: toYmd(end) };
}

export function getPrevRange(period: ReportPeriod, now = new Date()): DateRange {
  if (period === "musim") return { start: "1900-01-01", end: "1999-12-31" }; // unused
  const days = period === "minggu" ? 7 : 30;
  const end = new Date(now);
  end.setDate(end.getDate() - days);
  const start = new Date(now);
  start.setDate(start.getDate() - (2 * days - 1));
  return { start: toYmd(start), end: toYmd(end) };
}

