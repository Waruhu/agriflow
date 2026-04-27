import localforage from "localforage";
import { useEffect, useState } from "react";

type Targets = {
  targetRevenue?: number; // Rp
};

const store = localforage.createInstance({
  name: "AgriFlow",
  storeName: "targets",
});

const key = (seasonId: string) => `targets:${seasonId}`;

export async function getTargets(seasonId: string): Promise<Targets> {
  return (await store.getItem<Targets>(key(seasonId))) ?? {};
}

export async function setTargets(seasonId: string, patch: Targets): Promise<Targets> {
  const prev = await getTargets(seasonId);
  const next = { ...prev, ...patch };
  await store.setItem(key(seasonId), next);
  return next;
}

export function useTargets(seasonId: string) {
  const [targets, setLocal] = useState<Targets>({});

  useEffect(() => {
    let alive = true;
    getTargets(seasonId).then((t) => {
      if (alive) setLocal(t);
    });
    return () => {
      alive = false;
    };
  }, [seasonId]);

  return { targets, setTargets: async (patch: Targets) => setLocal(await setTargets(seasonId, patch)) };
}

