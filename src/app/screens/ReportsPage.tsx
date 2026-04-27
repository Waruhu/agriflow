import React, { useEffect, useMemo, useState, useSyncExternalStore } from "react";
import {
  Avatar,
  Box,
  Button,
  Card,
  CardActionArea,
  CardContent,
  Chip,
  Divider,
  LinearProgress,
  Skeleton,
  Stack,
  Snackbar,
  Tab,
  Tabs,
  Typography,
} from "@mui/material";
import InsightsRoundedIcon from "@mui/icons-material/InsightsRounded";
import WhatsAppIcon from "@mui/icons-material/WhatsApp";
import TrendingUpRoundedIcon from "@mui/icons-material/TrendingUpRounded";
import ReceiptLongRoundedIcon from "@mui/icons-material/ReceiptLongRounded";
import SavingsRoundedIcon from "@mui/icons-material/SavingsRounded";
import ArrowForwardRoundedIcon from "@mui/icons-material/ArrowForwardRounded";
import { useNavigate } from "react-router-dom";
import { AppShell } from "../layout/AppShell";
import { mockSeasons } from "../state/mockData";
import { motion } from "framer-motion";
import { PriceChart } from "../components/PriceChart";
import { buildWhatsAppSummary, getOverallSummaryRange, getSalesTrend, getSeasonReportsRange } from "../state/reportUtils";
import { buildCostDeltaByCategory, buildCostDriverInsights, buildDeltaInsights, buildOverallInsights, buildSeasonInsights } from "../state/insights";
import { ensureManySeasonsLoaded, expenseBreakdownRange, getSeasonSnapshot, getVersion, seedMockIfEmpty, subscribe, summarizeSeasonRange } from "../state/txStore";
import { getPrevRange, getRange } from "../state/reportPeriod";
import { useTargets } from "../state/targetsStore";
import { getSeasonAdjustments } from "../state/seasonAdjustmentsStore";
import { calcBreakEvenPerKg } from "../state/breakeven";

function SectionHeader({
  title,
  subtitle,
  action,
}: {
  title: string;
  subtitle?: string;
  action?: React.ReactNode;
}) {
  return (
    <Stack direction="row" spacing={1} sx={{ alignItems: "center" }}>
      <Box sx={{ flex: 1, minWidth: 0 }}>
        <Typography sx={{ fontWeight: 900 }} noWrap>
          {title}
        </Typography>
        {subtitle ? (
          <Typography variant="body2" color="text.secondary" noWrap>
            {subtitle}
          </Typography>
        ) : null}
      </Box>
      {action}
    </Stack>
  );
}

function MetricTile({
  icon,
  label,
  value,
  tone = "default",
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
  tone?: "default" | "green" | "blue" | "orange";
}) {
  const bg =
    tone === "green"
      ? "rgba(46,125,50,0.10)"
      : tone === "blue"
        ? "rgba(21,101,192,0.10)"
        : tone === "orange"
          ? "rgba(237,108,2,0.10)"
          : "rgba(16,24,40,0.06)";
  const fg = tone === "green" ? "primary.main" : tone === "blue" ? "secondary.main" : tone === "orange" ? "warning.main" : "text.primary";
  return (
    <Box
      sx={{
        borderRadius: 4,
        border: "1px solid rgba(16,24,40,0.08)",
        background: `linear-gradient(135deg, ${bg}, rgba(255,255,255,0.86))`,
        p: 1.2,
        display: "flex",
        gap: 1,
        alignItems: "center",
      }}
    >
      <Avatar sx={{ width: 36, height: 36, borderRadius: 3, bgcolor: bg, color: fg }}>{icon}</Avatar>
      <Box sx={{ minWidth: 0 }}>
        <Typography variant="caption" color="text.secondary">
          {label}
        </Typography>
        <Typography sx={{ fontWeight: 900, lineHeight: 1.2 }} noWrap>
          {value}
        </Typography>
      </Box>
    </Box>
  );
}

function SeasonReportCard({
  r,
  range,
  showCharts,
}: {
  r: ReturnType<typeof getSeasonReportsRange>[number];
  range: ReturnType<typeof getRange>;
  showCharts: boolean;
}) {
  const nav = useNavigate();
  const { targets, setTargets } = useTargets(r.seasonId);
  const targetRevenue = targets.targetRevenue ?? 0;
  const progress = targetRevenue > 0 ? Math.max(0, Math.min(100, (r.revenue / targetRevenue) * 100)) : 0;

  const snap = getSeasonSnapshot(r.seasonId);
  const txsInRange = snap.txs.filter((t) => t.date >= range.start && t.date <= range.end);
  const sumRange = summarizeSeasonRange(r.seasonId, range);
  const [breakEven, setBreakEven] = React.useState<number | null>(null);
  React.useEffect(() => {
    (async () => {
      const adj = await getSeasonAdjustments(r.seasonId);
      setBreakEven(
        calcBreakEvenPerKg({
          hpp: sumRange.hpp,
          harvestKg: sumRange.harvestKg,
          transportRp: adj.transportRp ?? 0,
          postHarvestRp: adj.postHarvestRp ?? 0,
        }),
      );
    })();
  }, [r.seasonId, sumRange.hpp, sumRange.harvestKg]);
  const insights = buildSeasonInsights({ txs: txsInRange, summary: sumRange, commodity: r.commodity });
  const hasHarvest = txsInRange.some((t) => t.type === "harvest");
  const hasSale = txsInRange.some((t) => t.type === "sale");
  const incomplete = !hasHarvest || !hasSale;
  const margin = r.revenue > 0 ? (r.profit / r.revenue) * 100 : 0;
  const trend = getSalesTrend(r.seasonId, 10, range);
  const hasExpense = txsInRange.some((t) => t.type === "expense");
  const avgPrice = sumRange.avgPrice;
  const rec = (() => {
    if (!hasHarvest) return { label: "Isi Panen", color: "warning" as const, to: "panen" as const };
    if (!hasSale) return { label: "Isi Jual", color: "warning" as const, to: "jual" as const };
    if (!breakEven || !avgPrice) return { label: "Cek data", color: "info" as const, to: "laporan" as const };
    return avgPrice >= breakEven
      ? { label: "Layak Jual", color: "success" as const, to: "jual" as const }
      : { label: "Tahan/Perbaiki", color: "warning" as const, to: "biaya" as const };
  })();

  const fmtRp = (n: number) => `Rp ${Math.round(n).toLocaleString("id-ID")}`;

  return (
    <Card
      variant="outlined"
      component={motion.div}
      whileTap={{ scale: 0.99 }}
      sx={{
        borderRadius: 4,
        minWidth: 320,
        scrollSnapAlign: "start",
        borderColor: "rgba(16,24,40,0.10)",
        background: "linear-gradient(135deg, rgba(255,255,255,0.92), rgba(255,255,255,0.72))",
      }}
    >
      <CardActionArea onClick={() => nav(`/seasons/${r.seasonId}?tab=laporan`)}>
        <CardContent>
          <Stack direction="row" spacing={1} sx={{ alignItems: "center" }}>
            <Box sx={{ flex: 1, minWidth: 0 }}>
              <Typography sx={{ fontWeight: 900 }} noWrap>
                {r.commodity} — {r.farmName}
              </Typography>
              <Typography variant="body2" color="text.secondary" noWrap>
                Mulai {r.startDate} • Status {r.status}
              </Typography>
            </Box>
            {incomplete ? <Chip size="small" label="Data belum lengkap" color="warning" /> : <Chip size="small" label={`${margin.toFixed(0)}%`} variant="outlined" />}
          </Stack>

          <Divider sx={{ my: 1.2 }} />

          {incomplete ? (
            <Stack direction="row" spacing={1} sx={{ flexWrap: "wrap", mb: 1 }}>
              {!hasHarvest ? (
                <Chip
                  size="small"
                  label="Isi Panen"
                  color="warning"
                  variant="outlined"
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    nav(`/seasons/${r.seasonId}?tab=panen`);
                  }}
                />
              ) : null}
              {!hasSale ? (
                <Chip
                  size="small"
                  label="Isi Jual"
                  color="warning"
                  variant="outlined"
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    nav(`/seasons/${r.seasonId}?tab=jual`);
                  }}
                />
              ) : null}
            </Stack>
          ) : null}

          {/* CTA cepat untuk bantu tindakan */}
          <Stack direction="row" spacing={1} sx={{ flexWrap: "wrap", mb: 1 }}>
            {!hasExpense ? (
              <Chip
                size="small"
                label="Tambah Biaya"
                variant="outlined"
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  nav(`/seasons/${r.seasonId}?tab=biaya`);
                }}
              />
            ) : (
              <Chip
                size="small"
                label="Lihat Biaya"
                variant="outlined"
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  nav(`/seasons/${r.seasonId}?tab=biaya`);
                }}
              />
            )}
            <Chip
              size="small"
              label="Lihat Detail"
              variant="outlined"
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                nav(`/seasons/${r.seasonId}?tab=laporan`);
              }}
            />
          </Stack>

          <Box sx={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 1 }}>
            <MetricTile icon={<TrendingUpRoundedIcon fontSize="small" />} label="Revenue" value={fmtRp(r.revenue)} tone="green" />
            <MetricTile icon={<ReceiptLongRoundedIcon fontSize="small" />} label="Biaya" value={fmtRp(r.cost)} tone="blue" />
            <MetricTile icon={<SavingsRoundedIcon fontSize="small" />} label="Profit" value={fmtRp(r.profit)} tone="orange" />
            <MetricTile icon={<InsightsRoundedIcon fontSize="small" />} label="Panen" value={`${r.harvestKg} kg`} />
          </Box>

          <Stack direction="row" spacing={1} sx={{ mt: 1, flexWrap: "wrap" }}>
            <Chip size="small" label={`HPP: ${sumRange.hpp ? `Rp ${sumRange.hpp.toLocaleString("id-ID")}/kg` : "—"}`} variant="outlined" />
            <Chip size="small" label={`Break-even: ${breakEven ? `Rp ${breakEven.toLocaleString("id-ID")}/kg` : "—"}`} variant="outlined" />
            <Chip
              size="small"
              label={`Saran: ${rec.label}`}
              color={rec.color}
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                nav(`/seasons/${r.seasonId}?tab=${rec.to}`);
              }}
            />
          </Stack>

          <Box sx={{ mt: 1.1 }}>
            <Typography variant="caption" color="text.secondary">
              Insight musim
            </Typography>
            <Stack spacing={0.4} sx={{ mt: 0.4 }}>
              {insights.map((it, idx) => (
                <Typography key={idx} variant="body2" color="text.secondary">
                  • {it.text}
                </Typography>
              ))}
            </Stack>
          </Box>

          <Box sx={{ mt: 1.1 }}>
            <Stack direction="row" spacing={1} sx={{ alignItems: "center" }}>
              <Typography variant="caption" color="text.secondary" sx={{ flex: 1 }}>
                Target revenue
              </Typography>
              <Chip
                size="small"
                label={targetRevenue > 0 ? `${Math.round(progress)}%` : "Set"}
                variant="outlined"
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  const raw = prompt("Set target revenue (Rp). Contoh: 50000000", targetRevenue ? String(targetRevenue) : "");
                  if (!raw) return;
                  const n = Number(raw.replace(/[^\d]/g, ""));
                  if (!isFinite(n) || n <= 0) return;
                  void setTargets({ targetRevenue: n });
                }}
              />
            </Stack>
            {targetRevenue > 0 ? <LinearProgress variant="determinate" value={progress} sx={{ mt: 0.6, height: 8, borderRadius: 99 }} /> : null}
          </Box>

          <Box sx={{ mt: 1.2 }}>
            {trend.length >= 2 ? showCharts ? <PriceChart title="Trend harga jual/kg" subtitle="Dari transaksi Jual" points={trend} /> : <Skeleton variant="rounded" height={150} /> : (
              <Typography variant="body2" color="text.secondary">
                Belum cukup data jual untuk grafik. Isi tab “Jual” agar grafik muncul.
              </Typography>
            )}
          </Box>
        </CardContent>
      </CardActionArea>
    </Card>
  );
}

export function ReportsPage() {
  const nav = useNavigate();
  const [period, setPeriod] = useState<"minggu" | "bulan" | "musim">("musim");
  const [showCharts, setShowCharts] = useState(false);
  const [snack, setSnack] = useState<string | null>(null);
  const [loadedAll, setLoadedAll] = useState(false);
  const txVersion = useSyncExternalStore(subscribe, getVersion, getVersion);
  const range = useMemo(() => getRange(period), [period]);
  const prevRange = useMemo(() => getPrevRange(period), [period]);

  // ensure demo data exists so report isn't empty
  useEffect(() => {
    (async () => {
      for (const s of mockSeasons) await seedMockIfEmpty(s.id, s.commodity);
      await ensureManySeasonsLoaded(mockSeasons.map((s) => s.id));
      setLoadedAll(true);
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // render chart setelah layout stabil (lebih smooth di HP / tunnel)
  useEffect(() => {
    const t = setTimeout(() => setShowCharts(true), 250);
    return () => clearTimeout(t);
  }, []);

  const summary = useMemo(() => getOverallSummaryRange(range), [txVersion, loadedAll, range]);
  const prevSummary = useMemo(() => getOverallSummaryRange(prevRange), [txVersion, loadedAll, prevRange]);
  const reports = useMemo(() => getSeasonReportsRange(range), [txVersion, loadedAll, range]);
  const fmtRp = (n: number) => `Rp ${Math.round(n).toLocaleString("id-ID")}`;

  const kpi = useMemo(() => {
    const revenue = summary.revenue;
    const cost = summary.cost;
    const profit = summary.profit;
    const margin = revenue > 0 ? (profit / revenue) * 100 : 0;
    const health = Math.max(0, Math.min(100, Math.round(50 + margin))); // purely for demo
    return { revenue, cost, profit, margin, health };
  }, [summary]);

  const overallInsights = useMemo(() => {
    const seasons = reports.map((r) => ({
      name: `${r.commodity} — ${r.farmName}`,
      summary: { revenue: r.revenue, cost: r.cost, profit: r.profit, harvestKg: r.harvestKg },
    }));
    return buildOverallInsights({ seasons });
  }, [reports]);

  const deltaInsights = useMemo(() => {
    if (period === "musim") return [];
    const label = period === "minggu" ? "minggu" : "bulan";
    return buildDeltaInsights({
      periodLabel: label,
      current: { revenue: summary.revenue, cost: summary.cost, profit: summary.profit },
      prev: { revenue: prevSummary.revenue, cost: prevSummary.cost, profit: prevSummary.profit },
    });
  }, [period, summary, prevSummary]);

  const costBreakdown = useMemo(() => {
    // gabungkan breakdown semua musim dalam periode
    const map = new Map<string, number>();
    for (const s of mockSeasons) {
      const items = expenseBreakdownRange(s.id, range);
      for (const it of items) map.set(it.category, (map.get(it.category) ?? 0) + it.amountRp);
    }
    return Array.from(map.entries())
      .map(([category, amountRp]) => ({ category, amountRp }))
      .sort((a, b) => b.amountRp - a.amountRp);
  }, [range, txVersion, loadedAll]);
  const prevCostBreakdown = useMemo(() => {
    const map = new Map<string, number>();
    for (const s of mockSeasons) {
      const items = expenseBreakdownRange(s.id, prevRange);
      for (const it of items) map.set(it.category, (map.get(it.category) ?? 0) + it.amountRp);
    }
    return Array.from(map.entries())
      .map(([category, amountRp]) => ({ category, amountRp }))
      .sort((a, b) => b.amountRp - a.amountRp);
  }, [prevRange, txVersion, loadedAll]);

  const costDriverInsights = useMemo(() => buildCostDriverInsights({ totalCost: summary.cost, breakdown: costBreakdown }), [summary.cost, costBreakdown]);
  const costDelta = useMemo(() => buildCostDeltaByCategory({ current: costBreakdown, prev: prevCostBreakdown }), [costBreakdown, prevCostBreakdown]);

  return (
    <AppShell title="Laporan">
      <Stack spacing={1.6} component={motion.div} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.25 }}>
        {!loadedAll ? (
          <Card variant="outlined" sx={{ borderRadius: 4 }}>
            <CardContent>
              <Typography sx={{ fontWeight: 900 }}>Memuat data…</Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
                Menyiapkan laporan (offline-first).
              </Typography>
              <Skeleton variant="rounded" height={14} sx={{ mt: 1.2 }} />
            </CardContent>
          </Card>
        ) : null}

        {/* Hero ringkasan */}
        <Card
          sx={{
            borderRadius: 4,
            overflow: "hidden",
            border: "1px solid rgba(16,24,40,0.10)",
            background: "linear-gradient(135deg, rgba(46,125,50,0.14), rgba(21,101,192,0.12))",
            position: "relative",
          }}
          component={motion.div}
          whileHover={{ y: -2 }}
          transition={{ type: "spring", stiffness: 260, damping: 20 }}
        >
          <Box
            component={motion.div}
            animate={{ x: [0, 10, 0], y: [0, -10, 0] }}
            transition={{ duration: 9, repeat: Infinity, ease: "easeInOut" }}
            sx={{
              position: "absolute",
              width: 260,
              height: 260,
              borderRadius: "50%",
              right: -120,
              top: -150,
              background: "radial-gradient(circle at 30% 30%, rgba(255,255,255,0.55), rgba(255,255,255,0) 70%)",
              pointerEvents: "none",
            }}
          />
          <CardContent sx={{ position: "relative" }}>
            <SectionHeader
              title="Ringkasan Keuangan"
              subtitle="Total semua lahan — cepat dibaca"
            />

            <Divider sx={{ my: 1.4 }} />

            <Box sx={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 1 }}>
              <MetricTile icon={<TrendingUpRoundedIcon fontSize="small" />} label="Revenue" value={fmtRp(kpi.revenue)} tone="green" />
              <MetricTile icon={<ReceiptLongRoundedIcon fontSize="small" />} label="Biaya" value={fmtRp(kpi.cost)} tone="blue" />
              <MetricTile icon={<SavingsRoundedIcon fontSize="small" />} label="Profit" value={fmtRp(kpi.profit)} tone="orange" />
              <MetricTile icon={<InsightsRoundedIcon fontSize="small" />} label="Margin" value={`${kpi.margin.toFixed(1)}%`} />
            </Box>

            <Box sx={{ mt: 1.3 }}>
              <Typography variant="caption" color="text.secondary">
                Indeks kesehatan usaha tani: {kpi.health}/100
              </Typography>
              <LinearProgress value={kpi.health} variant="determinate" sx={{ mt: 0.6, height: 10, borderRadius: 99 }} />
            </Box>

            <Divider sx={{ my: 1.4 }} />
            <SectionHeader title="Insight cepat" subtitle="Ringkas, langsung tindakan" />
            <Stack spacing={0.6} sx={{ mt: 1 }}>
              {overallInsights.map((it, idx) => (
                <Typography key={idx} variant="body2">
                  • {it.text}
                </Typography>
              ))}
            </Stack>

            <Divider sx={{ my: 1.2 }} />
            <SectionHeader title="Profit driver (biaya utama)" subtitle="Top 3 kategori biaya pada periode ini" />
            <Stack spacing={0.6} sx={{ mt: 1 }}>
              {costDriverInsights.map((it, idx) => (
                <Typography key={idx} variant="body2">
                  • {it.text}
                </Typography>
              ))}
            </Stack>

            {deltaInsights.length ? (
              <>
                <Divider sx={{ my: 1.2 }} />
                <SectionHeader title="Perubahan vs periode sebelumnya" subtitle={`Perbandingan ${period}`} />
                <Stack spacing={0.6} sx={{ mt: 1 }}>
                  {deltaInsights.map((it, idx) => (
                    <Typography key={idx} variant="body2">
                      • {it.text}
                    </Typography>
                  ))}
                </Stack>

                <Divider sx={{ my: 1.2 }} />
                <SectionHeader title="Biaya naik/turun (per kategori)" subtitle="Top perubahan biaya dibanding periode sebelumnya" />
                <Stack spacing={0.6} sx={{ mt: 1 }}>
                  {costDelta.slice(0, 5).map((r, idx) => (
                    <Typography key={idx} variant="body2">
                      • {r.category}: {r.delta >= 0 ? "naik" : "turun"} Rp {Math.abs(Math.round(r.delta)).toLocaleString("id-ID")}
                      {r.pct !== null ? ` (${Math.abs(r.pct).toFixed(0)}%)` : ""}
                    </Typography>
                  ))}
                </Stack>
              </>
            ) : null}
          </CardContent>
        </Card>

        {/* Periode */}
        <Card variant="outlined" sx={{ borderRadius: 4 }}>
          <CardContent sx={{ pb: 1.2 }}>
            <SectionHeader
              title="Periode laporan"
              subtitle="Pilih periode tampilan ringkasan"
              action={
                <Button
                  size="small"
                  onClick={() => window.open(`/reports/print?period=${period}`, "_blank", "noopener,noreferrer")}
                >
                  Export PDF
                </Button>
              }
            />
            <Tabs
              value={period}
              onChange={(_, v) => setPeriod(v)}
              variant="fullWidth"
              sx={{ "& .MuiTab-root": { fontWeight: 900 }, "& .MuiTabs-indicator": { height: 3, borderRadius: 99 } }}
            >
              <Tab value="minggu" label="Minggu" />
              <Tab value="bulan" label="Bulan" />
              <Tab value="musim" label="Musim" />
            </Tabs>
            <Typography variant="body2" color="text.secondary" sx={{ mt: 0.8 }}>
              Untuk petani, mode “Musim” paling mudah dipahami (mengikuti siklus tanam).
            </Typography>
          </CardContent>
        </Card>

        {/* Insight singkat */}
        <Card
          sx={{
            borderRadius: 4,
            border: "1px solid rgba(16,24,40,0.10)",
            background: "linear-gradient(135deg, rgba(255,255,255,0.92), rgba(46,125,50,0.06))",
          }}
        >
          <CardContent>
            <SectionHeader
              title="Cara cepat membaca laporan"
              subtitle="3 hal paling penting"
              action={<Chip size="small" label="Mudah" color="success" />}
            />
            <Stack spacing={0.6} sx={{ mt: 1 }}>
              <Typography variant="body2">
                • <b>Profit</b> = Revenue − Biaya (indikator kesehatan usaha).
              </Typography>
              <Typography variant="body2">
                • Isi <b>Jual</b> rutin supaya trend harga & ringkasan WA akurat.
              </Typography>
              <Typography variant="body2">
                • Isi <b>Panen</b> supaya HPP/kg terbaca (kontrol biaya).
              </Typography>
            </Stack>
          </CardContent>
        </Card>

        {/* Ringkasan per Musim */}
        <SectionHeader
          title="Ringkasan per Musim"
          subtitle="Swipe untuk lihat musim lain"
          action={
            <Button size="small" endIcon={<ArrowForwardRoundedIcon />} onClick={() => nav("/farms")}>
              Lahan
            </Button>
          }
        />

        <Box
          sx={{
            display: "flex",
            gap: 1.2,
            overflowX: "auto",
            pb: 0.5,
            scrollSnapType: "x mandatory",
            "&::-webkit-scrollbar": { height: 6 },
            "&::-webkit-scrollbar-thumb": { background: "rgba(16,24,40,0.12)", borderRadius: 99 },
          }}
        >
          {reports.map((r) => (
            <SeasonReportCard key={r.seasonId} r={r} range={range} showCharts={showCharts} />
          ))}
        </Box>

        <Button
          variant="contained"
          startIcon={<WhatsAppIcon />}
          onClick={() => {
            const periodLabel = period === "minggu" ? "Minggu" : period === "bulan" ? "Bulan" : "Musim";
            const seasons = reports
              .slice()
              .sort((a, b) => b.profit - a.profit)
              .map((r) => {
                const snap = getSeasonSnapshot(r.seasonId);
                const txsInRange = snap.txs.filter((t) => t.date >= range.start && t.date <= range.end);
                const incomplete = !txsInRange.some((t) => t.type === "harvest") || !txsInRange.some((t) => t.type === "sale");
                const sum = summarizeSeasonRange(r.seasonId, range);
                return {
                  commodity: r.commodity,
                  farmName: r.farmName,
                  revenue: r.revenue,
                  cost: r.cost,
                  profit: r.profit,
                  harvestKg: r.harvestKg,
                  hpp: sum.hpp,
                  incomplete,
                };
              });

            const msg = buildWhatsAppSummary({ periodLabel, overall: summary, seasons });

            // copy dulu biar user bisa paste kalau WA di browser blok
            navigator.clipboard?.writeText(msg).then(
              () => setSnack("Ringkasan disalin. Membuka WhatsApp…"),
              () => setSnack("Membuka WhatsApp…"),
            );

            const url = `https://wa.me/?text=${encodeURIComponent(msg)}`;
            window.open(url, "_blank", "noopener,noreferrer");
          }}
        >
          Kirim ringkasan {period} ke WhatsApp
        </Button>
      </Stack>

      <Snackbar open={!!snack} autoHideDuration={1800} onClose={() => setSnack(null)} message={snack ?? ""} />
    </AppShell>
  );
}
