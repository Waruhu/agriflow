import localforage from "localforage";
import { useEffect, useMemo, useSyncExternalStore } from "react";

export type Kios = {
  id: string;
  name: string;
  phone?: string;
  address?: string;
  note?: string;
  createdAt: number;
};

type KiosState = { loaded: boolean; items: Kios[] };

const store = localforage.createInstance({
  name: "AgriFlow",
  storeName: "kios",
});

const mem: KiosState = { loaded: false, items: [] };
const listeners = new Set<() => void>();
let version = 0;

function notify() {
  version += 1;
  listeners.forEach((l) => l());
}

const KEY = "kios_list";

function uuid() {
  return `kios_${Math.random().toString(16).slice(2)}_${Date.now().toString(16)}`;
}

async function readPersisted(): Promise<Kios[]> {
  const v = (await store.getItem<Kios[] | null>(KEY)) ?? null;
  return Array.isArray(v) ? v : [];
}

async function persist(items: Kios[]) {
  try {
    await store.setItem(KEY, items);
  } catch {
    // ignore
  }
}

export async function ensureKiosLoaded() {
  if (mem.loaded) return;
  mem.loaded = false;
  notify();
  const items = await readPersisted();
  mem.loaded = true;
  mem.items = items.sort((a, b) => b.createdAt - a.createdAt);
  notify();
}

export function subscribeKios(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function getKiosVersion() {
  return version;
}

export function getKiosSnapshot(): KiosState {
  return mem;
}

export async function addKios(data: Omit<Kios, "id" | "createdAt">) {
  await ensureKiosLoaded();
  const kios: Kios = { id: uuid(), createdAt: Date.now(), ...data };
  mem.items = [kios, ...mem.items].sort((a, b) => b.createdAt - a.createdAt);
  mem.loaded = true;
  notify();
  void persist(mem.items);
  return kios;
}

export async function updateKios(id: string, patch: Partial<Omit<Kios, "id" | "createdAt">>) {
  await ensureKiosLoaded();
  mem.items = mem.items.map((k) => (k.id === id ? { ...k, ...patch } : k));
  notify();
  void persist(mem.items);
}

export async function removeKios(id: string) {
  await ensureKiosLoaded();
  mem.items = mem.items.filter((k) => k.id !== id);
  notify();
  void persist(mem.items);
}

export function useKios() {
  const snap = useSyncExternalStore(
    subscribeKios,
    () => getKiosSnapshot(),
    () => getKiosSnapshot(),
  );

  useEffect(() => {
    void ensureKiosLoaded();
  }, []);

  const names = useMemo(() => snap.items.map((k) => k.name).filter(Boolean), [snap.items]);
  return { loaded: snap.loaded, kios: snap.items, names };
}

