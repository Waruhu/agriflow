import { mockFarms, mockSeasons } from "./mockData";
import { getSeasonSnapshot, summarizeSeason, summarizeSeasonRange, type DateRange, type SaleTx, type Tx } from "./txStore";

export type SeasonReport = {
  seasonId: string;
  commodity: string;
  farmName: string;
  startDate: string;
  status: string;
  cost: number;
  revenue: number;
  profit: number;
  harvestKg: number;
  hpp: number | null;
};

export function getSeasonReports(): SeasonReport[] {
  return mockSeasons.map((s) => {
    const farm = mockFarms.find((f) => f.id === s.farmId);
    const sum = summarizeSeason(s.id);
    const profit = sum.revenue - sum.cost;
    return {
      seasonId: s.id,
      commodity: s.commodity,
      farmName: farm?.name ?? "Lahan",
      startDate: s.startDate,
      status: s.status,
      cost: sum.cost,
      revenue: sum.revenue,
      profit,
      harvestKg: sum.harvestKg,
      hpp: sum.hpp,
    };
  });
}

export function getSeasonReportsRange(range: DateRange): SeasonReport[] {
  return mockSeasons.map((s) => {
    const farm = mockFarms.find((f) => f.id === s.farmId);
    const sum = summarizeSeasonRange(s.id, range);
    const profit = sum.revenue - sum.cost;
    return {
      seasonId: s.id,
      commodity: s.commodity,
      farmName: farm?.name ?? "Lahan",
      startDate: s.startDate,
      status: s.status,
      cost: sum.cost,
      revenue: sum.revenue,
      profit,
      harvestKg: sum.harvestKg,
      hpp: sum.hpp,
    };
  });
}

export function getOverallSummary() {
  const rs = getSeasonReports();
  const revenue = rs.reduce((a, r) => a + r.revenue, 0);
  const cost = rs.reduce((a, r) => a + r.cost, 0);
  const profit = revenue - cost;
  const harvestKg = rs.reduce((a, r) => a + r.harvestKg, 0);
  return { revenue, cost, profit, harvestKg };
}

export function getOverallSummaryRange(range: DateRange) {
  const rs = getSeasonReportsRange(range);
  const revenue = rs.reduce((a, r) => a + r.revenue, 0);
  const cost = rs.reduce((a, r) => a + r.cost, 0);
  const profit = revenue - cost;
  const harvestKg = rs.reduce((a, r) => a + r.harvestKg, 0);
  return { revenue, cost, profit, harvestKg };
}

export type ChartPoint = { label: string; value: number };

function isoToShort(d: string) {
  // YYYY-MM-DD -> DD/MM
  const parts = d.split("-");
  if (parts.length !== 3) return d;
  return `${parts[2]}/${parts[1]}`;
}

export function getSalesTrend(seasonId: string, maxPoints = 10, range?: DateRange): ChartPoint[] {
  const txs = getSeasonSnapshot(seasonId).txs;
  const sales = txs
    .filter((t) => t.type === "sale")
    .filter((t) => (range ? t.date >= range.start && t.date <= range.end : true)) as SaleTx[];
  if (sales.length === 0) return [];

  // group by date, take avg pricePerKg
  const byDate = new Map<string, { sum: number; count: number }>();
  for (const s of sales) {
    const g = byDate.get(s.date) ?? { sum: 0, count: 0 };
    g.sum += s.pricePerKg;
    g.count += 1;
    byDate.set(s.date, g);
  }
  const dates = Array.from(byDate.keys()).sort(); // asc
  const pts = dates.map((d) => {
    const g = byDate.get(d)!;
    return { label: isoToShort(d), value: Math.round(g.sum / g.count) };
  });

  return pts.slice(Math.max(0, pts.length - maxPoints));
}

export function getRecentTx(seasonId: string, limit = 6): Tx[] {
  return getSeasonSnapshot(seasonId).txs.slice(0, limit);
}

export function buildWhatsAppSummary(args: {
  periodLabel: string;
  overall: { revenue: number; cost: number; profit: number; harvestKg: number };
  seasons: Array<{
    commodity: string;
    farmName: string;
    revenue: number;
    cost: number;
    profit: number;
    harvestKg: number;
    hpp: number | null;
    incomplete?: boolean;
  }>;
}) {
  const fmt = (n: number) => `Rp ${Math.round(n).toLocaleString("id-ID")}`;
  const { periodLabel, overall, seasons } = args;

  const lines: string[] = [];
  lines.push(`AgriFlow — Ringkasan Laporan (${periodLabel})`);
  lines.push("");
  lines.push(`Revenue: ${fmt(overall.revenue)}`);
  lines.push(`Biaya: ${fmt(overall.cost)}`);
  lines.push(`Profit: ${fmt(overall.profit)}`);
  lines.push(`Panen: ${overall.harvestKg.toLocaleString("id-ID")} kg`);
  lines.push("");
  if (seasons.length) {
    lines.push("Per Musim:");
    seasons.slice(0, 6).forEach((s, i) => {
      const flags: string[] = [];
      if (s.incomplete) flags.push("data belum lengkap");
      const flagTxt = flags.length ? ` [${flags.join(", ")}]` : "";
      const hppTxt = s.hpp ? ` • HPP ${fmt(s.hpp)}/kg` : "";
      lines.push(
        `${i + 1}) ${s.commodity} — ${s.farmName}: Profit ${fmt(s.profit)} (Rev ${fmt(s.revenue)} • Biaya ${fmt(s.cost)} • Panen ${s.harvestKg.toLocaleString("id-ID")} kg${hppTxt})${flagTxt}`,
      );
    });
    if (seasons.length > 6) lines.push(`…dan ${seasons.length - 6} musim lainnya`);
    lines.push("");
  }

  return lines.join("\n");
}
