import {
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  Divider,
  Fab,
  Stack,
  Snackbar,
  Tab,
  Tabs,
  Typography,
} from "@mui/material";
import ArrowBackRoundedIcon from "@mui/icons-material/ArrowBackRounded";
import AddRoundedIcon from "@mui/icons-material/AddRounded";
import { useEffect, useMemo, useState } from "react";
import { useNavigate, useParams, useSearchParams } from "react-router-dom";
import { AppShell } from "../layout/AppShell";
import { mockFarms, mockSeasons } from "../state/mockData";
import { BottomSheet } from "../components/BottomSheet";
import { TxForms, type TabKey as TxTabKey } from "../components/season/TxForms";
import { expenseBreakdownRange, getSeasonSnapshot, seedMockIfEmpty, summarizeSeasonRange, useSeasonTx, type Tx } from "../state/txStore";
import { TxCard } from "../components/season/TxCard";
import { getPrevRange, getRange, type ReportPeriod } from "../state/reportPeriod";
import { buildCostDeltaByCategory } from "../state/insights";
import { PriceChart } from "../components/PriceChart";
import { useSeasonAdjustments } from "../state/seasonAdjustmentsStore";
import { calcBreakEvenPerKg } from "../state/breakeven";

type TabKey = "biaya" | "aktivitas" | "panen" | "jual" | "laporan";

const tabOrder: TabKey[] = ["biaya", "aktivitas", "panen", "jual", "laporan"];

export function SeasonDetailPage() {
  const nav = useNavigate();
  const { seasonId } = useParams();
  const [sp] = useSearchParams();
  const initialTab = (sp.get("tab") as TabKey) || "biaya";
  const [tab, setTab] = useState<TabKey>(tabOrder.includes(initialTab) ? initialTab : "biaya");
  const [period, setPeriod] = useState<ReportPeriod>("musim");

  const season = mockSeasons.find((s) => s.id === seasonId) ?? mockSeasons[0];
  const farm = mockFarms.find((f) => f.id === season.farmId);

  const [openSheet, setOpenSheet] = useState(false);
  const [snack, setSnack] = useState<string | null>(null);
  const [biayaCat, setBiayaCat] = useState<string>("Semua");

  // seed demo data once (only if localStorage empty for this season)
  useEffect(() => {
    void seedMockIfEmpty(season.id, season.commodity);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [season.id]);

  const { txs } = useSeasonTx(season.id);
  const { adj, setAdj } = useSeasonAdjustments(season.id);
  const range = useMemo(() => getRange(period), [period]);
  const prevRange = useMemo(() => getPrevRange(period), [period]);
  const snap = getSeasonSnapshot(season.id);
  const txsInRange = useMemo(() => snap.txs.filter((t) => t.date >= range.start && t.date <= range.end), [snap.txs, range]);
  const sumRange = useMemo(() => summarizeSeasonRange(season.id, range), [season.id, range, txsInRange]);
  const prevSumRange = useMemo(() => summarizeSeasonRange(season.id, prevRange), [season.id, prevRange, txsInRange]);
  const costCur = useMemo(() => expenseBreakdownRange(season.id, range), [season.id, range, txsInRange]);
  const costPrev = useMemo(() => expenseBreakdownRange(season.id, prevRange), [season.id, prevRange, txsInRange]);
  const costDelta = useMemo(() => buildCostDeltaByCategory({ current: costCur, prev: costPrev }), [costCur, costPrev]);
  const hasHarvest = txsInRange.some((t) => t.type === "harvest");
  const hasSale = txsInRange.some((t) => t.type === "sale");
  const hasExpense = txsInRange.some((t) => t.type === "expense");

  const breakEven = useMemo(
    () =>
      calcBreakEvenPerKg({
        hpp: sumRange.hpp,
        harvestKg: sumRange.harvestKg,
        transportRp: adj.transportRp ?? 0,
        postHarvestRp: adj.postHarvestRp ?? 0,
      }),
    [sumRange.hpp, sumRange.harvestKg, adj.transportRp, adj.postHarvestRp],
  );

  const sellRec = useMemo(() => {
    if (!hasHarvest) {
      return { tone: "warning" as const, title: "Isi panen dulu", desc: "Break-even butuh data panen untuk hitung HPP/kg." };
    }
    if (!hasSale) {
      return { tone: "warning" as const, title: "Isi penjualan dulu", desc: "Rekomendasi jual/tahan butuh data Jual agar harga rata-rata terbaca." };
    }
    if (!breakEven || !sumRange.avgPrice) {
      return { tone: "info" as const, title: "Data belum cukup", desc: "Lengkapi input agar rekomendasi lebih akurat." };
    }
    const mPct = ((sumRange.avgPrice - breakEven) / breakEven) * 100;
    if (mPct >= 15) {
      return {
        tone: "success" as const,
        title: "Harga bagus",
        desc: "Saran: jual bertahap (pecah penjualan) untuk mengurangi risiko fluktuasi harga.",
      };
    }
    if (mPct >= 5) {
      return { tone: "info" as const, title: "Margin aman", desc: "Saran: jual normal, tetap catat harga per transaksi agar trend akurat." };
    }
    if (mPct >= -5) {
      return { tone: "warning" as const, title: "Margin tipis", desc: "Saran: tekan biaya (pupuk/obat/tenaga kerja) atau cari pembeli dengan harga lebih baik." };
    }
    return { tone: "warning" as const, title: "Berpotensi rugi", desc: "Saran: tunda jual jika memungkinkan, atau cari pembeli lain. Cek pos biaya terbesar & biaya tambahan." };
  }, [hasHarvest, hasSale, breakEven, sumRange.avgPrice]);

  const filtered = useMemo(() => {
    const by = (type: Tx["type"]) => txs.filter((t) => t.type === type);
    return {
      biaya: by("expense"),
      aktivitas: by("activity"),
      panen: by("harvest"),
      jual: by("sale"),
    };
  }, [txs]);

  const biayaCats = useMemo(() => {
    const items = filtered.biaya as any[];
    const cats = Array.from(new Set(items.map((x) => x.category).filter(Boolean)));
    return ["Semua", ...cats];
  }, [filtered.biaya]);

  const biayaFiltered = useMemo(() => {
    if (biayaCat === "Semua") return filtered.biaya;
    return (filtered.biaya as any[]).filter((t) => t.category === biayaCat);
  }, [filtered.biaya, biayaCat]);

  // Deep link filter: /seasons/:id?tab=biaya&cat=Pupuk
  useEffect(() => {
    const cat = sp.get("cat");
    const tabParam = sp.get("tab");
    if (tabParam === "biaya" && cat) setBiayaCat(cat);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [season.id, sp]);

  const biayaDailyPoints = useMemo(() => {
    const expenses = txsInRange.filter((t) => t.type === "expense") as any[];
    const map = new Map<string, number>();
    for (const e of expenses) map.set(e.date, (map.get(e.date) ?? 0) + (e.amountRp || 0));
    const dates = Array.from(map.keys()).sort();
    const last = dates.slice(Math.max(0, dates.length - 10));
    return last.map((d) => ({ label: d.slice(5), value: Math.round(map.get(d) ?? 0) }));
  }, [txsInRange]);

  const exportBiaya = () => {
    const title = `${season.commodity} — ${farm?.name ?? "Lahan"}`;
    const items = biayaFiltered as any[];
    const total = items.reduce((a, x) => a + (x.amountRp || 0), 0);
    const lines: string[] = [];
    lines.push(`AgriFlow — Rekap Biaya`);
    lines.push(title);
    lines.push(`Periode: ${period} (${range.start} s/d ${range.end})`);
    lines.push(`Kategori: ${biayaCat}`);
    lines.push("");
    lines.push(`Total biaya: Rp ${Math.round(total).toLocaleString("id-ID")}`);
    lines.push("");
    items.slice(0, 25).forEach((x, i) => {
      lines.push(`${i + 1}) ${x.date} • ${x.category} • Rp ${Math.round(x.amountRp).toLocaleString("id-ID")} • ${x.payment}${x.note ? ` • ${x.note}` : ""}`);
    });
    if (items.length > 25) lines.push(`…dan ${items.length - 25} item lainnya`);
    const msg = lines.join("\n");
    navigator.clipboard?.writeText(msg).then(
      () => setSnack("Rekap biaya disalin. Membuka WhatsApp…"),
      () => setSnack("Membuka WhatsApp…"),
    );
    window.open(`https://wa.me/?text=${encodeURIComponent(msg)}`, "_blank", "noopener,noreferrer");
  };

  const emptyText = useMemo(() => {
    if (tab === "biaya") return "Belum ada biaya. Tambahkan biaya pertama (mis. pupuk).";
    if (tab === "aktivitas") return "Belum ada aktivitas. Catat pemupukan/penyemprotan agar terbaca progresnya.";
    if (tab === "panen") return "Belum ada panen. Cabai biasanya panen bertahap—catat per hari.";
    if (tab === "jual") return "Belum ada penjualan. Catat harga/kg agar grafik harga lebih akurat.";
    return "";
  }, [tab]);

  return (
    <AppShell title="Musim">
      <Stack spacing={1.4}>
        <Button startIcon={<ArrowBackRoundedIcon />} onClick={() => nav(-1)} sx={{ alignSelf: "flex-start" }}>
          Kembali
        </Button>

        <Card
          sx={{
            borderRadius: 4,
            background: "linear-gradient(135deg, rgba(46,125,50,0.10), rgba(21,101,192,0.08))",
            border: "1px solid rgba(16,24,40,0.08)",
          }}
        >
          <CardContent>
            <Stack direction="row" spacing={1} sx={{ alignItems: "center" }}>
              <Box sx={{ flex: 1 }}>
                <Typography sx={{ fontWeight: 900 }}>
                  {season.commodity} — {farm?.name ?? "Lahan"}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Mulai {season.startDate} • Consent detail: {season.consentDetailToLeader ? "ON" : "OFF"}
                </Typography>
              </Box>
              <Chip size="small" color={season.status === "active" ? "success" : "default"} label={season.status === "active" ? "Aktif" : "Selesai"} />
            </Stack>
          </CardContent>
        </Card>

        <Tabs
          value={tab}
          onChange={(_, v) => setTab(v)}
          variant="scrollable"
          scrollButtons="auto"
          sx={{ "& .MuiTab-root": { fontWeight: 800 } }}
        >
          <Tab value="biaya" label="Biaya" />
          <Tab value="aktivitas" label="Aktivitas" />
          <Tab value="panen" label="Panen" />
          <Tab value="jual" label="Jual" />
          <Tab value="laporan" label="Laporan" />
        </Tabs>

        <Divider />

        {/* Content */}
        {tab !== "laporan" ? (
          <>
            {tab === "biaya" && filtered.biaya.length > 0 ? (
              <Card variant="outlined" sx={{ borderRadius: 4 }}>
                <CardContent>
                  <Typography sx={{ fontWeight: 900 }}>Biaya (periode)</Typography>
                  <Tabs
                    value={period}
                    onChange={(_, v) => setPeriod(v)}
                    variant="fullWidth"
                    sx={{ mt: 0.6, "& .MuiTab-root": { fontWeight: 900 }, "& .MuiTabs-indicator": { height: 3, borderRadius: 99 } }}
                  >
                    <Tab value="minggu" label="Minggu" />
                    <Tab value="bulan" label="Bulan" />
                    <Tab value="musim" label="Musim" />
                  </Tabs>
                  <Typography variant="caption" color="text.secondary" sx={{ display: "block", mt: 0.6 }}>
                    Range: {range.start} s/d {range.end}
                  </Typography>

                  <Stack direction="row" spacing={1} sx={{ mt: 1, flexWrap: "wrap", alignItems: "center" }}>
                    <Chip size="small" label={`Total: Rp ${sumRange.cost.toLocaleString("id-ID")}`} />
                    {period !== "musim" ? (
                      <Chip
                        size="small"
                        color={sumRange.cost - prevSumRange.cost <= 0 ? "success" : "warning"}
                        label={`${sumRange.cost - prevSumRange.cost >= 0 ? "+" : "-"}Rp ${Math.abs(sumRange.cost - prevSumRange.cost).toLocaleString("id-ID")} vs prev`}
                        variant="outlined"
                      />
                    ) : null}
                    <Box sx={{ flex: 1 }} />
                    <Button size="small" variant="outlined" onClick={exportBiaya}>
                      Export WA
                    </Button>
                  </Stack>

                  {biayaDailyPoints.length >= 2 ? (
                    <Box sx={{ mt: 1.1 }}>
                      <PriceChart title="Trend biaya/hari" subtitle="Dari input biaya (10 titik terakhir)" points={biayaDailyPoints} />
                    </Box>
                  ) : null}

                  <Divider sx={{ my: 1.2 }} />
                  <Typography sx={{ fontWeight: 900, fontSize: 14 }}>Filter kategori</Typography>
                  <Stack direction="row" spacing={1} sx={{ mt: 1, overflowX: "auto", pb: 0.5 }}>
                    {biayaCats.map((c) => (
                      <Chip
                        key={c}
                        label={c}
                        color={c === biayaCat ? "success" : "default"}
                        variant={c === biayaCat ? "filled" : "outlined"}
                        onClick={() => setBiayaCat(c)}
                      />
                    ))}
                  </Stack>
                </CardContent>
              </Card>
            ) : null}

            {(tab === "biaya" ? biayaFiltered : filtered[tab as Exclude<TabKey, "laporan">]).length === 0 ? (
              <Card variant="outlined" sx={{ borderRadius: 4 }}>
                <CardContent>
                  <Typography sx={{ fontWeight: 900 }}>Mulai dari sini</Typography>
                  <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
                    {emptyText}
                  </Typography>
                  <Button sx={{ mt: 1.2 }} variant="contained" onClick={() => setOpenSheet(true)}>
                    + Tambah {tab}
                  </Button>
                </CardContent>
              </Card>
            ) : (
              <Stack spacing={1.2}>
                {(tab === "biaya" ? biayaFiltered : filtered[tab as Exclude<TabKey, "laporan">]).map((t) => (
                  <TxCard key={t.id} tx={t} />
                ))}
              </Stack>
            )}
          </>
        ) : (
          <Stack spacing={1.2}>
            <Card variant="outlined" sx={{ borderRadius: 4 }}>
              <CardContent>
                <Typography sx={{ fontWeight: 900 }}>Laporan Musim</Typography>
                <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
                  Filter periode untuk melihat ringkasan yang lebih akurat.
                </Typography>
                <Divider sx={{ my: 1.2 }} />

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

                <Typography variant="caption" color="text.secondary" sx={{ display: "block", mt: 0.8 }}>
                  Range: {range.start} s/d {range.end}
                </Typography>

                <Divider sx={{ my: 1.2 }} />
                <Stack direction="row" spacing={1} sx={{ flexWrap: "wrap" }}>
                  <Chip label={`Biaya: Rp ${sumRange.cost.toLocaleString("id-ID")}`} />
                  <Chip label={`Panen: ${sumRange.harvestKg.toLocaleString("id-ID")} kg`} />
                  <Chip label={`Jual: Rp ${sumRange.revenue.toLocaleString("id-ID")}`} />
                </Stack>
                <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
                  HPP/kg:{" "}
                  <b>{sumRange.hpp ? `Rp ${sumRange.hpp.toLocaleString("id-ID")}` : "belum bisa dihitung (input panen dulu)"}</b>
                </Typography>

                <Typography variant="body2" color="text.secondary" sx={{ mt: 0.6 }}>
                  Break-even/kg (HPP + transport/pasca panen):{" "}
                  <b>{breakEven ? `Rp ${breakEven.toLocaleString("id-ID")}` : "—"}</b>
                </Typography>

                {breakEven && sumRange.avgPrice ? (
                  <Typography variant="body2" color="text.secondary" sx={{ mt: 0.4 }}>
                    Rata-rata harga jual: <b>Rp {sumRange.avgPrice.toLocaleString("id-ID")}/kg</b> —{" "}
                    {sumRange.avgPrice >= breakEven ? (
                      <b style={{ color: "#2E7D32" }}>di atas break-even</b>
                    ) : (
                      <b style={{ color: "#ED6C02" }}>di bawah break-even</b>
                    )}
                  </Typography>
                ) : null}

                <Card
                  variant="outlined"
                  sx={{
                    mt: 1.2,
                    borderRadius: 4,
                    borderColor: "rgba(16,24,40,0.10)",
                    background:
                      sellRec.tone === "success"
                        ? "linear-gradient(135deg, rgba(46,125,50,0.10), rgba(255,255,255,0.85))"
                        : sellRec.tone === "warning"
                          ? "linear-gradient(135deg, rgba(237,108,2,0.12), rgba(255,255,255,0.85))"
                          : "linear-gradient(135deg, rgba(21,101,192,0.08), rgba(255,255,255,0.85))",
                  }}
                >
                  <CardContent sx={{ py: 1.2 }}>
                    <Stack direction="row" spacing={1} sx={{ alignItems: "center" }}>
                      <Typography sx={{ fontWeight: 900, flex: 1 }}>{sellRec.title}</Typography>
                      <Chip
                        size="small"
                        label={sellRec.tone === "success" ? "Layak jual" : sellRec.tone === "warning" ? "Perhatian" : "Info"}
                        color={sellRec.tone === "success" ? "success" : sellRec.tone === "warning" ? "warning" : "info"}
                      />
                    </Stack>
                    <Typography variant="body2" color="text.secondary" sx={{ mt: 0.4 }}>
                      {sellRec.desc}
                    </Typography>
                    <Stack direction="row" spacing={1} sx={{ mt: 1.1, flexWrap: "wrap" }}>
                      <Button size="small" variant="contained" onClick={() => setTab("jual")}>
                        Buka Jual
                      </Button>
                      <Button
                        size="small"
                        variant="outlined"
                        onClick={() => nav(`/seasons/${season.id}?tab=biaya${costCur[0]?.category ? `&cat=${encodeURIComponent(costCur[0].category)}` : ""}`)}
                      >
                        Cek biaya utama
                      </Button>
                      <Button size="small" variant="outlined" onClick={() => setTab("biaya")}>
                        Lihat semua biaya
                      </Button>
                    </Stack>
                  </CardContent>
                </Card>

                <Stack direction="row" spacing={1} sx={{ mt: 1, flexWrap: "wrap" }}>
                  <Button
                    size="small"
                    variant="outlined"
                    onClick={() => {
                      const tr = prompt("Biaya transport total (Rp)", String(adj.transportRp ?? 0));
                      if (tr !== null) {
                        const n = Number(tr.replace(/[^\d]/g, "")) || 0;
                        void setAdj({ transportRp: n });
                      }
                      const ph = prompt("Biaya pasca panen total (Rp) (sortir/packing/karung)", String(adj.postHarvestRp ?? 0));
                      if (ph !== null) {
                        const n = Number(ph.replace(/[^\d]/g, "")) || 0;
                        void setAdj({ postHarvestRp: n });
                      }
                      setSnack("Biaya tambahan tersimpan ✓");
                    }}
                  >
                    Set biaya tambahan
                  </Button>
                  <Chip size="small" label={`Transport: Rp ${(adj.transportRp ?? 0).toLocaleString("id-ID")}`} variant="outlined" />
                  <Chip size="small" label={`Pasca panen: Rp ${(adj.postHarvestRp ?? 0).toLocaleString("id-ID")}`} variant="outlined" />
                </Stack>

                {!hasHarvest || !hasSale ? (
                  <Stack direction="row" spacing={1} sx={{ mt: 1.2, flexWrap: "wrap" }}>
                    {!hasExpense ? (
                      <Button size="small" variant="outlined" onClick={() => setTab("biaya")}>
                        Tambah Biaya
                      </Button>
                    ) : null}
                    {!hasHarvest ? (
                      <Button size="small" variant="contained" onClick={() => setTab("panen")}>
                        Isi Panen
                      </Button>
                    ) : null}
                    {!hasSale ? (
                      <Button size="small" variant="contained" onClick={() => setTab("jual")}>
                        Isi Jual
                      </Button>
                    ) : null}
                  </Stack>
                ) : null}

                <Divider sx={{ my: 1.2 }} />
                <Typography sx={{ fontWeight: 900 }}>Profit driver (biaya utama)</Typography>
                <Stack spacing={0.4} sx={{ mt: 0.8 }}>
                  {costCur.slice(0, 3).map((c) => (
                    <Button
                      key={c.category}
                      size="small"
                      sx={{ justifyContent: "flex-start", textTransform: "none", px: 0 }}
                      onClick={() => nav(`/seasons/${season.id}?tab=biaya&cat=${encodeURIComponent(c.category)}`)}
                    >
                      • {c.category}: Rp {Math.round(c.amountRp).toLocaleString("id-ID")} (lihat)
                    </Button>
                  ))}
                  {!costCur.length ? (
                    <Typography variant="body2" color="text.secondary">
                      • Belum ada biaya pada periode ini.
                    </Typography>
                  ) : null}
                </Stack>

                {period !== "musim" ? (
                  <>
                    <Divider sx={{ my: 1.2 }} />
                    <Typography sx={{ fontWeight: 900 }}>Biaya naik/turun (per kategori)</Typography>
                    <Stack spacing={0.4} sx={{ mt: 0.8 }}>
                      {costDelta.slice(0, 5).map((r) => (
                        <Typography key={r.category} variant="body2" color="text.secondary">
                          • {r.category}: {r.delta >= 0 ? "naik" : "turun"} Rp {Math.abs(Math.round(r.delta)).toLocaleString("id-ID")}
                          {r.pct !== null ? ` (${Math.abs(r.pct).toFixed(0)}%)` : ""}
                        </Typography>
                      ))}
                    </Stack>
                  </>
                ) : null}

                <Stack direction="row" spacing={1} sx={{ mt: 1.6, flexWrap: "wrap" }}>
                  <Button size="small" variant="outlined" onClick={() => nav("/reports")}>
                    Laporan global →
                  </Button>
                  <Button size="small" variant="outlined" onClick={() => window.open(`/reports/print?period=${period}`, "_blank")}>
                    Print/PDF →
                  </Button>
                </Stack>
              </CardContent>
            </Card>
          </Stack>
        )}

        {tab === "laporan" && (
          <Button variant="outlined" onClick={() => nav("/reports")}>
            Buka halaman laporan →
          </Button>
        )}
      </Stack>

      {/* Floating add button */}
      {tab !== "laporan" ? (
        <Fab
          color="primary"
          aria-label="add"
          onClick={() => setOpenSheet(true)}
          sx={{ position: "fixed", right: 28, bottom: 92 }}
        >
          <AddRoundedIcon />
        </Fab>
      ) : null}

      <BottomSheet
        open={openSheet}
        onClose={() => setOpenSheet(false)}
        title={`Input ${tab}`}
        subtitle="Form dibuat sederhana supaya nyaman untuk petani (dewasa) saat input cepat."
      >
        <TxForms
          seasonId={season.id}
          tab={tab as TxTabKey}
          onSaved={() => {
            setOpenSheet(false);
            setSnack("Tersimpan ✓");
          }}
        />
      </BottomSheet>

      <Snackbar
        open={!!snack}
        autoHideDuration={1800}
        message={snack ?? ""}
        onClose={() => setSnack(null)}
      />
    </AppShell>
  );
}
