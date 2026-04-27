import type { ExpenseTx, Tx } from "./txStore";
import type { DebtPayment } from "./debtPaymentsStore";

export type DebtLine = {
  kind: "borrow" | "repay";
  vendor: string;
  date: string; // YYYY-MM-DD
  amountRp: number; // borrow positif, repay positif
  title: string;
  seasonId?: string;
  createdAt: number;
};

export function fmtRp(n: number) {
  return `Rp ${Math.round(n).toLocaleString("id-ID")}`;
}

export function computeDebt(args: {
  allTxs: Tx[];
  payments: DebtPayment[];
}) {
  const byVendor = new Map<
    string,
    {
      borrowedRp: number;
      repaidRp: number;
      outstandingRp: number;
      lines: DebtLine[];
      lastDate?: string;
    }
  >();

  const ensure = (vendorRaw?: string) => {
    const vendor = (vendorRaw ?? "").trim() || "Kios (tidak diketahui)";
    if (!byVendor.has(vendor)) {
      byVendor.set(vendor, { borrowedRp: 0, repaidRp: 0, outstandingRp: 0, lines: [] });
    }
    return { vendor, rec: byVendor.get(vendor)! };
  };

  // Borrow = semua ExpenseTx dengan payment Hutang
  for (const t of args.allTxs) {
    if (t.type !== "expense") continue;
    const e = t as ExpenseTx;
    if (e.payment !== "Hutang") continue;
    const { vendor, rec } = ensure(e.vendor);
    rec.borrowedRp += e.amountRp || 0;
    rec.lines.push({
      kind: "borrow",
      vendor,
      date: e.date,
      amountRp: e.amountRp || 0,
      title: `Beli ${e.category}${e.note ? ` • ${e.note}` : ""}`,
      seasonId: e.seasonId,
      createdAt: e.createdAt,
    });
    rec.lastDate = !rec.lastDate || e.date > rec.lastDate ? e.date : rec.lastDate;
  }

  // Repay = payment store
  for (const p of args.payments) {
    const { vendor, rec } = ensure(p.vendor);
    rec.repaidRp += p.amountRp || 0;
    rec.lines.push({
      kind: "repay",
      vendor,
      date: p.date,
      amountRp: p.amountRp || 0,
      title: `Bayar${p.note ? ` • ${p.note}` : ""}`,
      seasonId: p.seasonId,
      createdAt: p.createdAt,
    });
    rec.lastDate = !rec.lastDate || p.date > rec.lastDate ? p.date : rec.lastDate;
  }

  for (const rec of byVendor.values()) {
    rec.outstandingRp = rec.borrowedRp - rec.repaidRp;
    rec.lines.sort((a, b) => (a.date === b.date ? b.createdAt - a.createdAt : b.date.localeCompare(a.date)));
  }

  const vendors = Array.from(byVendor.entries())
    .map(([vendor, rec]) => ({ vendor, ...rec }))
    .sort((a, b) => b.outstandingRp - a.outstandingRp);

  const totalBorrowed = vendors.reduce((a, v) => a + v.borrowedRp, 0);
  const totalRepaid = vendors.reduce((a, v) => a + v.repaidRp, 0);
  const totalOutstanding = vendors.reduce((a, v) => a + v.outstandingRp, 0);

  return { vendors, totalBorrowed, totalRepaid, totalOutstanding };
}

