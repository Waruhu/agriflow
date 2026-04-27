import { Box, Typography } from "@mui/material";
import { motion } from "framer-motion";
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

function pathFrom(points: PricePoint[], x: (i: number) => number, y: (v: number) => number) {
  return points.map((p, i) => `${i === 0 ? "M" : "L"} ${x(i).toFixed(2)} ${y(p.value).toFixed(2)}`).join(" ");
}

export function ForecastChart({
  title,
  subtitle,
  history,
  forecast,
  bandLow,
  bandHigh,
}: {
  title: string;
  subtitle?: string;
  history: PricePoint[];
  forecast: PricePoint[];
  bandLow: PricePoint[];
  bandHigh: PricePoint[];
}) {
  const W = 330;
  const H = 150;
  const P = 10;

  const computed = useMemo(() => {
    const all = [...history, ...forecast];
    const values = all.map((p) => p.value).concat(bandLow.map((p) => p.value), bandHigh.map((p) => p.value));
    const { min, max } = minMax(values);

    const xAll = (i: number) => P + (i * (W - 2 * P)) / Math.max(1, all.length - 1);
    const y = (v: number) => P + ((max - v) * (H - 2 * P)) / (max - min);

    const dAll = pathFrom(all, xAll, y);

    const idxOffset = history.length - 1;
    const xF = (i: number) => xAll(idxOffset + i);
    const dF = pathFrom(forecast, xF, y);

    const dHigh = pathFrom(bandHigh, xF, y);
    const lowRev = [...bandLow].reverse();
    const dLowRev = pathFrom(lowRev, (i) => xF(lowRev.length - 1 - i), y).replace(/^M/, "L");
    const bandFill = `${dHigh} ${dLowRev} Z`;

    const splitX = xAll(history.length - 1);
    return { dAll, dF, bandFill, splitX };
  }, [history, forecast, bandLow, bandHigh]);

  return (
    <Box>
      <Typography sx={{ fontWeight: 900 }}>{title}</Typography>
      {subtitle ? (
        <Typography variant="body2" color="text.secondary" sx={{ mt: 0.25 }}>
          {subtitle}
        </Typography>
      ) : null}

      <Box sx={{ mt: 1 }}>
        <svg
          width="100%"
          height={H}
          viewBox={`0 0 ${W} ${H}`}
          preserveAspectRatio="xMidYMid meet"
          style={{ display: "block" }}
        >
          <defs>
            <linearGradient id="lineGrad2" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#2E7D32" stopOpacity="1" />
              <stop offset="100%" stopColor="#1565C0" stopOpacity="1" />
            </linearGradient>
            <linearGradient id="bandGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#1565C0" stopOpacity="0.20" />
              <stop offset="100%" stopColor="#1565C0" stopOpacity="0.02" />
            </linearGradient>
          </defs>

          {[0.25, 0.5, 0.75].map((t) => {
            const yy = P + t * (H - 2 * P);
            return <line key={t} x1={P} y1={yy} x2={W - P} y2={yy} stroke="rgba(16,24,40,0.08)" strokeWidth="1" />;
          })}

          {/* forecast confidence band */}
          {bandLow.length && bandHigh.length ? (
            <motion.path
              d={computed.bandFill}
              fill="url(#bandGrad)"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.35 }}
            />
          ) : null}

          {/* whole line (history + forecast) */}
          <motion.path
            d={computed.dAll}
            fill="none"
            stroke="url(#lineGrad2)"
            strokeWidth="3"
            strokeLinecap="round"
            strokeLinejoin="round"
            initial={{ pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={{ duration: 0.65, ease: "easeOut" }}
          />

          {/* forecast overlay (dashed) */}
          <path
            d={computed.dF}
            fill="none"
            stroke="#1565C0"
            strokeOpacity="0.7"
            strokeWidth="3"
            strokeDasharray="6 6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />

          {/* split marker */}
          <line
            x1={computed.splitX}
            y1={P}
            x2={computed.splitX}
            y2={H - P}
            stroke="rgba(16,24,40,0.12)"
            strokeDasharray="3 4"
          />
        </svg>

        <Box sx={{ display: "flex", justifyContent: "space-between", mt: 0.5 }}>
          <Typography variant="caption" color="text.secondary">
            Histori
          </Typography>
          <Typography variant="caption" color="text.secondary">
            Prediksi
          </Typography>
        </Box>
      </Box>
    </Box>
  );
}
