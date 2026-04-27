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
  Stack,
  Typography,
} from "@mui/material";
import TrendingUpRoundedIcon from "@mui/icons-material/TrendingUpRounded";
import ReceiptLongRoundedIcon from "@mui/icons-material/ReceiptLongRounded";
import LocalMallRoundedIcon from "@mui/icons-material/LocalMallRounded";
import GrassRoundedIcon from "@mui/icons-material/GrassRounded";
import BoltRoundedIcon from "@mui/icons-material/BoltRounded";
import InsightsRoundedIcon from "@mui/icons-material/InsightsRounded";
import ArrowForwardRoundedIcon from "@mui/icons-material/ArrowForwardRounded";
import MenuBookRoundedIcon from "@mui/icons-material/MenuBookRounded";
import TipsAndUpdatesRoundedIcon from "@mui/icons-material/TipsAndUpdatesRounded";
import { useNavigate } from "react-router-dom";
import { AppShell } from "../layout/AppShell";
import { mockFarms, mockSeasons } from "../state/mockData";

function StatCard({
  label,
  value,
  helper,
  icon,
  color = "primary",
  progress,
}: {
  label: string;
  value: string;
  helper: string;
  icon: React.ReactNode;
  color?: "primary" | "secondary" | "success" | "warning";
  progress?: number;
}) {
  return (
    <Card
      variant="outlined"
      sx={{ borderRadius: 4, height: "100%" }}
    >
      <CardContent>
        <Stack direction="row" sx={{ alignItems: "center" }} spacing={1}>
          <Avatar
            sx={{
              width: 36,
              height: 36,
              bgcolor:
                color === "primary"
                  ? "rgba(46,125,50,0.12)"
                  : color === "secondary"
                    ? "rgba(21,101,192,0.12)"
                    : color === "success"
                      ? "rgba(46,125,50,0.12)"
                      : "rgba(237,108,2,0.12)",
              color:
                color === "primary"
                  ? "primary.main"
                  : color === "secondary"
                    ? "secondary.main"
                    : color === "success"
                      ? "success.main"
                      : "warning.main",
            }}
          >
            {icon}
          </Avatar>
          <Box sx={{ flex: 1 }}>
            <Typography variant="body2" color="text.secondary">
              {label}
            </Typography>
            <Typography sx={{ fontWeight: 900, lineHeight: 1.15 }}>{value}</Typography>
          </Box>
        </Stack>
        <Typography variant="caption" color="text.secondary" sx={{ display: "block", mt: 1 }}>
          {helper}
        </Typography>
        {typeof progress === "number" && (
          <LinearProgress
            variant="determinate"
            value={progress}
            sx={{ mt: 1.2, borderRadius: 99, height: 8 }}
            color={color}
          />
        )}
      </CardContent>
    </Card>
  );
}

export function DashboardPage() {
  const nav = useNavigate();

  const activeSeasons = mockSeasons.filter((s) => s.status === "active");
  const featured = activeSeasons[0];

  return (
    <AppShell title="Dashboard">
      <Stack spacing={2}>
        {/* Hero */}
        <Card
          sx={{
            borderRadius: 4,
            background:
              "linear-gradient(135deg, rgba(46,125,50,0.16), rgba(21,101,192,0.12))",
            border: "1px solid rgba(16,24,40,0.08)",
            overflow: "hidden",
            position: "relative",
          }}
        >
          <Box
            sx={{
              position: "absolute",
              width: 220,
              height: 220,
              borderRadius: "50%",
              right: -90,
              top: -100,
              background:
                "radial-gradient(circle at 30% 30%, rgba(255,255,255,0.45), rgba(255,255,255,0.0) 70%)",
              pointerEvents: "none",
            }}
          />
          <CardContent sx={{ position: "relative" }}>
            <Stack direction="row" sx={{ alignItems: "center" }} spacing={1}>
              <TrendingUpRoundedIcon color="primary" />
              <Typography sx={{ fontWeight: 900 }}>Ringkasan Minggu Ini</Typography>
              <Box sx={{ flex: 1 }} />
              
            </Stack>

            <Stack direction="row" spacing={1.2} sx={{ mt: 1.6, flexWrap: "wrap" }}>
              <Chip label="Biaya: Rp 350rb" />
              <Chip label="Hutang: Rp 1.2jt" />
              <Chip label="Panen: 0 kg" />
              <Chip label="Target input: 3x/minggu" variant="outlined" />
            </Stack>

            <Typography variant="body2" color="text.secondary" sx={{ mt: 1.2 }}>
              Tips: kirim ringkasan WA rutin agar kebiasaan input terbentuk.
            </Typography>
          </CardContent>
        </Card>

        {/* Active seasons horizontal */}
        <Stack direction="row" sx={{ alignItems: "center" }} spacing={1}>
          <Typography sx={{ fontWeight: 900, flex: 1 }}>Musim Aktif</Typography>
          <Button size="small" endIcon={<ArrowForwardRoundedIcon />} onClick={() => nav("/farms")}>
            Lahan
          </Button>
        </Stack>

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
          {activeSeasons.map((s) => {
            const f = mockFarms.find((x) => x.id === s.farmId);
            return (
              <Card
                key={s.id}
                variant="outlined"
                sx={{
                  borderRadius: 4,
                  minWidth: 280,
                  scrollSnapAlign: "start",
                  borderColor: "rgba(16,24,40,0.10)",
                }}
              >
                <CardActionArea onClick={() => nav(`/seasons/${s.id}`)}>
                  <CardContent>
                    <Stack direction="row" sx={{ alignItems: "center" }} spacing={1}>
                      <Avatar sx={{ bgcolor: "rgba(46,125,50,0.12)", color: "primary.main" }}>
                        <GrassRoundedIcon />
                      </Avatar>
                      <Box sx={{ flex: 1 }}>
                        <Typography sx={{ fontWeight: 900 }}>
                          {s.commodity}
                        </Typography>
                        <Typography variant="body2" color="text.secondary" noWrap>
                          {f?.name ?? "Lahan"} • Mulai {s.startDate}
                        </Typography>
                      </Box>
                      <Chip size="small" color="success" label="Aktif" />
                    </Stack>

                    <Divider sx={{ my: 1.2 }} />
                    <Stack direction="row" spacing={1} sx={{ flexWrap: "wrap" }}>
                      <Chip size="small" label={`Consent: ${s.consentDetailToLeader ? "ON" : "OFF"}`} variant="outlined" />
                      <Chip size="small" label="Catat: biaya 2x lagi" color="warning" />
                    </Stack>
                  </CardContent>
                </CardActionArea>
              </Card>
            );
          })}
        </Box>

        {/* KPI grid */}
        <Typography sx={{ fontWeight: 900, mt: 0.5 }}>KPI Cepat</Typography>
        <Box
          sx={{
            display: "grid",
            gridTemplateColumns: "1fr 1fr",
            gap: 1.2,
          }}
        >
          <StatCard
            label="Biaya minggu ini"
            value="Rp 350.000"
            helper="Target: ≤ Rp 500rb"
            icon={<ReceiptLongRoundedIcon fontSize="small" />}
            color="primary"
            progress={70}
          />
          <StatCard
            label="Hutang kios"
            value="Rp 1.200.000"
            helper="Pantau outstanding per kios"
            icon={<LocalMallRoundedIcon fontSize="small" />}
            color="warning"
            progress={55}
          />
          <StatCard
            label="Aktivitas tercatat"
            value="2 aktivitas"
            helper="Agar ketua bisa membina"
            icon={<BoltRoundedIcon fontSize="small" />}
            color="secondary"
            progress={40}
          />
          <StatCard
            label="Insight"
            value="HPP/kg belum ada"
            helper="Isi panen untuk hitung HPP"
            icon={<InsightsRoundedIcon fontSize="small" />}
            color="success"
            progress={20}
          />
        </Box>

        {/* Quick actions */}
        <Typography sx={{ fontWeight: 900, mt: 0.5 }}>Aksi Cepat</Typography>
        <Stack direction="row" spacing={1}>
          <Button
            fullWidth
            variant="contained"
            startIcon={<ReceiptLongRoundedIcon />}
            onClick={() => nav(featured ? `/seasons/${featured.id}?tab=biaya` : "/input")}
          >
            + Biaya
          </Button>
          <Button fullWidth variant="outlined" startIcon={<LocalMallRoundedIcon />} onClick={() => nav("/debt")}>
            Hutang
          </Button>
        </Stack>

        <Stack direction="row" spacing={1}>
          <Button fullWidth variant="outlined" startIcon={<MenuBookRoundedIcon />} onClick={() => nav("/learn")}>
            Panduan
          </Button>
          <Button fullWidth variant="outlined" startIcon={<TipsAndUpdatesRoundedIcon />} onClick={() => nav("/recommend")}>
            Rekomendasi
          </Button>
        </Stack>

        {/* Recent */}
        <Typography sx={{ fontWeight: 900, mt: 0.5 }}>Aktivitas Terakhir</Typography>
        <Card variant="outlined" sx={{ borderRadius: 4 }}>
          <CardContent>
            <Stack spacing={1}>
              {[
                { t: "Tambah biaya pupuk", s: "Rp 200.000 (Hutang • Kios A)", d: "Hari ini" },
                { t: "Tambah biaya obat jamur", s: "Rp 150.000 (Cash)", d: "Kemarin" },
                { t: "Catat aktivitas penyemprotan", s: "2x/minggu (catatan)", d: "2 hari lalu" },
              ].map((x) => (
                <Box key={x.t} sx={{ display: "flex", gap: 1.2, alignItems: "flex-start" }}>
                  <Box
                    sx={{
                      width: 10,
                      height: 10,
                      mt: 0.9,
                      borderRadius: 99,
                      bgcolor: "primary.main",
                      opacity: 0.35,
                    }}
                  />
                  <Box sx={{ flex: 1 }}>
                    <Typography sx={{ fontWeight: 800 }}>{x.t}</Typography>
                    <Typography variant="body2" color="text.secondary">
                      {x.s}
                    </Typography>
                  </Box>
                  <Typography variant="caption" color="text.secondary">
                    {x.d}
                  </Typography>
                </Box>
              ))}
            </Stack>
          </CardContent>
        </Card>
      </Stack>
    </AppShell>
  );
}
