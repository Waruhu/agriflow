import {
  Alert,
  Avatar,
  Box,
  Button,
  Card,
  CardActionArea,
  CardContent,
  Chip,
  Divider,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import ArrowBackRoundedIcon from "@mui/icons-material/ArrowBackRounded";
import SupervisorAccountRoundedIcon from "@mui/icons-material/SupervisorAccountRounded";
import FilterAltRoundedIcon from "@mui/icons-material/FilterAltRounded";
import SearchRoundedIcon from "@mui/icons-material/SearchRounded";
import InputAdornment from "@mui/material/InputAdornment";
import { useNavigate } from "react-router-dom";
import { AppShell } from "../layout/AppShell";
import { useAppState } from "../state/AppState";
import { mockMembers, mockSeasons } from "../state/mockData";
import { motion } from "framer-motion";
import { useMemo, useState } from "react";

export function LeaderDashboardPage() {
  const nav = useNavigate();
  const { role } = useAppState();

  const season = mockSeasons.find((s) => s.status === "active") ?? mockSeasons[0];
  const [q, setQ] = useState("");
  const [filter, setFilter] = useState<"Semua" | "Hutang" | "Biaya" | "Panen">("Semua");

  const filtered = useMemo(() => {
    const query = q.trim().toLowerCase();
    return mockMembers
      .filter((m) => (query ? m.name.toLowerCase().includes(query) : true))
      .filter((m) => {
        if (filter === "Semua") return true;
        const f = (m.flags ?? []).join(" ").toLowerCase();
        if (filter === "Hutang") return f.includes("hutang");
        if (filter === "Biaya") return f.includes("biaya");
        if (filter === "Panen") return f.includes("panen");
        return true;
      });
  }, [q, filter]);

  return (
    <AppShell title="Dashboard Ketua">
      <Stack spacing={1.4} component={motion.div} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.25 }}>
        <Button startIcon={<ArrowBackRoundedIcon />} onClick={() => nav("/")} sx={{ alignSelf: "flex-start" }}>
          Ke Dashboard
        </Button>

        {role !== "leader" && (
          <Alert severity="info">
            Anda sedang bukan role Ketua. Masuk sebagai Ketua untuk melihat fitur ini.
          </Alert>
        )}

        {/* Hero */}
        <Card
          sx={{
            borderRadius: 4,
            background: "linear-gradient(135deg, rgba(21,101,192,0.12), rgba(46,125,50,0.10))",
            border: "1px solid rgba(16,24,40,0.08)",
          }}
          component={motion.div}
          whileHover={{ y: -2 }}
          transition={{ type: "spring", stiffness: 260, damping: 20 }}
        >
          <CardContent>
            <Stack direction="row" spacing={1} sx={{ alignItems: "center" }}>
              <Avatar sx={{ bgcolor: "rgba(21,101,192,0.14)", color: "secondary.main" }}>
                <SupervisorAccountRoundedIcon />
              </Avatar>
              <Box sx={{ flex: 1 }}>
                <Typography sx={{ fontWeight: 900 }}>Monitoring Anggota</Typography>
                <Typography variant="body2" color="text.secondary">
                  Fokus musim: <b>{season.commodity}</b> • Prioritas: hutang & cash-out
                </Typography>
              </Box>
              
            </Stack>

            <Divider sx={{ my: 1.4 }} />
            <Stack direction="row" spacing={1} sx={{ flexWrap: "wrap" }}>
              <Chip label={`Anggota: ${mockMembers.length}`} />
              <Chip label="Consent ON: 1" variant="outlined" />
              <Chip label="Butuh aksi: 3" color="warning" />
            </Stack>
          </CardContent>
        </Card>

        {/* Search + filters */}
        <Card variant="outlined" sx={{ borderRadius: 4 }}>
          <CardContent>
            <Stack spacing={1.2}>
              <TextField
                size="small"
                placeholder="Cari anggota..."
                value={q}
                onChange={(e) => setQ(e.target.value)}
                slotProps={{
                  input: {
                    startAdornment: (
                      <InputAdornment position="start">
                        <SearchRoundedIcon style={{ opacity: 0.65 }} />
                      </InputAdornment>
                    ),
                  },
                }}
              />
              <Stack direction="row" spacing={1} sx={{ alignItems: "center", flexWrap: "wrap" }}>
                <FilterAltRoundedIcon fontSize="small" style={{ opacity: 0.65 }} />
                {(["Semua", "Hutang", "Biaya", "Panen"] as const).map((x) => (
                  <Chip
                    key={x}
                    label={x}
                    color={filter === x ? "secondary" : "default"}
                    variant={filter === x ? "filled" : "outlined"}
                    size="small"
                    onClick={() => setFilter(x)}
                  />
                ))}
              </Stack>
            </Stack>
          </CardContent>
        </Card>

        <Stack direction="row" spacing={1}>
          <Button fullWidth variant="outlined" onClick={() => nav("/learn")}>
            Panduan
          </Button>
          <Button fullWidth variant="outlined" onClick={() => nav("/recommend")}>
            Rekomendasi
          </Button>
        </Stack>

        <Typography sx={{ fontWeight: 900 }}>Daftar Anggota</Typography>

        {filtered.map((m) => (
          <Card key={m.id} variant="outlined" sx={{ borderRadius: 4 }}>
            <CardActionArea onClick={() => nav(`/leader/member/${m.id}/season/${season.id}`)}>
              <CardContent>
                <Stack direction="row" spacing={1.2} sx={{ alignItems: "center" }}>
                  <Avatar sx={{ bgcolor: "rgba(46,125,50,0.12)", color: "primary.main", fontWeight: 900 }}>
                    {m.name.slice(0, 1)}
                  </Avatar>
                  <Box sx={{ flex: 1, minWidth: 0 }}>
                    <Typography sx={{ fontWeight: 900 }} noWrap>
                      {m.name}
                    </Typography>
                    <Typography variant="body2" color="text.secondary" noWrap>
                      Musim {season.commodity} • Detail: {season.consentDetailToLeader ? "ON" : "OFF"}
                    </Typography>
                  </Box>
                  {(m.flags ?? []).slice(0, 1).map((f) => (
                    <Chip key={f} size="small" color="warning" label={f} />
                  ))}
                </Stack>

                <Divider sx={{ my: 1.2 }} />

                <Stack direction="row" spacing={1} sx={{ flexWrap: "wrap" }}>
                  <Chip size="small" label="Biaya: Rp 350rb" variant="outlined" />
                  <Chip size="small" label="Hutang: Rp 1.2jt" variant="outlined" />
                  <Chip size="small" label="Status: perlu follow-up" color="warning" />
                </Stack>
              </CardContent>
            </CardActionArea>
          </Card>
        ))}
      </Stack>
    </AppShell>
  );
}
