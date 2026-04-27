import type { ExpenseTx, Tx } from "./txStore";

export type InsightTone = "info" | "warning" | "success";
export type Insight = { tone: InsightTone; text: string };

export function buildSeasonInsights(args: {
  txs: Tx[];
  summary: { cost: number; harvestKg: number; revenue: number; hpp: number | null; soldKg: number; avgPrice: number | null };
  commodity?: string;
}): Insight[] {
  const { txs, summary, commodity } = args;
  const out: Insight[] = [];

  const hasHarvest = txs.some((t) => t.type === "harvest");
  const hasSale = txs.some((t) => t.type === "sale");

  if (!hasHarvest) {
    out.push({ tone: "warning", text: "Panen belum diinput — HPP/kg belum bisa dihitung. Isi Panen agar biaya produksi terbaca." });
  }
  if (!hasSale) {
    out.push({ tone: "warning", text: "Penjualan belum diinput — Revenue/Profit masih 0. Isi Jual agar laporan akurat." });
  }

  // Cost driver
  const expenses = txs.filter((t) => t.type === "expense") as ExpenseTx[];
  if (expenses.length) {
    const byCat = new Map<string, number>();
    for (const e of expenses) byCat.set(e.category, (byCat.get(e.category) ?? 0) + e.amountRp);
    const top = Array.from(byCat.entries()).sort((a, b) => b[1] - a[1])[0];
    if (top) {
      const pct = summary.cost > 0 ? Math.round((top[1] / summary.cost) * 100) : 0;
      out.push({
        tone: pct >= 45 ? "warning" : "info",
        text: `Biaya terbesar: ${top[0]} (${pct}% dari total biaya). Pertimbangkan efisiensi di pos ini.`,
      });
    }
  }

  // Profit / margin signal
  const profit = summary.revenue - summary.cost;
  if (hasSale) {
    if (profit < 0) out.push({ tone: "warning", text: `Profit masih negatif. Cek ulang biaya input dan strategi jual ${commodity ?? ""}.`.trim() });
    else out.push({ tone: "success", text: "Profit positif — pertahankan pencatatan rutin agar keputusan makin tepat." });
  }

  // HPP vs average selling price
  if (summary.hpp && summary.avgPrice) {
    if (summary.avgPrice < summary.hpp) {
      out.push({
        tone: "warning",
        text: `Rata-rata harga jual (${fmtRp(summary.avgPrice)}/kg) di bawah HPP (${fmtRp(summary.hpp)}/kg). Pertimbangkan tunda jual / cari pembeli lain.`,
      });
    } else {
      out.push({
        tone: "success",
        text: `Harga jual rata-rata (${fmtRp(summary.avgPrice)}/kg) di atas HPP (${fmtRp(summary.hpp)}/kg). Margin sehat.`,
      });
    }
  }

  return out.slice(0, 3);
}

export function buildOverallInsights(args: { seasons: Array<{ name: string; summary: { revenue: number; cost: number; profit: number; harvestKg: number } }> }): Insight[] {
  const { seasons } = args;
  const out: Insight[] = [];
  const totalRevenue = seasons.reduce((a, s) => a + s.summary.revenue, 0);
  const totalCost = seasons.reduce((a, s) => a + s.summary.cost, 0);
  const profit = totalRevenue - totalCost;
  const margin = totalRevenue > 0 ? (profit / totalRevenue) * 100 : 0;

  out.push({ tone: "info", text: `Margin total: ${margin.toFixed(1)}% (Revenue − Biaya).` });
  const topProfit = seasons.slice().sort((a, b) => b.summary.profit - a.summary.profit)[0];
  if (topProfit) out.push({ tone: topProfit.summary.profit >= 0 ? "success" : "warning", text: `Musim paling berkontribusi: ${topProfit.name}.` });
  out.push({ tone: "info", text: "Tips: rutin isi Jual & Panen agar laporan dan rekomendasi lebih akurat." });
  return out.slice(0, 3);
}

export function buildDeltaInsights(args: {
  periodLabel: string;
  current: { revenue: number; cost: number; profit: number };
  prev: { revenue: number; cost: number; profit: number };
}): Insight[] {
  const { periodLabel, current, prev } = args;
  const out: Insight[] = [];

  const dRev = current.revenue - prev.revenue;
  const dCost = current.cost - prev.cost;
  const dProfit = current.profit - prev.profit;

  const pct = (a: number, b: number) => (b === 0 ? null : (a / b) * 100);
  const pRev = pct(dRev, prev.revenue);
  const pCost = pct(dCost, prev.cost);
  const pProfit = pct(dProfit, prev.profit);

  out.push({
    tone: dRev >= 0 ? "success" : "warning",
    text: `Revenue ${periodLabel} ini ${dRev >= 0 ? "naik" : "turun"} ${fmtRp(Math.abs(dRev))}${pRev !== null ? ` (${Math.abs(pRev).toFixed(0)}%)` : ""} dibanding periode sebelumnya.`,
  });
  out.push({
    tone: dCost <= 0 ? "success" : "warning",
    text: `Biaya ${periodLabel} ini ${dCost <= 0 ? "lebih rendah" : "lebih tinggi"} ${fmtRp(Math.abs(dCost))}${pCost !== null ? ` (${Math.abs(pCost).toFixed(0)}%)` : ""}.`,
  });
  out.push({
    tone: dProfit >= 0 ? "success" : "warning",
    text: `Profit ${periodLabel} ini ${dProfit >= 0 ? "membaik" : "menurun"} ${fmtRp(Math.abs(dProfit))}${pProfit !== null ? ` (${Math.abs(pProfit).toFixed(0)}%)` : ""}.`,
  });

  return out.slice(0, 3);
}

export function buildCostDriverInsights(args: {
  totalCost: number;
  breakdown: Array<{ category: string; amountRp: number }>;
}): Insight[] {
  const { totalCost, breakdown } = args;
  const top = breakdown.slice(0, 3);
  if (!top.length || totalCost <= 0) {
    return [{ tone: "info", text: "Belum ada data biaya pada periode ini." }];
  }
  return top.map((x) => {
    const pct = Math.round((x.amountRp / totalCost) * 100);
    return {
      tone: pct >= 45 ? "warning" : "info",
      text: `Biaya ${x.category}: ${fmtRp(x.amountRp)} (${pct}%).`,
    };
  });
}

export function buildCostDeltaByCategory(args: {
  current: Array<{ category: string; amountRp: number }>;
  prev: Array<{ category: string; amountRp: number }>;
}) {
  const mapPrev = new Map(args.prev.map((x) => [x.category, x.amountRp]));
  const mapCur = new Map(args.current.map((x) => [x.category, x.amountRp]));
  const cats = new Set<string>([...mapPrev.keys(), ...mapCur.keys()]);
  const rows = Array.from(cats).map((category) => {
    const cur = mapCur.get(category) ?? 0;
    const prev = mapPrev.get(category) ?? 0;
    const delta = cur - prev;
    const pct = prev > 0 ? (delta / prev) * 100 : null;
    return { category, cur, prev, delta, pct };
  });
  rows.sort((a, b) => Math.abs(b.delta) - Math.abs(a.delta));
  return rows;
}

function fmtRp(n: number) {
  return `Rp ${Math.round(n).toLocaleString("id-ID")}`;
}
