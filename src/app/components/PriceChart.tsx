import { Box, Typography } from "@mui/material";
import { motion } from "framer-motion";

export type PricePoint = { label: string; value: number };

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

export function PriceChart({
  title,
  subtitle,
  points,
}: {
  title: string;
  subtitle?: string;
  points: PricePoint[];
}) {
  const W = 330;
  const H = 140;
  const P = 10;
  const values = points.map((p) => p.value);
  const { min, max } = minMax(values);

  const x = (i: number) => P + (i * (W - 2 * P)) / Math.max(1, points.length - 1);
  const y = (v: number) => P + ((max - v) * (H - 2 * P)) / (max - min);

  const d = points
    .map((p, i) => `${i === 0 ? "M" : "L"} ${x(i).toFixed(2)} ${y(p.value).toFixed(2)}`)
    .join(" ");

  const last = points[points.length - 1];
  const first = points[0];
  const delta = last && first ? last.value - first.value : 0;
  const deltaPct = first ? (delta / first.value) * 100 : 0;

  return (
    <Box>
      <Typography sx={{ fontWeight: 900 }}>{title}</Typography>
      {subtitle && (
        <Typography variant="body2" color="text.secondary" sx={{ mt: 0.25 }}>
          {subtitle}
        </Typography>
      )}
      <Typography variant="caption" color="text.secondary" sx={{ display: "block", mt: 0.6 }}>
        Perubahan: {delta >= 0 ? "+" : ""}
        {delta.toLocaleString("id-ID")} ({deltaPct >= 0 ? "+" : ""}
        {deltaPct.toFixed(1)}%)
      </Typography>

      <Box sx={{ mt: 1 }}>
        <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
          <defs>
            <linearGradient id="lineGrad" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#2E7D32" stopOpacity="1" />
              <stop offset="100%" stopColor="#1565C0" stopOpacity="1" />
            </linearGradient>
            <linearGradient id="areaGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#2E7D32" stopOpacity="0.22" />
              <stop offset="100%" stopColor="#1565C0" stopOpacity="0.02" />
            </linearGradient>
          </defs>

          {/* grid */}
          {[0.25, 0.5, 0.75].map((t) => {
            const yy = P + t * (H - 2 * P);
            return <line key={t} x1={P} y1={yy} x2={W - P} y2={yy} stroke="rgba(16,24,40,0.08)" strokeWidth="1" />;
          })}

          {/* area */}
          <motion.path
            d={`${d} L ${x(points.length - 1).toFixed(2)} ${(H - P).toFixed(2)} L ${x(0).toFixed(2)} ${(H - P).toFixed(2)} Z`}
            fill="url(#areaGrad)"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.35 }}
          />

          {/* line */}
          <motion.path
            d={d}
            fill="none"
            stroke="url(#lineGrad)"
            strokeWidth="3"
            strokeLinecap="round"
            strokeLinejoin="round"
            initial={{ pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={{ duration: 0.8, ease: "easeOut" }}
          />

          {/* last point */}
          {last && (
            <>
              <circle cx={x(points.length - 1)} cy={y(last.value)} r="5" fill="#1565C0" />
              <circle cx={x(points.length - 1)} cy={y(last.value)} r="9" fill="rgba(21,101,192,0.18)" />
            </>
          )}
        </svg>

        <Box sx={{ display: "flex", justifyContent: "space-between", mt: 0.5 }}>
          <Typography variant="caption" color="text.secondary">
            {points[0]?.label ?? ""}
          </Typography>
          <Typography variant="caption" color="text.secondary">
            {points[points.length - 1]?.label ?? ""}
          </Typography>
        </Box>
      </Box>
    </Box>
  );
}

