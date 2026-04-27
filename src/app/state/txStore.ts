import localforage from "localforage";
import { useEffect, useMemo, useSyncExternalStore } from "react";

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

type SeasonState = { loaded: boolean; txs: Tx[] };

const store = localforage.createInstance({
  name: "AgriFlow",
  storeName: "transactions",
});

const mem = new Map<string, SeasonState>();
const listeners = new Set<() => void>();
let version = 0;

function notify() {
  version += 1;
  listeners.forEach((l) => l());
}

const key = (seasonId: string) => `tx:${seasonId}`;
const legacyKey = (seasonId: string) => `agriflow:tx:${seasonId}`;

function uuid() {
  return `tx_${Math.random().toString(16).slice(2)}_${Date.now().toString(16)}`;
}

async function readPersisted(seasonId: string): Promise<Tx[]> {
  const v = (await store.getItem<Tx[] | null>(key(seasonId))) ?? null;
  if (v && Array.isArray(v)) return v;

  // Migrasi dari localStorage (prototype lama)
  try {
    const raw = localStorage.getItem(legacyKey(seasonId));
    if (raw) {
      const arr = JSON.parse(raw) as Tx[];
      if (Array.isArray(arr)) {
        await store.setItem(key(seasonId), arr);
        // optional: biarkan localStorage sebagai fallback (jangan delete untuk aman)
        return arr;
      }
    }
  } catch {
    // ignore
  }
  return [];
}

async function persist(seasonId: string, txs: Tx[]) {
  try {
    await store.setItem(key(seasonId), txs);
  } catch {
    // ignore
  }
}

export async function ensureSeasonLoaded(seasonId: string) {
  const st = mem.get(seasonId);
  if (st?.loaded) return;
  mem.set(seasonId, { loaded: false, txs: st?.txs ?? [] });
  notify();
  const txs = await readPersisted(seasonId);

  // Jika selama load user sudah menambah transaksi, merge supaya tidak ketimpa.
  const current = mem.get(seasonId);
  const merged = (() => {
    const a = (current?.loaded ? current.txs : []) ?? [];
    const b = txs ?? [];
    const map = new Map<string, Tx>();
    for (const t of [...a, ...b]) map.set(t.id, t);
    return Array.from(map.values()).sort((x, y) => y.createdAt - x.createdAt);
  })();

  mem.set(seasonId, { loaded: true, txs: merged });
  notify();
}

export async function ensureManySeasonsLoaded(seasonIds: string[]) {
  await Promise.all(seasonIds.map((id) => ensureSeasonLoaded(id)));
}

export function getSeasonSnapshot(seasonId: string): SeasonState {
  return mem.get(seasonId) ?? { loaded: false, txs: [] };
}

export function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function getVersion() {
  return version;
}

function setSeason(seasonId: string, txs: Tx[]) {
  mem.set(seasonId, { loaded: true, txs });
  notify();
  // persist async
  void persist(seasonId, txs);
}

function addTx(seasonId: string, tx: Tx) {
  const st = getSeasonSnapshot(seasonId);
  const next = [tx, ...(st.txs ?? [])].sort((a, b) => b.createdAt - a.createdAt);
  setSeason(seasonId, next);
}

export function addExpense(seasonId: string, data: Omit<ExpenseTx, "id" | "seasonId" | "createdAt" | "type">) {
  const tx: ExpenseTx = { id: uuid(), seasonId, createdAt: Date.now(), type: "expense", ...data };
  addTx(seasonId, tx);
  return tx;
}

export function addActivity(seasonId: string, data: Omit<ActivityTx, "id" | "seasonId" | "createdAt" | "type">) {
  const tx: ActivityTx = { id: uuid(), seasonId, createdAt: Date.now(), type: "activity", ...data };
  addTx(seasonId, tx);
  return tx;
}

export function addHarvest(seasonId: string, data: Omit<HarvestTx, "id" | "seasonId" | "createdAt" | "type">) {
  const tx: HarvestTx = { id: uuid(), seasonId, createdAt: Date.now(), type: "harvest", ...data };
  addTx(seasonId, tx);
  return tx;
}

export function addSale(seasonId: string, data: Omit<SaleTx, "id" | "seasonId" | "createdAt" | "type">) {
  const tx: SaleTx = { id: uuid(), seasonId, createdAt: Date.now(), type: "sale", ...data };
  addTx(seasonId, tx);
  return tx;
}

export function summarizeSeason(seasonId: string) {
  return summarizeTxs(getSeasonSnapshot(seasonId).txs);
}

export function getCompleteness(seasonId: string) {
  const txs = getSeasonSnapshot(seasonId).txs;
  const hasHarvest = txs.some((t) => t.type === "harvest");
  const hasSale = txs.some((t) => t.type === "sale");
  const hasExpense = txs.some((t) => t.type === "expense");
  return { hasExpense, hasHarvest, hasSale };
}

export type DateRange = { start: string; end: string }; // YYYY-MM-DD inclusive

export function summarizeSeasonRange(seasonId: string, range: DateRange) {
  const txs = getSeasonSnapshot(seasonId).txs.filter((t) => t.date >= range.start && t.date <= range.end);
  return summarizeTxs(txs);
}

export function expenseBreakdownRange(seasonId: string, range: DateRange) {
  const txs = getSeasonSnapshot(seasonId).txs.filter((t) => t.date >= range.start && t.date <= range.end);
  const expenses = txs.filter((t) => t.type === "expense") as ExpenseTx[];
  const byCat = new Map<ExpenseTx["category"], number>();
  for (const e of expenses) byCat.set(e.category, (byCat.get(e.category) ?? 0) + (e.amountRp || 0));
  return Array.from(byCat.entries())
    .map(([category, amountRp]) => ({ category, amountRp }))
    .sort((a, b) => b.amountRp - a.amountRp);
}

function summarizeTxs(txs: Tx[]) {
  const expenses = txs.filter((t) => t.type === "expense") as ExpenseTx[];
  const harvests = txs.filter((t) => t.type === "harvest") as HarvestTx[];
  const sales = txs.filter((t) => t.type === "sale") as SaleTx[];

  const cost = expenses.reduce((a, e) => a + (e.amountRp || 0), 0);
  const harvestKg = harvests.reduce((a, h) => a + (h.qtyKg || 0), 0);
  const revenue = sales.reduce((a, s) => a + s.qtyKg * s.pricePerKg - (s.deductionRp || 0), 0);
  const soldKg = sales.reduce((a, s) => a + s.qtyKg, 0);
  const avgPrice = soldKg > 0 ? Math.round(revenue / soldKg) : null;
  const hpp = harvestKg > 0 ? Math.round(cost / harvestKg) : null;
  return { cost, harvestKg, revenue, hpp, soldKg, avgPrice };
}

export function useSeasonTx(seasonId: string) {
  const snapshot = useSyncExternalStore(
    subscribe,
    () => getSeasonSnapshot(seasonId),
    () => getSeasonSnapshot(seasonId),
  );

  useEffect(() => {
    void ensureSeasonLoaded(seasonId);
  }, [seasonId]);

  const summary = useMemo(() => summarizeSeason(seasonId), [seasonId, snapshot.txs]);
  const completeness = useMemo(() => getCompleteness(seasonId), [seasonId, snapshot.txs]);

  return { loaded: snapshot.loaded, txs: snapshot.txs, summary, completeness };
}

export async function seedMockIfEmpty(seasonId: string, commodity: string) {
  await ensureSeasonLoaded(seasonId);
  const existing = getSeasonSnapshot(seasonId).txs;
  if (existing.length > 0) return;

  const baseDate = "2026-03-";
  const now = Date.now();
  const mkId = (suffix: string) => `seed_${seasonId}_${suffix}`;

  const txs: Tx[] = [];
  txs.push({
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
  txs.push({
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
  txs.push({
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

  txs.push({
    id: mkId("a1"),
    seasonId,
    type: "activity",
    date: baseDate + "03",
    createdAt: now - 85000,
    activityType: "Pemupukan",
    note: "Susulan #1 (kocor) — sesuai rekomendasi",
  });
  txs.push({
    id: mkId("a2"),
    seasonId,
    type: "activity",
    date: baseDate + "06",
    createdAt: now - 75000,
    activityType: "Penyemprotan",
    note: "2x/minggu (pagi) — cek gejala jamur",
  });

  if (commodity !== "Cabai") {
    txs.push({
      id: mkId("h1"),
      seasonId,
      type: "harvest",
      date: baseDate + "10",
      createdAt: now - 65000,
      qtyKg: 80,
      grade: "Campur",
    });
    txs.push({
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
    txs.push({
      id: mkId("h1c"),
      seasonId,
      type: "harvest",
      date: baseDate + "12",
      createdAt: now - 65000,
      qtyKg: 35,
      grade: "Campur",
    });
    txs.push({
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

  setSeason(seasonId, txs.sort((a, b) => b.createdAt - a.createdAt));
}
