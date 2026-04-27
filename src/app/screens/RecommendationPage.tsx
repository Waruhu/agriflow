import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  Divider,
  MenuItem,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import ArrowBackRoundedIcon from "@mui/icons-material/ArrowBackRounded";
import TipsAndUpdatesRoundedIcon from "@mui/icons-material/TipsAndUpdatesRounded";
import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { AppShell } from "../layout/AppShell";
import { mockFarms } from "../state/mockData";

type SoilStatus = "Rendah" | "Sedang" | "Tinggi";
type WaterAccess = "Tadah hujan" | "Irigasi" | "Sumur";

function scoreCrop(args: { crop: string; ph: number; water: WaterAccess; n: SoilStatus; p: SoilStatus; k: SoilStatus }) {
  const { crop, ph, water, n, p, k } = args;
  let score = 60;
  const reasons: string[] = [];

  // pH
  if (ph < 5.5) {
    score -= 10;
    reasons.push("pH cenderung masam → perlu pengapuran/dolomit sebelum tanam komoditas sensitif.");
  } else if (ph <= 7) {
    score += 6;
    reasons.push("pH cukup ideal untuk banyak komoditas.");
  } else {
    score -= 4;
    reasons.push("pH tinggi → perhatikan ketersediaan unsur mikro.");
  }

  // water
  if (crop === "Cabai") {
    if (water === "Irigasi" || water === "Sumur") {
      score += 8;
      reasons.push("Akses air lebih stabil, membantu cabai saat fase generatif.");
    } else {
      score -= 6;
      reasons.push("Tadah hujan → risiko stres air untuk cabai saat kemarau.");
    }
  }

  if (crop === "Padi") {
    if (water === "Irigasi") {
      score += 8;
      reasons.push("Irigasi cocok untuk padi sawah.");
    } else {
      score -= 8;
      reasons.push("Tanpa irigasi → padi sawah berisiko, pertimbangkan alternatif/varietas tertentu.");
    }
  }

  // nutrient preference (very simplified, for demo)
  const statusVal = (s: SoilStatus) => (s === "Tinggi" ? 3 : s === "Sedang" ? 2 : 1);
  const fertility = statusVal(n) + statusVal(p) + statusVal(k);
  if (fertility >= 8) {
    score += 6;
    reasons.push("Status hara relatif baik → potensi hasil lebih tinggi (tetap atur dosis berimbang).");
  } else if (fertility <= 5) {
    score -= 6;
    reasons.push("Status hara relatif rendah → butuh strategi pemupukan dan organik lebih disiplin.");
  }

  // cap score
  score = Math.max(0, Math.min(100, score));
  return { score, reasons };
}

export function RecommendationPage() {
  const nav = useNavigate();
  const [farmId, setFarmId] = useState(mockFarms[0].id);
  const [ph, setPh] = useState(5.8);
  const [water, setWater] = useState<WaterAccess>("Tadah hujan");
  const [n, setN] = useState<SoilStatus>("Sedang");
  const [p, setP] = useState<SoilStatus>("Sedang");
  const [k, setK] = useState<SoilStatus>("Sedang");

  const farm = mockFarms.find((f) => f.id === farmId) ?? mockFarms[0];

  const recs = useMemo(() => {
    const candidates = ["Cabai", "Jagung", "Tomat", "Padi", "Sayur"];
    return candidates
      .map((crop) => {
        const r = scoreCrop({ crop, ph, water, n, p, k });
        return { crop, ...r };
      })
      .sort((a, b) => b.score - a.score)
      .slice(0, 3);
  }, [ph, water, n, p, k]);

  return (
    <AppShell title="Rekomendasi">
      <Stack spacing={1.4}>
        <Button startIcon={<ArrowBackRoundedIcon />} onClick={() => nav("/learn")} sx={{ alignSelf: "flex-start" }}>
          Kembali
        </Button>

        <Card
          sx={{
            borderRadius: 4,
            background: "linear-gradient(135deg, rgba(46,125,50,0.12), rgba(21,101,192,0.10))",
            border: "1px solid rgba(16,24,40,0.08)",
          }}
        >
          <CardContent>
            <Stack direction="row" spacing={1} sx={{ alignItems: "center" }}>
              <TipsAndUpdatesRoundedIcon color="primary" />
              <Box sx={{ flex: 1 }}>
                <Typography sx={{ fontWeight: 900 }}>Rencana Musim Berikutnya</Typography>
                <Typography variant="body2" color="text.secondary">
                  Input sederhana → output rekomendasi + alasan. (Nanti bisa pakai cuaca & data harga real.)
                </Typography>
              </Box>
              <Chip size="small" label="AI-assisted (mock)" variant="outlined" />
            </Stack>
          </CardContent>
        </Card>

        <Alert severity="info">
          Untuk mode “berbasis uji tanah”, minimal input pH + status N/P/K. Output berupa <b>rekomendasi</b> (bukan kepastian).
        </Alert>

        <Card variant="outlined" sx={{ borderRadius: 4 }}>
          <CardContent>
            <Typography sx={{ fontWeight: 900, mb: 1 }}>Input Lahan</Typography>
            <Stack spacing={1.2}>
              <TextField select size="small" label="Pilih lahan" value={farmId} onChange={(e) => setFarmId(e.target.value)}>
                {mockFarms.map((f) => (
                  <MenuItem key={f.id} value={f.id}>
                    {f.name}
                  </MenuItem>
                ))}
              </TextField>
              <Stack direction="row" spacing={1.2}>
                <TextField
                  size="small"
                  label="pH tanah"
                  type="number"
                  value={ph}
                  onChange={(e) => setPh(Number(e.target.value))}
                  slotProps={{ htmlInput: { step: 0.1, min: 3, max: 9 } }}
                  fullWidth
                />
                <TextField select size="small" label="Akses air" value={water} onChange={(e) => setWater(e.target.value as WaterAccess)} fullWidth>
                  {["Tadah hujan", "Irigasi", "Sumur"].map((x) => (
                    <MenuItem key={x} value={x}>
                      {x}
                    </MenuItem>
                  ))}
                </TextField>
              </Stack>
              <Stack direction="row" spacing={1.2}>
                <TextField select size="small" label="N" value={n} onChange={(e) => setN(e.target.value as SoilStatus)} fullWidth>
                  {["Rendah", "Sedang", "Tinggi"].map((x) => (
                    <MenuItem key={x} value={x}>
                      {x}
                    </MenuItem>
                  ))}
                </TextField>
                <TextField select size="small" label="P" value={p} onChange={(e) => setP(e.target.value as SoilStatus)} fullWidth>
                  {["Rendah", "Sedang", "Tinggi"].map((x) => (
                    <MenuItem key={x} value={x}>
                      {x}
                    </MenuItem>
                  ))}
                </TextField>
                <TextField select size="small" label="K" value={k} onChange={(e) => setK(e.target.value as SoilStatus)} fullWidth>
                  {["Rendah", "Sedang", "Tinggi"].map((x) => (
                    <MenuItem key={x} value={x}>
                      {x}
                    </MenuItem>
                  ))}
                </TextField>
              </Stack>
            </Stack>

            <Divider sx={{ my: 1.6 }} />
            <Typography variant="body2" color="text.secondary">
              Lahan: <b>{farm.name}</b> • Luas: <b>{farm.areaHa} ha</b>
            </Typography>
          </CardContent>
        </Card>

        <Typography sx={{ fontWeight: 900 }}>Rekomendasi Top 3</Typography>
        <Stack spacing={1.2}>
          {recs.map((r, idx) => (
            <Card key={r.crop} variant="outlined" sx={{ borderRadius: 4 }}>
              <CardContent>
                <Stack direction="row" spacing={1} sx={{ alignItems: "center" }}>
                  <Chip label={`#${idx + 1}`} color={idx === 0 ? "success" : "default"} />
                  <Typography sx={{ fontWeight: 900, flex: 1 }}>{r.crop}</Typography>
                  <Chip label={`Score ${r.score}`} color={r.score >= 70 ? "success" : r.score >= 55 ? "warning" : "default"} />
                </Stack>
                <Divider sx={{ my: 1.2 }} />
                <Typography variant="body2" color="text.secondary" sx={{ mb: 0.8 }}>
                  Alasan utama:
                </Typography>
                <Stack spacing={0.5}>
                  {r.reasons.slice(0, 3).map((x) => (
                    <Typography key={x} variant="body2">
                      • {x}
                    </Typography>
                  ))}
                </Stack>
                <Stack direction="row" spacing={1} sx={{ mt: 1.2, flexWrap: "wrap" }}>
                  <Chip size="small" label="Lihat cara tanam" variant="outlined" onClick={() => nav("/learn/cabai")} />
                  <Chip size="small" label="Buat musim draft" onClick={() => alert("Fitur buat musim draft akan tersedia segera.")} />
                </Stack>
              </CardContent>
            </Card>
          ))}
        </Stack>

        <Alert severity="warning">
          Rekomendasi akan semakin akurat jika terhubung ke data cuaca & harga pasar. Ke depan, skor akan mempertimbangkan: prakiraan hujan 14–30 hari,
          histori OPT, dan trend harga komoditas.
        </Alert>
      </Stack>
    </AppShell>
  );
}
