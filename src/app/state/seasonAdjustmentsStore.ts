import localforage from "localforage";
import { useEffect, useState } from "react";

export type SeasonAdjustments = {
  transportRp?: number; // biaya angkut total
  postHarvestRp?: number; // sortir, packing, karung, dll
};

const store = localforage.createInstance({
  name: "AgriFlow",
  storeName: "season_adjustments",
});

const key = (seasonId: string) => `adj:${seasonId}`;

export async function getSeasonAdjustments(seasonId: string): Promise<SeasonAdjustments> {
  return (await store.getItem<SeasonAdjustments>(key(seasonId))) ?? {};
}

export async function setSeasonAdjustments(seasonId: string, patch: SeasonAdjustments): Promise<SeasonAdjustments> {
  const prev = await getSeasonAdjustments(seasonId);
  const next = { ...prev, ...patch };
  await store.setItem(key(seasonId), next);
  return next;
}

export function useSeasonAdjustments(seasonId: string) {
  const [adj, setAdj] = useState<SeasonAdjustments>({});

  useEffect(() => {
    let alive = true;
    getSeasonAdjustments(seasonId).then((v) => {
      if (alive) setAdj(v);
    });
    return () => {
      alive = false;
    };
  }, [seasonId]);

  return { adj, setAdj: async (patch: SeasonAdjustments) => setAdj(await setSeasonAdjustments(seasonId, patch)) };
}

