import {
  Avatar,
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  Divider,
  MenuItem,
  Stack,
  ToggleButton,
  ToggleButtonGroup,
  TextField,
  Typography,
  Skeleton,
} from "@mui/material";
import AgricultureRoundedIcon from "@mui/icons-material/AgricultureRounded";
import TipsAndUpdatesRoundedIcon from "@mui/icons-material/TipsAndUpdatesRounded";
import TuneRoundedIcon from "@mui/icons-material/TuneRounded";
import WbSunnyRoundedIcon from "@mui/icons-material/WbSunnyRounded";
import WaterDropRoundedIcon from "@mui/icons-material/WaterDropRounded";
import LocalOfferRoundedIcon from "@mui/icons-material/LocalOfferRounded";
import { motion } from "framer-motion";
import React, { Suspense, useEffect, useMemo, useState } from "react";
import { AppShell } from "../layout/AppShell";
import { commodities, makeForecast, recommendCommodities, regions, type Commodity, type Region } from "../state/priceForecast";
import { BottomSheet } from "../components/BottomSheet";
import { PriceSparkline } from "../components/PriceSparkline";
import { mockFarms, mockSeasons } from "../state/mockData";
import { getRange } from "../state/reportPeriod";
import { seedMockIfEmpty, summarizeSeasonRange } from "../state/txStore";
import { useSeasonAdjustments } from "../state/seasonAdjustmentsStore";
import { calcBreakEvenPerKg } from "../state/breakeven";

const LazyForecastChart = React.lazy(async () => {
  const mod = await import("../components/ForecastChart");
  return { default: mod.ForecastChart };
});

function fmtRp(n: number) {
  return `Rp ${Math.round(n).toLocaleString("id-ID")}`;
}

function recommendationText(trendPct: number, conf: string, commodity: string) {
  void conf; // placeholder: bisa dipakai untuk variasi pesan di iterasi berikutnya
  if (trendPct >= 12) {
    return `Harga ${commodity} diprediksi naik cukup kuat. Pertimbangkan jual bertahap (jangan habiskan sekali jual) untuk ambil kenaikan.`;
  }
  if (trendPct >= 4) {
    return `Harga ${commodity} cenderung naik. Pantau harga harian, jual saat puncak lokal (biasanya setelah ada kenaikan 2–3 hari).`;
  }
  if (trendPct <= -8) {
    return `Harga ${commodity} diprediksi melemah. Jika stok memungkinkan, tunda jual dan fokus efisiensi biaya (HPP).`;
  }
  return `Harga ${commodity} relatif stabil. Fokus ke kualitas & konsistensi supply untuk dapat harga lebih baik.`;
}

export function PriceForecastPage() {
  const [region, setRegion] = useState<Region>("Nasional");
  const [commodity, setCommodity] = useState<Commodity>("Cabai");
  const [horizon, setHorizon] = useState<"1m" | "3m" | "6m">("3m");
  const [showChart, setShowChart] = useState(false);
  const [openFilter, setOpenFilter] = useState(false);
  const [seasonId, setSeasonId] = useState<string>(mockSeasons[0]?.id ?? "season-1");
  const { adj } = useSeasonAdjustments(seasonId);

  const { historyWeeks, forecastWeeks } = useMemo(() => {
    if (horizon === "1m") return { historyWeeks: 8, forecastWeeks: 4 };
    if (horizon === "3m") return { historyWeeks: 12, forecastWeeks: 12 };
    return { historyWeeks: 16, forecastWeeks: 24 };
  }, [horizon]);

  const forecast = useMemo(
    () => makeForecast({ commodity, region, historyWeeks, forecastWeeks, seed: 42 }),
    [commodity, region, historyWeeks, forecastWeeks],
  );

  const topRecs = useMemo(() => recommendCommodities({ region, seed: 42 }), [region]);

  const priceMin = useMemo(() => Math.min(...forecast.bandLow.map((x) => x.value)), [forecast.bandLow]);
  const priceMax = useMemo(() => Math.max(...forecast.bandHigh.map((x) => x.value)), [forecast.bandHigh]);

  const trendColor =
    forecast.meta.trendPct >= 0 ? "success" : "warning";

  const deltaRp = useMemo(() => forecast.meta.next - forecast.meta.current, [forecast.meta.next, forecast.meta.current]);
  const deltaColor = deltaRp >= 0 ? "success" : "warning";

  const sparkPoints = useMemo(() => {
    const all = [...forecast.history.slice(-10), ...forecast.forecast.slice(0, 6)];
    return all.map((p) => ({ label: p.label, value: p.value }));
  }, [forecast.history, forecast.forecast]);

  const horizonLabel = horizon === "1m" ? "1 bulan" : horizon === "3m" ? "3 bulan" : "6 bulan";

  // render chart setelah UI stabil (lebih smooth)
  useEffect(() => {
    const t = setTimeout(() => setShowChart(true), 220);
    return () => clearTimeout(t);
  }, []);

  // Seed demo transaksi musim agar break-even bisa muncul (offline-first)
  useEffect(() => {
    const s = mockSeasons.find((x) => x.id === seasonId);
    if (!s) return;
    void seedMockIfEmpty(s.id, s.commodity);
  }, [seasonId]);

  const selectedSeason = useMemo(() => mockSeasons.find((s) => s.id === seasonId) ?? mockSeasons[0], [seasonId]);
  const selectedFarm = useMemo(() => mockFarms.find((f) => f.id === selectedSeason.farmId), [selectedSeason.farmId]);
  const seasonRange = useMemo(() => getRange("musim"), []);
  const seasonSum = useMemo(() => summarizeSeasonRange(seasonId, seasonRange), [seasonId, seasonRange]);
  const breakEven = useMemo(
    () =>
      calcBreakEvenPerKg({
        hpp: seasonSum.hpp,
        harvestKg: seasonSum.harvestKg,
        transportRp: adj.transportRp ?? 0,
        postHarvestRp: adj.postHarvestRp ?? 0,
      }),
    [seasonSum.hpp, seasonSum.harvestKg, adj.transportRp, adj.postHarvestRp],
  );

  const marketRec = useMemo(() => {
    if (!breakEven) {
      return {
        tone: "info" as const,
        title: "Hubungkan ke musim (opsional)",
        desc: "Pilih musim supaya AgriFlow bisa bandingkan harga pasar dengan break-even (biaya produksi).",
        cta: "Isi Panen/Jual",
        to: `/seasons/${seasonId}?tab=panen`,
      };
    }
    const m = forecast.meta.next; // pakai prediksi akhir horizon
    const diff = m - breakEven;
    const pct = (diff / breakEven) * 100;
    if (pct >= 15) {
      return {
        tone: "success" as const,
        title: "Momentum bagus",
        desc: `Prediksi (${fmtRp(m)}/kg) sekitar +${pct.toFixed(0)}% di atas break-even (${fmtRp(breakEven)}/kg). Saran: jual bertahap.`,
        cta: "Catat Jual",
        to: `/seasons/${seasonId}?tab=jual`,
      };
    }
    if (pct >= 5) {
      return {
        tone: "info" as const,
        title: "Cukup aman",
        desc: `Prediksi (${fmtRp(m)}/kg) di atas break-even (${fmtRp(breakEven)}/kg). Saran: jual normal, tetap catat harga.`,
        cta: "Buka Jual",
        to: `/seasons/${seasonId}?tab=jual`,
      };
    }
    if (pct >= -5) {
      return {
        tone: "warning" as const,
        title: "Margin tipis",
        desc: `Prediksi (${fmtRp(m)}/kg) mendekati break-even (${fmtRp(breakEven)}/kg). Saran: cari pembeli lebih baik / tekan biaya.`,
        cta: "Cek Biaya",
        to: `/seasons/${seasonId}?tab=biaya`,
      };
    }
    return {
      tone: "warning" as const,
      title: "Waspada rugi",
      desc: `Prediksi (${fmtRp(m)}/kg) di bawah break-even (${fmtRp(breakEven)}/kg). Saran: tunda jual jika bisa, atau perbaiki biaya & channel pembeli.`,
      cta: "Perbaiki Biaya",
      to: `/seasons/${seasonId}?tab=biaya`,
    };
  }, [breakEven, forecast.meta.next, seasonId]);

  return (
    <AppShell title="Prediksi Harga">
      <Stack spacing={1.6} component={motion.div} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.25 }}>
        {/* Hero */}
        <Card
          sx={{
            borderRadius: 4,
            overflow: "hidden",
            border: "1px solid rgba(16,24,40,0.10)",
            background:
              "linear-gradient(135deg, rgba(46,125,50,0.22) 0%, rgba(251,192,45,0.18) 50%, rgba(21,101,192,0.10) 100%)",
            position: "relative",
            "&::before": {
              content: '""',
              position: "absolute",
              inset: 0,
              background:
                "radial-gradient(600px 220px at 18% 20%, rgba(255,255,255,0.55), rgba(255,255,255,0) 60%), radial-gradient(520px 240px at 88% 25%, rgba(255,255,255,0.35), rgba(255,255,255,0) 65%)",
              pointerEvents: "none",
            },
          }}
          component={motion.div}
          whileHover={{ y: -2 }}
          transition={{ type: "spring", stiffness: 260, damping: 20 }}
        >
          <Box
            component={motion.div}
            animate={{ x: [0, 10, 0], y: [0, -8, 0] }}
            transition={{ duration: 10, repeat: Infinity, ease: "easeInOut" }}
            sx={{
              position: "absolute",
              width: 260,
              height: 260,
              borderRadius: "50%",
              left: -120,
              bottom: -150,
              background: "radial-gradient(circle at 30% 30%, rgba(46,125,50,0.35), rgba(46,125,50,0) 65%)",
              pointerEvents: "none",
            }}
          />
          <CardContent>
            <Stack spacing={1}>
              <Stack direction="row" spacing={1} sx={{ alignItems: "center" }}>
                <Avatar
                  sx={{
                    bgcolor: "rgba(255,255,255,0.65)",
                    color: "primary.main",
                    border: "1px solid rgba(16,24,40,0.08)",
                    width: 44,
                    height: 44,
                  }}
                >
                  <AgricultureRoundedIcon />
                </Avatar>
                <Box sx={{ flex: 1, minWidth: 0 }}>
                  <Typography sx={{ fontWeight: 900 }} noWrap>
                    Harga {commodity} • {region}
                  </Typography>
                  <Typography variant="body2" color="text.secondary" noWrap>
                    Horizon: {horizonLabel} • Update: hari ini
                  </Typography>
                </Box>
                <Button size="small" variant="outlined" startIcon={<TuneRoundedIcon />} onClick={() => setOpenFilter(true)}>
                  Filter
                </Button>
              </Stack>

              <Box sx={{ display: "grid", gridTemplateColumns: "1.1fr 1fr", gap: 1, alignItems: "center" }}>
                <Box>
                  <Typography variant="body2" color="text.secondary">
                    Harga sekarang
                  </Typography>
                  <Typography sx={{ fontWeight: 900, fontSize: 26, lineHeight: 1.15 }}>
                    {fmtRp(forecast.meta.current)}
                    <Typography component="span" sx={{ fontWeight: 800, fontSize: 14, ml: 0.6, opacity: 0.85 }}>
                      /kg
                    </Typography>
                  </Typography>
                  <Stack direction="row" spacing={1} sx={{ mt: 0.8, flexWrap: "wrap" }}>
                    <Chip size="small" label={`${forecast.meta.trendPct >= 0 ? "+" : ""}${forecast.meta.trendPct.toFixed(1)}%`} color={trendColor as any} />
                    <Chip size="small" label={`${deltaRp >= 0 ? "+" : "-"}${fmtRp(Math.abs(deltaRp))}`} color={deltaColor as any} variant="outlined" />
                    <Chip size="small" label={`Conf: ${forecast.meta.conf}`} variant="outlined" />
                  </Stack>
                </Box>
                <Box
                  sx={{
                    opacity: 0.98,
                    borderRadius: 4,
                    border: "1px solid rgba(16,24,40,0.08)",
                    bgcolor: "rgba(255,255,255,0.55)",
                    p: 1,
                  }}
                >
                  <Typography variant="caption" color="text.secondary">
                    Tren singkat
                  </Typography>
                  <PriceSparkline points={sparkPoints} />
                </Box>
              </Box>

              {/* Aksi cepat biar terasa “agritech” */}
              <Stack direction="row" spacing={1} sx={{ flexWrap: "wrap" }}>
                <Chip icon={<WbSunnyRoundedIcon />} label="Cuaca (soon)" variant="outlined" />
                <Chip icon={<WaterDropRoundedIcon />} label="Kualitas (soon)" variant="outlined" />
                <Chip icon={<LocalOfferRoundedIcon />} label="Saran jual" color={trendColor as any} />
              </Stack>
            </Stack>
          </CardContent>
        </Card>

        {/* Hubungan market vs musim (break-even) */}
        <Card
          sx={{
            borderRadius: 4,
            border: "1px solid rgba(16,24,40,0.10)",
            background:
              marketRec.tone === "success"
                ? "linear-gradient(135deg, rgba(46,125,50,0.12), rgba(255,255,255,0.9))"
                : marketRec.tone === "warning"
                  ? "linear-gradient(135deg, rgba(237,108,2,0.14), rgba(255,255,255,0.9))"
                  : "linear-gradient(135deg, rgba(21,101,192,0.10), rgba(255,255,255,0.92))",
          }}
        >
          <CardContent>
            <Stack direction="row" spacing={1} sx={{ alignItems: "center", flexWrap: "wrap" }}>
              <Typography sx={{ fontWeight: 900, flex: 1 }}>Harga pasar vs Break-even</Typography>
              <Chip
                size="small"
                label={marketRec.tone === "success" ? "Layak jual" : marketRec.tone === "warning" ? "Perhatian" : "Info"}
                color={marketRec.tone === "success" ? "success" : marketRec.tone === "warning" ? "warning" : "info"}
              />
            </Stack>

            <Typography variant="body2" color="text.secondary" sx={{ mt: 0.6 }}>
              {marketRec.desc}
            </Typography>

            <Stack direction="row" spacing={1} sx={{ mt: 1.1, flexWrap: "wrap", alignItems: "center" }}>
              <Chip size="small" label={`Musim: ${selectedSeason.commodity} — ${selectedFarm?.name ?? "Lahan"}`} variant="outlined" />
              <Chip size="small" label={`Break-even: ${breakEven ? `${fmtRp(breakEven)}/kg` : "—"}`} variant="outlined" />
              <Chip size="small" label={`HPP: ${seasonSum.hpp ? `${fmtRp(seasonSum.hpp)}/kg` : "—"}`} variant="outlined" />
              <Box sx={{ flex: 1 }} />
              <Button size="small" variant="contained" onClick={() => window.open(marketRec.to, "_self")}>
                {marketRec.cta}
              </Button>
            </Stack>
          </CardContent>
        </Card>

        {/* Info singkat */}
        <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr" }, gap: 1.2 }}>
          <Card
            sx={{
              borderRadius: 4,
              border: "1px solid rgba(16,24,40,0.10)",
              background: "linear-gradient(135deg, rgba(255,255,255,0.92), rgba(251,192,45,0.10))",
            }}
          >
            <CardContent>
              <Typography variant="body2" color="text.secondary">
                Prediksi akhir periode
              </Typography>
              <Typography sx={{ fontWeight: 900, fontSize: 18 }}>{fmtRp(forecast.meta.next)}/kg</Typography>
              <Typography variant="caption" color="text.secondary" sx={{ display: "block", mt: 0.6 }}>
                Perubahan vs sekarang: {deltaRp >= 0 ? "+" : "-"}
                {fmtRp(Math.abs(deltaRp))}
              </Typography>
            </CardContent>
          </Card>
          <Card
            sx={{
              borderRadius: 4,
              border: "1px solid rgba(16,24,40,0.10)",
              background: "linear-gradient(135deg, rgba(255,255,255,0.92), rgba(21,101,192,0.08))",
            }}
          >
            <CardContent>
              <Typography variant="body2" color="text.secondary">
                Range prediksi (band)
              </Typography>
              <Typography sx={{ fontWeight: 900, fontSize: 18 }}>
                {fmtRp(priceMin)} – {fmtRp(priceMax)}
              </Typography>
              <Typography variant="caption" color="text.secondary" sx={{ display: "block", mt: 0.6 }}>
                Gunakan untuk estimasi risiko (bukan angka pasti).
              </Typography>
            </CardContent>
          </Card>
        </Box>

        {/* Chart */}
        <Card variant="outlined" sx={{ borderRadius: 4 }}>
          <CardContent>
            {showChart ? (
              <Suspense fallback={<Skeleton variant="rounded" height={170} />}>
                <LazyForecastChart
                  title={`Trend harga ${commodity} (${region})`}
                  subtitle="Kiri: histori • Kanan: prediksi + rentang (confidence band)"
                  history={forecast.history}
                  forecast={forecast.forecast}
                  bandLow={forecast.bandLow}
                  bandHigh={forecast.bandHigh}
                />
              </Suspense>
            ) : (
              <>
                <Typography sx={{ fontWeight: 900 }}>Trend harga {commodity} ({region})</Typography>
                <Typography variant="body2" color="text.secondary" sx={{ mt: 0.25 }}>
                  Memuat grafik…
                </Typography>
                <Skeleton variant="rounded" height={170} sx={{ mt: 1 }} />
              </>
            )}
          </CardContent>
        </Card>

        {/* Recommendation */}
        <Card
          sx={{
            borderRadius: 4,
            border: "1px solid rgba(16,24,40,0.10)",
            background: "linear-gradient(135deg, rgba(255,255,255,0.92), rgba(46,125,50,0.06))",
          }}
        >
          <CardContent>
            <Stack direction="row" spacing={1} sx={{ alignItems: "center" }}>
              <Avatar sx={{ bgcolor: "rgba(46,125,50,0.12)", color: "primary.main" }}>
                <TipsAndUpdatesRoundedIcon />
              </Avatar>
              <Box sx={{ flex: 1 }}>
                <Typography sx={{ fontWeight: 900 }}>Rekomendasi</Typography>
                <Typography variant="body2" color="text.secondary">
                  {recommendationText(forecast.meta.trendPct, forecast.meta.conf, commodity)}
                </Typography>
              </Box>
            </Stack>

            <Divider sx={{ my: 1.4 }} />

            <Typography sx={{ fontWeight: 900, mb: 0.8 }}>Komoditas potensial di wilayah ini</Typography>
            <Stack direction="row" spacing={1} sx={{ flexWrap: "wrap" }}>
              {topRecs.map((r) => (
                <Chip
                  key={r.commodity}
                  label={`${r.commodity} • ${r.trendPct >= 0 ? "+" : ""}${r.trendPct.toFixed(1)}% • ${r.conf}`}
                  color={r.score >= 7 ? "success" : r.score >= 2 ? "warning" : "default"}
                  variant={r.score >= 7 ? "filled" : "outlined"}
                />
              ))}
            </Stack>

            <Typography variant="caption" color="text.secondary" sx={{ display: "block", mt: 1.2 }}>
              Catatan: Rekomendasi sebaiknya mengacu ke data pasar resmi/mitra + faktor cuaca & uji tanah.
            </Typography>
          </CardContent>
        </Card>

        <BottomSheet
          open={openFilter}
          onClose={() => setOpenFilter(false)}
          title="Filter Harga"
          subtitle="Pilih wilayah, komoditas, dan horizon prediksi"
        >
          <Stack spacing={1.2}>
            <TextField
              select
              size="small"
              label="Musim (opsional)"
              value={seasonId}
              onChange={(e) => {
                const id = e.target.value;
                setSeasonId(id);
                const s = mockSeasons.find((x) => x.id === id);
                if (s) setCommodity(s.commodity);
              }}
              fullWidth
            >
              {mockSeasons.map((s) => {
                const farm = mockFarms.find((f) => f.id === s.farmId);
                return (
                  <MenuItem key={s.id} value={s.id}>
                    {s.commodity} — {farm?.name ?? "Lahan"}
                  </MenuItem>
                );
              })}
            </TextField>

            <TextField select size="small" label="Wilayah" value={region} onChange={(e) => setRegion(e.target.value as Region)} fullWidth>
              {regions.map((r) => (
                <MenuItem key={r} value={r}>
                  {r}
                </MenuItem>
              ))}
            </TextField>
            <TextField select size="small" label="Komoditas" value={commodity} onChange={(e) => setCommodity(e.target.value as Commodity)} fullWidth>
              {commodities.map((c) => (
                <MenuItem key={c} value={c}>
                  {c}
                </MenuItem>
              ))}
            </TextField>

            <Stack spacing={0.6}>
              <Typography variant="body2" color="text.secondary">
                Horizon
              </Typography>
              <ToggleButtonGroup
                exclusive
                value={horizon}
                onChange={(_, v) => v && setHorizon(v)}
                fullWidth
                size="small"
              >
                <ToggleButton value="1m">1 bulan</ToggleButton>
                <ToggleButton value="3m">3 bulan</ToggleButton>
                <ToggleButton value="6m">6 bulan</ToggleButton>
              </ToggleButtonGroup>
            </Stack>

            <Button variant="contained" onClick={() => setOpenFilter(false)}>
              Terapkan
            </Button>
          </Stack>
        </BottomSheet>
      </Stack>
    </AppShell>
  );
}
