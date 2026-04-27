import type { PricePoint } from "../components/PriceChart";

export type Region =
  | "Nasional"
  | "Sumatera"
  | "Jawa"
  | "Bali & Nusa"
  | "Kalimantan"
  | "Sulawesi";

export const regions: Region[] = ["Nasional", "Sumatera", "Jawa", "Bali & Nusa", "Kalimantan", "Sulawesi"];

export type Commodity = "Cabai" | "Tomat" | "Jagung" | "Padi" | "Sayur";
export const commodities: Commodity[] = ["Cabai", "Tomat", "Jagung", "Padi", "Sayur"];

function seededNoise(seed: number) {
  const x = Math.sin(seed) * 10000;
  return x - Math.floor(x);
}

function basePrice(commodity: Commodity) {
  switch (commodity) {
    case "Cabai":
      return 42000;
    case "Tomat":
      return 12000;
    case "Jagung":
      return 5200;
    case "Padi":
      return 6200;
    case "Sayur":
      return 9000;
  }
}

function regionFactor(region: Region) {
  switch (region) {
    case "Nasional":
      return 1.0;
    case "Jawa":
      return 0.98;
    case "Sumatera":
      return 1.03;
    case "Bali & Nusa":
      return 1.04;
    case "Kalimantan":
      return 1.06;
    case "Sulawesi":
      return 1.02;
  }
}

function volatility(commodity: Commodity) {
  switch (commodity) {
    case "Cabai":
      return 0.22;
    case "Tomat":
      return 0.18;
    case "Jagung":
      return 0.08;
    case "Padi":
      return 0.06;
    case "Sayur":
      return 0.12;
  }
}

function shortWeekLabel(i: number, horizon: "H" | "F") {
  // H-11 ... H-0 (history), F+1 ... F+12 (forecast)
  return horizon === "H" ? `H-${i}` : `F+${i}`;
}

export type ForecastResult = {
  history: PricePoint[];
  forecast: PricePoint[];
  bandLow: PricePoint[];
  bandHigh: PricePoint[];
  meta: {
    current: number;
    next: number;
    trendPct: number;
    conf: "Rendah" | "Sedang" | "Tinggi";
  };
};

export function makeForecast(params: {
  commodity: Commodity;
  region: Region;
  seed?: number;
  historyWeeks?: number;
  forecastWeeks?: number;
}): ForecastResult {
  const { commodity, region } = params;
  const historyWeeks = params.historyWeeks ?? 12;
  const forecastWeeks = params.forecastWeeks ?? 12;

  const seed = (params.seed ?? 1) + commodity.length * 17 + region.length * 31;
  const base = basePrice(commodity) * regionFactor(region);
  const vol = volatility(commodity);

  // History series (roughly around base)
  let v = base;
  const history: PricePoint[] = [];
  for (let i = historyWeeks - 1; i >= 0; i--) {
    const n = seededNoise(seed * 100 + i * 13);
    const drift = (seededNoise(seed * 7) - 0.45) * 0.01; // tiny drift
    const shock = (n - 0.5) * vol;
    v = Math.max(800, Math.round(v * (1 + drift + shock)));
    history.unshift({ label: shortWeekLabel(i, "H"), value: v });
  }

  const current = history[history.length - 1]?.value ?? Math.round(base);

  // Forecast: slope + random noise with confidence band
  const slope = (seededNoise(seed * 11) - 0.45) * (commodity === "Cabai" ? 0.05 : 0.03);
  let f = current;
  const forecast: PricePoint[] = [];
  const bandLow: PricePoint[] = [];
  const bandHigh: PricePoint[] = [];

  // Confidence: higher volatility => lower confidence
  const conf: ForecastResult["meta"]["conf"] = vol >= 0.18 ? "Rendah" : vol >= 0.1 ? "Sedang" : "Tinggi";
  const band = conf === "Rendah" ? 0.18 : conf === "Sedang" ? 0.12 : 0.08;

  for (let i = 1; i <= forecastWeeks; i++) {
    const n = seededNoise(seed * 500 + i * 17);
    const noise = (n - 0.5) * (vol * 0.65);
    // mild seasonality (demo)
    const seasonal = Math.sin((i / forecastWeeks) * Math.PI) * (commodity === "Cabai" ? 0.03 : 0.015);
    f = Math.max(800, Math.round(f * (1 + slope + noise + seasonal)));
    forecast.push({ label: shortWeekLabel(i, "F"), value: f });
    bandLow.push({ label: shortWeekLabel(i, "F"), value: Math.round(f * (1 - band)) });
    bandHigh.push({ label: shortWeekLabel(i, "F"), value: Math.round(f * (1 + band)) });
  }

  const next = forecast[forecast.length - 1]?.value ?? current;
  const trendPct = current > 0 ? ((next - current) / current) * 100 : 0;

  return { history, forecast, bandLow, bandHigh, meta: { current, next, trendPct, conf } };
}

export function recommendCommodities(params: { region: Region; seed?: number }) {
  const seed = params.seed ?? 1;
  const list = commodities
    .map((c) => {
      const r = makeForecast({ commodity: c, region: params.region, seed, historyWeeks: 8, forecastWeeks: 8 });
      const score = r.meta.trendPct - (r.meta.conf === "Rendah" ? 6 : r.meta.conf === "Sedang" ? 3 : 0);
      return { commodity: c, score, trendPct: r.meta.trendPct, conf: r.meta.conf };
    })
    .sort((a, b) => b.score - a.score);
  return list.slice(0, 3);
}

