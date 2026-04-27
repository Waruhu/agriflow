import {
  Box,
  Button,
  Card,
  CardActionArea,
  CardContent,
  Chip,
  Divider,
  MenuItem,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import ArrowBackRoundedIcon from "@mui/icons-material/ArrowBackRounded";
import GrassRoundedIcon from "@mui/icons-material/GrassRounded";
import PhotoCameraRoundedIcon from "@mui/icons-material/PhotoCameraRounded";
import HistoryRoundedIcon from "@mui/icons-material/HistoryRounded";
import { useNavigate, useParams } from "react-router-dom";
import { AppShell } from "../layout/AppShell";
import { mockFarms, mockSeasons } from "../state/mockData";
import { getFarmDisplayImage, getFarmImage, setFarmImage } from "../state/farmMedia";
import { useMemo, useRef, useState } from "react";
import { PriceChart } from "../components/PriceChart";
import { mockPriceSeries } from "../state/priceMock";

export function FarmDetailPage() {
  const nav = useNavigate();
  const { farmId } = useParams();
  const farm = mockFarms.find((f) => f.id === farmId) ?? mockFarms[0];
  const seasons = mockSeasons.filter((s) => s.farmId === farm.id);
  const fileRef = useRef<HTMLInputElement | null>(null);

  const [img, setImg] = useState<string | null>(() => getFarmImage(farm.id));
  const commodities = useMemo(() => Array.from(new Set(seasons.map((s) => s.commodity))), [seasons]);
  const [commodity, setCommodity] = useState<string>(commodities[0] ?? "Cabai");

  const price = useMemo(() => mockPriceSeries({ commodity, weeks: 12, seed: farm.id.length + commodity.length }), [commodity, farm.id]);

  const history = seasons
    .filter((s) => s.status === "closed")
    .map((s) => ({
      ...s,
      profit: (s.result?.revenueRp ?? 0) - (s.result?.costRp ?? 0),
    }));

  return (
    <AppShell title="Detail Lahan">
      <Stack spacing={1.4}>
        <Button startIcon={<ArrowBackRoundedIcon />} onClick={() => nav("/farms")} sx={{ alignSelf: "flex-start" }}>
          Kembali
        </Button>

        {/* Cover + foto lahan */}
        <Card
          sx={{
            borderRadius: 4,
            background: "linear-gradient(135deg, rgba(46,125,50,0.10), rgba(21,101,192,0.08))",
            border: "1px solid rgba(16,24,40,0.08)",
            overflow: "hidden",
          }}
        >
          <Box
            sx={{
              height: 140,
              backgroundImage: `url(${img ?? getFarmDisplayImage(farm.id)})`,
              backgroundSize: "cover",
              backgroundPosition: "center",
              position: "relative",
            }}
          >
            {!img && (
              <Box
                sx={{
                  position: "absolute",
                  inset: 0,
                  display: "grid",
                  placeItems: "center",
                  color: "rgba(255,255,255,0.95)",
                  textAlign: "center",
                  px: 2,
                  background: "linear-gradient(180deg, rgba(0,0,0,0.22), rgba(0,0,0,0.18))",
                }}
              >
                <Typography sx={{ fontWeight: 900 }}>Tambahkan foto lahan</Typography>
                <Typography variant="body2" sx={{ opacity: 0.9 }}>
                  Supaya monitoring & historinya lebih mudah
                </Typography>
              </Box>
            )}
          </Box>
          <CardContent>
            <Stack direction="row" spacing={1} sx={{ alignItems: "center" }}>
              <Box sx={{ flex: 1 }}>
                <Typography sx={{ fontWeight: 900 }}>{farm.name}</Typography>
                <Typography variant="body2" color="text.secondary">
                  Luas: {farm.areaHa} ha {farm.note ? `• ${farm.note}` : ""}
                </Typography>
              </Box>
              <input
                ref={fileRef}
                type="file"
                accept="image/*"
                style={{ display: "none" }}
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (!file) return;
                  const reader = new FileReader();
                  reader.onload = () => {
                    const dataUrl = String(reader.result);
                    setFarmImage(farm.id, dataUrl);
                    setImg(dataUrl);
                  };
                  reader.readAsDataURL(file);
                }}
              />
              <Button
                variant="outlined"
                startIcon={<PhotoCameraRoundedIcon />}
                onClick={() => fileRef.current?.click()}
              >
                Upload
              </Button>
            </Stack>
          </CardContent>
        </Card>

        <Typography sx={{ fontWeight: 900 }}>Musim</Typography>
        <Stack spacing={1.2}>
          {seasons.map((s) => (
            <Card key={s.id} variant="outlined" sx={{ borderRadius: 4 }}>
              <CardActionArea onClick={() => nav(`/seasons/${s.id}`)}>
                <CardContent>
                  <Stack direction="row" spacing={1} sx={{ alignItems: "center" }}>
                    <GrassRoundedIcon color="primary" />
                    <Box sx={{ flex: 1 }}>
                      <Typography sx={{ fontWeight: 900 }}>
                        {s.commodity} • Mulai {s.startDate}
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        Consent detail ke ketua: {s.consentDetailToLeader ? "ON" : "OFF"}
                      </Typography>
                    </Box>
                    <Chip size="small" color={s.status === "active" ? "success" : "default"} label={s.status === "active" ? "Aktif" : "Selesai"} />
                  </Stack>
                </CardContent>
              </CardActionArea>
            </Card>
          ))}
        </Stack>

        {/* Histori lahan */}
        <Typography sx={{ fontWeight: 900, mt: 0.5 }}>Histori Lahan</Typography>
        <Card variant="outlined" sx={{ borderRadius: 4 }}>
          <CardContent>
            <Stack direction="row" spacing={1} sx={{ alignItems: "center" }}>
              <HistoryRoundedIcon color="secondary" />
              <Typography sx={{ fontWeight: 900, flex: 1 }}>Riwayat komoditas & hasil</Typography>
              
            </Stack>
            <Divider sx={{ my: 1.2 }} />

            {history.length === 0 ? (
              <Typography variant="body2" color="text.secondary">
                Belum ada musim selesai untuk lahan ini. Nanti histori terbentuk otomatis dari data panen/penjualan.
              </Typography>
            ) : (
              <Stack spacing={1}>
                {history.map((h) => (
                  <Box key={h.id} sx={{ display: "flex", gap: 1.2, alignItems: "flex-start" }}>
                    <Box
                      sx={{
                        width: 10,
                        height: 10,
                        mt: 0.9,
                        borderRadius: 99,
                        bgcolor: h.profit >= 0 ? "success.main" : "error.main",
                        opacity: 0.6,
                      }}
                    />
                    <Box sx={{ flex: 1 }}>
                      <Typography sx={{ fontWeight: 900 }}>
                        {h.commodity} • Panen {h.result?.yieldKg?.toLocaleString("id-ID") ?? "-"} kg
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        Revenue: Rp {(h.result?.revenueRp ?? 0).toLocaleString("id-ID")} • Biaya: Rp {(h.result?.costRp ?? 0).toLocaleString("id-ID")} • Profit: Rp {h.profit.toLocaleString("id-ID")}
                      </Typography>
                      {h.result?.notes && (
                        <Typography variant="caption" color="text.secondary" sx={{ display: "block", mt: 0.4 }}>
                          Catatan: {h.result.notes}
                        </Typography>
                      )}
                    </Box>
                    <Chip size="small" color={h.profit >= 0 ? "success" : "warning"} label={h.profit >= 0 ? "Berhasil" : "Risiko"} />
                  </Box>
                ))}
              </Stack>
            )}
          </CardContent>
        </Card>

        {/* Grafik harga komoditas untuk lahan */}
        <Typography sx={{ fontWeight: 900, mt: 0.5 }}>Harga Komoditas (per Lahan)</Typography>
        <Card variant="outlined" sx={{ borderRadius: 4 }}>
          <CardContent>
            <Stack spacing={1.2}>
              <TextField
                select
                size="small"
                label="Pilih komoditas"
                value={commodity}
                onChange={(e) => setCommodity(e.target.value)}
              >
                {commodities.map((c) => (
                  <MenuItem key={c} value={c}>
                    {c}
                  </MenuItem>
                ))}
              </TextField>

              <PriceChart
                title={`Trend harga ${commodity}`}
                subtitle="Histori harga (12 minggu terakhir)"
                points={price}
              />

              <Stack direction="row" spacing={1} sx={{ flexWrap: "wrap" }}>
                <Chip size="small" label="Sumber: publik + input lokal (rencana v3)" variant="outlined" />
                <Chip size="small" label="Output: range + confidence (rencana v3)" variant="outlined" />
              </Stack>
            </Stack>
          </CardContent>
        </Card>

        <Button variant="contained" onClick={() => alert("Fitur buat musim baru akan tersedia segera.")}>
          Buat musim baru
        </Button>
      </Stack>
    </AppShell>
  );
}
