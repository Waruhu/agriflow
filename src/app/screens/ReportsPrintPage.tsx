import { Box, Card, CardContent, Divider, Stack, Typography } from "@mui/material";
import { useMemo } from "react";
import { useSearchParams } from "react-router-dom";
import { getOverallSummaryRange, getSeasonReportsRange } from "../state/reportUtils";
import { getRange, type ReportPeriod } from "../state/reportPeriod";

function fmtRp(n: number) {
  return `Rp ${Math.round(n).toLocaleString("id-ID")}`;
}

export function ReportsPrintPage() {
  const [sp] = useSearchParams();
  const period = (sp.get("period") as ReportPeriod) || "musim";
  const range = useMemo(() => getRange(period), [period]);

  const summary = useMemo(() => getOverallSummaryRange(range), [range]);
  const seasons = useMemo(() => getSeasonReportsRange(range).slice().sort((a, b) => b.profit - a.profit), [range]);

  return (
    <Box sx={{ p: 2, maxWidth: 900, mx: "auto" }}>
      <style>
        {`
        @media print {
          .no-print { display: none !important; }
          body { background: white !important; }
        }
        `}
      </style>

      <Stack spacing={1.2} className="no-print" sx={{ mb: 1 }}>
        <Typography sx={{ fontWeight: 900, fontSize: 18 }}>Laporan (Print View)</Typography>
        <Typography variant="body2" color="text.secondary">
          Gunakan Print → Save as PDF.
        </Typography>
        <Box>
          <button onClick={() => window.print()}>Print / Save PDF</button>
        </Box>
      </Stack>

      <Card variant="outlined">
        <CardContent>
          <Typography sx={{ fontWeight: 900, fontSize: 18 }}>AgriFlow — Laporan ({period})</Typography>
          <Typography variant="body2" color="text.secondary">
            Range: {range.start} s/d {range.end}
          </Typography>
          <Divider sx={{ my: 1.2 }} />
          <Stack direction="row" spacing={2} sx={{ flexWrap: "wrap" }}>
            <Box>
              <Typography variant="caption" color="text.secondary">
                Revenue
              </Typography>
              <Typography sx={{ fontWeight: 900 }}>{fmtRp(summary.revenue)}</Typography>
            </Box>
            <Box>
              <Typography variant="caption" color="text.secondary">
                Biaya
              </Typography>
              <Typography sx={{ fontWeight: 900 }}>{fmtRp(summary.cost)}</Typography>
            </Box>
            <Box>
              <Typography variant="caption" color="text.secondary">
                Profit
              </Typography>
              <Typography sx={{ fontWeight: 900 }}>{fmtRp(summary.profit)}</Typography>
            </Box>
            <Box>
              <Typography variant="caption" color="text.secondary">
                Panen
              </Typography>
              <Typography sx={{ fontWeight: 900 }}>{summary.harvestKg.toLocaleString("id-ID")} kg</Typography>
            </Box>
          </Stack>
        </CardContent>
      </Card>

      <Card variant="outlined" sx={{ mt: 1.2 }}>
        <CardContent>
          <Typography sx={{ fontWeight: 900 }}>Detail per Musim</Typography>
          <Divider sx={{ my: 1.2 }} />
          <Stack spacing={0.9}>
            {seasons.map((s) => (
              <Box key={s.seasonId} sx={{ display: "grid", gridTemplateColumns: "2fr 1fr 1fr 1fr", gap: 1 }}>
                <Box>
                  <Typography sx={{ fontWeight: 900 }}>
                    {s.commodity} — {s.farmName}
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    Mulai {s.startDate} • {s.status}
                  </Typography>
                </Box>
                <Box>
                  <Typography variant="caption" color="text.secondary">
                    Revenue
                  </Typography>
                  <Typography>{fmtRp(s.revenue)}</Typography>
                </Box>
                <Box>
                  <Typography variant="caption" color="text.secondary">
                    Biaya
                  </Typography>
                  <Typography>{fmtRp(s.cost)}</Typography>
                </Box>
                <Box>
                  <Typography variant="caption" color="text.secondary">
                    Profit
                  </Typography>
                  <Typography>{fmtRp(s.profit)}</Typography>
                </Box>
              </Box>
            ))}
          </Stack>
        </CardContent>
      </Card>
    </Box>
  );
}

