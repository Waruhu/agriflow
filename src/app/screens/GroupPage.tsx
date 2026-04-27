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
  TextField,
  Typography,
} from "@mui/material";
import QrCodeRoundedIcon from "@mui/icons-material/QrCodeRounded";
import GroupsRoundedIcon from "@mui/icons-material/GroupsRounded";
import EmojiEventsRoundedIcon from "@mui/icons-material/EmojiEventsRounded";
import ArrowForwardRoundedIcon from "@mui/icons-material/ArrowForwardRounded";
import AddRoundedIcon from "@mui/icons-material/AddRounded";
import WhatsAppIcon from "@mui/icons-material/WhatsApp";
import { motion } from "framer-motion";
import { AppShell } from "../layout/AppShell";
import { mockGroups } from "../state/groupsMock";
import { computeGroupMemberStats, computeGroupStat, fmtRp } from "../state/groupUtils";
import { getSeasonSnapshot, getVersion, seedMockIfEmpty, subscribe } from "../state/txStore";
import { mockFarms, mockSeasons } from "../state/mockData";
import { useEffect, useMemo, useSyncExternalStore } from "react";
import { useNavigate } from "react-router-dom";

export function GroupPage() {
  const nav = useNavigate();
  const txVersion = useSyncExternalStore(subscribe, getVersion, getVersion);
  // ensure demo transactions exist (so group revenue is not 0)
  useEffect(() => {
    (async () => {
      for (const s of mockSeasons) await seedMockIfEmpty(s.id, s.commodity);
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const ranked = useMemo(() => {
    return mockGroups
      .map((g) => ({ g, stat: computeGroupStat(g) }))
      .sort((a, b) => b.stat.revenue - a.stat.revenue);
  }, [txVersion]);

  const myGroup = ranked[0]?.g; // demo: anggap user di group #1
  const myGroupStat = ranked[0]?.stat;

  const incompleteSeasons = useMemo(() => {
    if (!myGroup) return [];
    return myGroup.seasonIds
      .map((id) => {
        const s = mockSeasons.find((x) => x.id === id);
        if (!s) return null;
        const farm = mockFarms.find((f) => f.id === s.farmId);
        const txs = getSeasonSnapshot(s.id).txs;
        const hasHarvest = txs.some((t) => t.type === "harvest");
        const hasSale = txs.some((t) => t.type === "sale");
        const missing: string[] = [];
        if (!hasHarvest) missing.push("Panen");
        if (!hasSale) missing.push("Jual");
        if (!missing.length) return null;
        return { seasonId: s.id, title: `${s.commodity} — ${farm?.name ?? "Lahan"}`, missing };
      })
      .filter((x): x is NonNullable<typeof x> => !!x);
  }, [myGroup, txVersion]);

  const shareToWhatsApp = () => {
    if (!myGroup || !myGroupStat) return;
    const topIncomplete = incompleteSeasons.slice(0, 8);

    const lines: string[] = [];
    lines.push(`AgriFlow — Ringkasan Kelompok`);
    lines.push(`${myGroup.name} (${myGroup.village})`);
    lines.push("");
    lines.push(`Revenue: ${fmtRp(myGroupStat.revenue)}`);
    lines.push(`Profit: ${fmtRp(myGroupStat.profit)}`);
    lines.push(`Level: ${myGroupStat.level}`);
    lines.push("");
    if (topIncomplete.length) {
      lines.push("Musim perlu dilengkapi:");
      topIncomplete.forEach((s, i) => lines.push(`${i + 1}) ${s.title} — kurang: ${s.missing.join(", ")}`));
      lines.push("");
    }
    lines.push("Catatan: ringkasan otomatis dari catatan kelompok.");
    const msg = lines.join("\n");

    navigator.clipboard?.writeText(msg).catch(() => {});
    window.open(`https://wa.me/?text=${encodeURIComponent(msg)}`, "_blank", "noopener,noreferrer");
  };

  return (
    <AppShell title="Kelompok">
      <Stack spacing={1.6} component={motion.div} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.25 }}>
        {/* Hero */}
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
            <Stack direction="row" spacing={1} sx={{ alignItems: "center" }}>
              <Avatar sx={{ bgcolor: "rgba(255,255,255,0.55)", color: "primary.main", border: "1px solid rgba(16,24,40,0.08)" }}>
                <GroupsRoundedIcon />
              </Avatar>
              <Box sx={{ flex: 1 }}>
                <Typography sx={{ fontWeight: 900 }}>Kelompok Tani</Typography>
                <Typography variant="body2" color="text.secondary">
                  Leaderboard kesuksesan (berdasarkan revenue)
                </Typography>
              </Box>
              
            </Stack>

            <Stack direction="row" spacing={1} sx={{ mt: 1.2, flexWrap: "wrap" }}>
              <Chip size="small" label={`${mockGroups.length} kelompok`} />
              <Chip size="small" label="Level Bronze–Platinum" variant="outlined" />
              <Chip size="small" label="Transparansi performa" variant="outlined" />
            </Stack>

            <Stack direction="row" spacing={1} sx={{ mt: 1.2 }}>
              <Button variant="contained" startIcon={<WhatsAppIcon />} onClick={shareToWhatsApp}>
                Share ke WA (Ketua)
              </Button>
            </Stack>
          </CardContent>
        </Card>

        {incompleteSeasons.length ? (
          <Card variant="outlined" sx={{ borderRadius: 4 }}>
            <CardContent>
              <Typography sx={{ fontWeight: 900 }}>Reminder Ketua</Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mt: 0.3 }}>
                Musim yang perlu dilengkapi supaya laporan & insight akurat.
              </Typography>
              <Divider sx={{ my: 1.2 }} />
              <Stack spacing={0.8}>
                {incompleteSeasons.slice(0, 5).map((s) => (
                  <Stack key={s.seasonId} direction="row" spacing={1} sx={{ alignItems: "center" }}>
                    <Box sx={{ flex: 1, minWidth: 0 }}>
                      <Typography sx={{ fontWeight: 900 }} noWrap>
                        {s.title}
                      </Typography>
                      <Typography variant="caption" color="text.secondary" noWrap>
                        Kurang: {s.missing.join(", ")}
                      </Typography>
                    </Box>
                    <Button
                      size="small"
                      variant="outlined"
                      onClick={() => nav(`/seasons/${s.seasonId}?tab=${s.missing.includes("Panen") ? "panen" : "jual"}`)}
                    >
                      Buka
                    </Button>
                  </Stack>
                ))}
              </Stack>
            </CardContent>
          </Card>
        ) : null}

        {/* Join / create */}
        <Card variant="outlined" sx={{ borderRadius: 4 }}>
          <CardContent>
            <Typography sx={{ fontWeight: 900, mb: 1 }}>Gabung atau Buat Kelompok</Typography>
            <Stack direction="row" spacing={1} sx={{ alignItems: "center" }}>
              <TextField fullWidth size="small" placeholder="Masukkan kode: AGRI-1234" />
              <Button variant="contained">Join</Button>
            </Stack>
            <Stack direction="row" spacing={1} sx={{ mt: 1 }}>
              <Button startIcon={<QrCodeRoundedIcon />} variant="outlined">
                Scan QR
              </Button>
              <Button startIcon={<AddRoundedIcon />} variant="outlined" fullWidth>
                Buat Kelompok
              </Button>
            </Stack>
          </CardContent>
        </Card>

        {/* Top 3 carousel */}
        <Stack direction="row" spacing={1} sx={{ alignItems: "center" }}>
          <Typography sx={{ fontWeight: 900, flex: 1 }}>Top Kelompok</Typography>
          <Chip size="small" label="Swipe →" variant="outlined" />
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
          {ranked.slice(0, 3).map(({ g, stat }, idx) => (
            <Card
              key={g.id}
              variant="outlined"
              component={motion.div}
              whileTap={{ scale: 0.99 }}
              sx={{
                borderRadius: 4,
                minWidth: 320,
                scrollSnapAlign: "start",
                borderColor: "rgba(16,24,40,0.10)",
                background:
                  idx === 0
                    ? "linear-gradient(135deg, rgba(255,215,0,0.18), rgba(255,255,255,0.85))"
                    : "linear-gradient(135deg, rgba(21,101,192,0.10), rgba(255,255,255,0.85))",
              }}
            >
              <CardContent>
                <Stack direction="row" spacing={1} sx={{ alignItems: "center" }}>
                  <Avatar sx={{ bgcolor: "rgba(255,255,255,0.65)", border: "1px solid rgba(16,24,40,0.10)" }}>
                    <EmojiEventsRoundedIcon color={idx === 0 ? "warning" : "secondary"} />
                  </Avatar>
                  <Box sx={{ flex: 1, minWidth: 0 }}>
                    <Typography sx={{ fontWeight: 900 }} noWrap>
                      #{idx + 1} {g.name}
                    </Typography>
                    <Typography variant="body2" color="text.secondary" noWrap>
                      {g.village} • Ketua: {g.leaderName} • {g.membersCount} anggota
                    </Typography>
                  </Box>
                  <Chip
                    size="small"
                    label={stat.level}
                    color={
                      stat.level === "Platinum"
                        ? "secondary"
                        : stat.level === "Gold"
                          ? "warning"
                          : stat.level === "Silver"
                            ? "primary"
                            : "default"
                    }
                  />
                </Stack>

                <Divider sx={{ my: 1.2 }} />

                <Stack direction="row" spacing={1} sx={{ flexWrap: "wrap" }}>
                  <Chip size="small" label={`Revenue ${fmtRp(stat.revenue)}`} />
                  <Chip size="small" label={`Profit ${fmtRp(stat.profit)}`} color={stat.profit >= 0 ? "success" : "warning"} />
                </Stack>

                <Box sx={{ mt: 1.2 }}>
                  <Typography variant="caption" color="text.secondary">
                    Progress ke level berikutnya{stat.nextLevel ? ` (${stat.nextLevel.level})` : ""}
                  </Typography>
                  <LinearProgress variant="determinate" value={stat.progressToNext} sx={{ mt: 0.6, height: 10, borderRadius: 99 }} />
                </Box>
              </CardContent>
            </Card>
          ))}
        </Box>

        {/* Full list */}
        <Typography sx={{ fontWeight: 900 }}>Semua Kelompok</Typography>
        <Stack spacing={1.2}>
          {ranked.map(({ g, stat }, idx) => (
            <Card key={g.id} variant="outlined" sx={{ borderRadius: 4 }}>
              <CardActionArea onClick={() => nav(`/group/${g.id}`)}>
                <CardContent>
                  <Stack direction="row" spacing={1.2} sx={{ alignItems: "center" }}>
                    <Avatar sx={{ bgcolor: "rgba(46,125,50,0.12)", color: "primary.main", fontWeight: 900 }}>
                      {g.name.slice(0, 1)}
                    </Avatar>
                    <Box sx={{ flex: 1, minWidth: 0 }}>
                      <Typography sx={{ fontWeight: 900 }} noWrap>
                        #{idx + 1} {g.name}
                      </Typography>
                      <Typography variant="body2" color="text.secondary" noWrap>
                        {g.village} • Ketua: {g.leaderName}
                      </Typography>
                    </Box>
                    <ArrowForwardRoundedIcon style={{ opacity: 0.6 }} />
                  </Stack>
                  <Stack direction="row" spacing={1} sx={{ mt: 1.2, flexWrap: "wrap", alignItems: "center" }}>
                    <Chip size="small" label={`${g.membersCount} anggota`} variant="outlined" />
                    <Chip size="small" label={`Revenue ${fmtRp(stat.revenue)}`} />
                    <Chip size="small" label={stat.level} color={stat.level === "Gold" ? "warning" : stat.level === "Silver" ? "primary" : "default"} />
                    <Box sx={{ display: "flex", alignItems: "center", ml: "auto" }}>
                      {computeGroupMemberStats(g.id, stat.revenue, stat.profit).slice(0, 3).map((m, i) => (
                        <Avatar
                          key={m.id}
                          src={m.avatarUrl}
                          sx={{
                            width: 26,
                            height: 26,
                            borderRadius: 2,
                            border: "1px solid rgba(255,255,255,0.95)",
                            ml: i === 0 ? 0 : -0.8,
                            boxShadow: "0 8px 18px rgba(16,24,40,0.10)",
                          }}
                        />
                      ))}
                    </Box>
                  </Stack>
                </CardContent>
              </CardActionArea>
            </Card>
          ))}
        </Stack>
      </Stack>
    </AppShell>
  );
}
