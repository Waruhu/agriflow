export type TxBase = {
  id: string;
  seasonId: string;
  date: string; // YYYY-MM-DD
  createdAt: number;
};

export type ExpenseTx = TxBase & {
  type: "expense";
  category: "Pupuk" | "Obat" | "Benih" | "Tenaga kerja" | "Transport" | "Sewa alat" | "Lainnya";
  amountRp: number;
  payment: "Cash" | "Hutang";
  vendor?: string;
  note?: string;
};

export type ActivityTx = TxBase & {
  type: "activity";
  activityType: "Tanam" | "Pemupukan" | "Penyemprotan" | "Penyiangan" | "Pengairan" | "Lainnya";
  note?: string;
};

export type HarvestTx = TxBase & {
  type: "harvest";
  qtyKg: number;
  grade?: "A" | "B" | "Campur";
};

export type SaleTx = TxBase & {
  type: "sale";
  qtyKg: number;
  pricePerKg: number;
  buyer?: string;
  deductionRp?: number;
};

export type Tx = ExpenseTx | ActivityTx | HarvestTx | SaleTx;

const key = (seasonId: string) => `agriflow:tx:${seasonId}`;
type TxAutoKeys = "id" | "seasonId" | "createdAt";

function uuid() {
  // good enough for prototype
  return `tx_${Math.random().toString(16).slice(2)}_${Date.now().toString(16)}`;
}

export function listTx(seasonId: string): Tx[] {
  try {
    const raw = localStorage.getItem(key(seasonId));
    if (!raw) return [];
    const arr = JSON.parse(raw) as Tx[];
    return Array.isArray(arr) ? arr : [];
  } catch {
    return [];
  }
}

export function saveTx(seasonId: string, txs: Tx[]) {
  try {
    localStorage.setItem(key(seasonId), JSON.stringify(txs));
  } catch {
    // ignore
  }
}

export function addExpense(seasonId: string, data: Omit<ExpenseTx, TxAutoKeys | "type">) {
  const tx: ExpenseTx = { id: uuid(), seasonId, createdAt: Date.now(), type: "expense", ...data };
  const txs = [tx, ...listTx(seasonId)];
  saveTx(seasonId, txs);
  return tx;
}

export function addActivity(seasonId: string, data: Omit<ActivityTx, TxAutoKeys | "type">) {
  const tx: ActivityTx = { id: uuid(), seasonId, createdAt: Date.now(), type: "activity", ...data };
  const txs = [tx, ...listTx(seasonId)];
  saveTx(seasonId, txs);
  return tx;
}

export function addHarvest(seasonId: string, data: Omit<HarvestTx, TxAutoKeys | "type">) {
  const tx: HarvestTx = { id: uuid(), seasonId, createdAt: Date.now(), type: "harvest", ...data };
  const txs = [tx, ...listTx(seasonId)];
  saveTx(seasonId, txs);
  return tx;
}

export function addSale(seasonId: string, data: Omit<SaleTx, TxAutoKeys | "type">) {
  const tx: SaleTx = { id: uuid(), seasonId, createdAt: Date.now(), type: "sale", ...data };
  const txs = [tx, ...listTx(seasonId)];
  saveTx(seasonId, txs);
  return tx;
}

export function summarize(seasonId: string) {
  const txs = listTx(seasonId);
  const expenses = txs.filter((t) => t.type === "expense") as ExpenseTx[];
  const harvests = txs.filter((t) => t.type === "harvest") as HarvestTx[];
  const sales = txs.filter((t) => t.type === "sale") as SaleTx[];

  const cost = expenses.reduce((a, e) => a + (e.amountRp || 0), 0);
  const harvestKg = harvests.reduce((a, h) => a + (h.qtyKg || 0), 0);
  const revenue = sales.reduce((a, s) => a + s.qtyKg * s.pricePerKg - (s.deductionRp || 0), 0);
  const hpp = harvestKg > 0 ? Math.round(cost / harvestKg) : null;
  return { cost, harvestKg, revenue, hpp };
}

export function seedMockIfEmpty(seasonId: string, commodity: string) {
  const existing = listTx(seasonId);
  if (existing.length > 0) return;

  const baseDate = "2026-03-";
  const push = (tx: Tx) => {
    existing.push(tx);
  };

  // Basic realistic pattern: expenses early, activities through, harvest+sales later (cabai can be later)
  const mkId = (suffix: string) => `seed_${seasonId}_${suffix}`;
  const now = Date.now();

  // Expenses
  push({
    id: mkId("e1"),
    seasonId,
    type: "expense",
    date: baseDate + "01",
    createdAt: now - 100000,
    category: "Pupuk",
    amountRp: 200000,
    payment: "Hutang",
    vendor: "Kios A",
    note: "NPK (template)",
  });
  push({
    id: mkId("e2"),
    seasonId,
    type: "expense",
    date: baseDate + "04",
    createdAt: now - 90000,
    category: "Obat",
    amountRp: 150000,
    payment: "Cash",
    note: "Obat jamur (preventif)",
  });
  push({
    id: mkId("e3"),
    seasonId,
    type: "expense",
    date: baseDate + "07",
    createdAt: now - 80000,
    category: "Tenaga kerja",
    amountRp: 250000,
    payment: "Cash",
    note: "Penyiangan/pendangiran",
  });

  // Activities
  push({
    id: mkId("a1"),
    seasonId,
    type: "activity",
    date: baseDate + "03",
    createdAt: now - 85000,
    activityType: "Pemupukan",
    note: "Susulan #1 (kocor) — sesuai rekomendasi",
  });
  push({
    id: mkId("a2"),
    seasonId,
    type: "activity",
    date: baseDate + "06",
    createdAt: now - 75000,
    activityType: "Penyemprotan",
    note: "2x/minggu (pagi) — cek gejala jamur",
  });

  // For demo: give harvest/sale for some commodities; cabai can be empty to show HPP missing
  if (commodity !== "Cabai") {
    push({
      id: mkId("h1"),
      seasonId,
      type: "harvest",
      date: baseDate + "10",
      createdAt: now - 65000,
      qtyKg: 80,
      grade: "Campur",
    });
    push({
      id: mkId("s1"),
      seasonId,
      type: "sale",
      date: baseDate + "11",
      createdAt: now - 60000,
      qtyKg: 60,
      pricePerKg: commodity === "Tomat" ? 12000 : commodity === "Jagung" ? 5200 : 9000,
      buyer: "Pengepul A",
      deductionRp: 20000,
    });
  } else {
    // Cabai: seed 1 sale + 1 harvest to make chart/laporan interesting
    push({
      id: mkId("h1c"),
      seasonId,
      type: "harvest",
      date: baseDate + "12",
      createdAt: now - 65000,
      qtyKg: 35,
      grade: "Campur",
    });
    push({
      id: mkId("s1c"),
      seasonId,
      type: "sale",
      date: baseDate + "13",
      createdAt: now - 60000,
      qtyKg: 20,
      pricePerKg: 45000,
      buyer: "Pengepul A",
      deductionRp: 10000,
    });
  }

  // sort newest first in storage
  const stored = existing.sort((a, b) => b.createdAt - a.createdAt);
  saveTx(seasonId, stored);
}
