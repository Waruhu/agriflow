import localforage from "localforage";
import { useEffect, useMemo, useSyncExternalStore } from "react";

export type DebtPayment = {
  id: string;
  vendor: string; // nama kios
  date: string; // YYYY-MM-DD
  amountRp: number;
  seasonId?: string; // opsional: pembayaran terkait musim tertentu
  note?: string;
  createdAt: number;
};

type DebtPaymentsState = { loaded: boolean; items: DebtPayment[] };

const store = localforage.createInstance({
  name: "AgriFlow",
  storeName: "debt_payments",
});

const mem: DebtPaymentsState = { loaded: false, items: [] };
const listeners = new Set<() => void>();
let version = 0;

function notify() {
  version += 1;
  listeners.forEach((l) => l());
}

const KEY = "payments";

function uuid() {
  return `pay_${Math.random().toString(16).slice(2)}_${Date.now().toString(16)}`;
}

async function readPersisted(): Promise<DebtPayment[]> {
  const v = (await store.getItem<DebtPayment[] | null>(KEY)) ?? null;
  return Array.isArray(v) ? v : [];
}

async function persist(items: DebtPayment[]) {
  try {
    await store.setItem(KEY, items);
  } catch {
    // ignore
  }
}

export async function ensureDebtPaymentsLoaded() {
  if (mem.loaded) return;
  mem.loaded = false;
  notify();
  const items = await readPersisted();
  mem.loaded = true;
  mem.items = items.sort((a, b) => b.createdAt - a.createdAt);
  notify();
}

export function subscribeDebtPayments(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function getDebtPaymentsVersion() {
  return version;
}

export function getDebtPaymentsSnapshot(): DebtPaymentsState {
  return mem;
}

export async function addDebtPayment(data: Omit<DebtPayment, "id" | "createdAt">) {
  await ensureDebtPaymentsLoaded();
  const tx: DebtPayment = { id: uuid(), createdAt: Date.now(), ...data };
  mem.items = [tx, ...mem.items].sort((a, b) => b.createdAt - a.createdAt);
  mem.loaded = true;
  notify();
  void persist(mem.items);
  return tx;
}

export function useDebtPayments() {
  const snap = useSyncExternalStore(
    subscribeDebtPayments,
    () => getDebtPaymentsSnapshot(),
    () => getDebtPaymentsSnapshot(),
  );

  useEffect(() => {
    void ensureDebtPaymentsLoaded();
  }, []);

  const byVendor = useMemo(() => {
    const map = new Map<string, DebtPayment[]>();
    for (const p of snap.items) {
      const k = p.vendor.trim() || "Kios (tidak diketahui)";
      const arr = map.get(k) ?? [];
      arr.push(p);
      map.set(k, arr);
    }
    for (const [k, arr] of map.entries()) {
      map.set(
        k,
        arr.slice().sort((a, b) => (a.date === b.date ? b.createdAt - a.createdAt : b.date.localeCompare(a.date))),
      );
    }
    return map;
  }, [snap.items]);

  return { loaded: snap.loaded, items: snap.items, byVendor };
}

