import { Box } from "@mui/material";
import { useMemo } from "react";
import type { PricePoint } from "./PriceChart";

function minMax(values: number[]) {
  let min = Infinity;
  let max = -Infinity;
  for (const v of values) {
    min = Math.min(min, v);
    max = Math.max(max, v);
  }
  if (!isFinite(min) || !isFinite(max)) return { min: 0, max: 1 };
  if (min === max) return { min: min - 1, max: max + 1 };
  return { min, max };
}

export function PriceSparkline({
  points,
  height = 44,
}: {
  points: PricePoint[];
  height?: number;
}) {
  const W = 240;
  const H = height;
  const P = 6;

  const { d, area } = useMemo(() => {
    const values = points.map((p) => p.value);
    const { min, max } = minMax(values);
    const x = (i: number) => P + (i * (W - 2 * P)) / Math.max(1, points.length - 1);
    const y = (v: number) => P + ((max - v) * (H - 2 * P)) / (max - min);
    const d = points.map((p, i) => `${i === 0 ? "M" : "L"} ${x(i).toFixed(2)} ${y(p.value).toFixed(2)}`).join(" ");
    const area = `${d} L ${x(points.length - 1).toFixed(2)} ${(H - P).toFixed(2)} L ${x(0).toFixed(2)} ${(H - P).toFixed(2)} Z`;
    return { d, area };
  }, [points, H]);

  if (points.length < 2) return null;

  return (
    <Box sx={{ width: "100%", maxWidth: 320 }}>
      <svg width="100%" height={H} viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" style={{ display: "block" }}>
        <defs>
          <linearGradient id="sparkLine" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#2E7D32" stopOpacity="1" />
            <stop offset="100%" stopColor="#1565C0" stopOpacity="1" />
          </linearGradient>
          <linearGradient id="sparkArea" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#2E7D32" stopOpacity="0.20" />
            <stop offset="100%" stopColor="#1565C0" stopOpacity="0.02" />
          </linearGradient>
        </defs>
        <path d={area} fill="url(#sparkArea)" />
        <path d={d} fill="none" stroke="url(#sparkLine)" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </Box>
  );
}

