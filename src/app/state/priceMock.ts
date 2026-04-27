import type { PricePoint } from "../components/PriceChart";

function seededNoise(seed: number) {
  // deterministic pseudo random (0..1)
  const x = Math.sin(seed) * 10000;
  return x - Math.floor(x);
}

export function mockPriceSeries({
  commodity,
  weeks = 12,
  seed = 1,
}: {
  commodity: string;
  weeks?: number;
  seed?: number;
}): PricePoint[] {
  const base =
    commodity === "Cabai"
      ? 42000
      : commodity === "Tomat"
        ? 12000
        : commodity === "Jagung"
          ? 5200
          : commodity === "Padi"
            ? 6200
            : 9000;

  const vol =
    commodity === "Cabai" ? 0.22 : commodity === "Tomat" ? 0.18 : commodity === "Jagung" ? 0.08 : 0.06;

  let v = base;
  const out: PricePoint[] = [];
  for (let i = weeks - 1; i >= 0; i--) {
    // simulate: slight uptrend + volatility
    const n = seededNoise(seed * 100 + i * 13);
    const drift = (seededNoise(seed * 7) - 0.35) * 0.012; // small drift
    const shock = (n - 0.5) * vol;
    v = Math.max(1000, Math.round(v * (1 + drift + shock)));
    out.unshift({ label: `W-${i}`, value: v });
  }
  return out;
}

