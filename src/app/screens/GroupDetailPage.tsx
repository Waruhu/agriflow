import {
  Avatar,
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  Divider,
  LinearProgress,
  Stack,
  Typography,
} from "@mui/material";
import ArrowBackRoundedIcon from "@mui/icons-material/ArrowBackRounded";
import EmojiEventsRoundedIcon from "@mui/icons-material/EmojiEventsRounded";
import { motion } from "framer-motion";
import { useMemo } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { AppShell } from "../layout/AppShell";
import { mockGroups } from "../state/groupsMock";
import { computeGroupMemberStats, computeGroupStat, fmtRp } from "../state/groupUtils";

export function GroupDetailPage() {
  const nav = useNavigate();
  const { groupId } = useParams();
  const group = mockGroups.find((g) => g.id === groupId) ?? mockGroups[0];
  const stat = useMemo(() => computeGroupStat(group), [group]);
  const members = useMemo(() => computeGroupMemberStats(group.id, stat.revenue, stat.profit), [group.id, stat.revenue, stat.profit]);

  return (
    <AppShell title="Detail Kelompok">
      <Stack spacing={1.6} component={motion.div} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.25 }}>
        <Button startIcon={<ArrowBackRoundedIcon />} onClick={() => nav("/group")} sx={{ alignSelf: "flex-start" }}>
          Kembali
        </Button>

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
              <Avatar sx={{ bgcolor: "rgba(255,255,255,0.65)", border: "1px solid rgba(16,24,40,0.10)" }}>
                <EmojiEventsRoundedIcon color="warning" />
              </Avatar>
              <Box sx={{ flex: 1, minWidth: 0 }}>
                <Typography sx={{ fontWeight: 900 }} noWrap>
                  {group.name}
                </Typography>
                <Typography variant="body2" color="text.secondary" noWrap>
                  {group.village} • Ketua: {group.leaderName} • {group.membersCount} anggota
                </Typography>
              </Box>
              <Chip size="small" label={stat.level} color={stat.level === "Gold" ? "warning" : stat.level === "Silver" ? "primary" : "default"} />
            </Stack>

            <Divider sx={{ my: 1.4 }} />

            <Stack direction="row" spacing={1} sx={{ flexWrap: "wrap" }}>
              <Chip label={`Revenue ${fmtRp(stat.revenue)}`} />
              <Chip label={`Profit ${fmtRp(stat.profit)}`} color={stat.profit >= 0 ? "success" : "warning"} />
              <Chip label={`${group.seasonIds.length} musim`} variant="outlined" />
            </Stack>

            <Box sx={{ mt: 1.2 }}>
              <Typography variant="caption" color="text.secondary">
                Progress ke level berikutnya{stat.nextLevel ? ` (${stat.nextLevel.level})` : ""}
              </Typography>
              <LinearProgress variant="determinate" value={stat.progressToNext} sx={{ mt: 0.6, height: 10, borderRadius: 99 }} />
            </Box>
          </CardContent>
        </Card>

        <Typography sx={{ fontWeight: 900 }}>Anggota</Typography>
        <Stack spacing={1.2}>
          {members.map((m, idx) => (
            <Card key={m.id} variant="outlined" sx={{ borderRadius: 4 }}>
              <CardContent>
                <Stack direction="row" spacing={1.2} sx={{ alignItems: "center" }}>
                  <Avatar src={m.avatarUrl} sx={{ width: 44, height: 44, borderRadius: 3, border: "1px solid rgba(16,24,40,0.10)" }} />
                  <Box sx={{ flex: 1, minWidth: 0 }}>
                    <Stack direction="row" spacing={1} sx={{ alignItems: "center", flexWrap: "wrap" }}>
                      <Typography sx={{ fontWeight: 900 }} noWrap>
                        #{idx + 1} {m.name}
                      </Typography>
                      <Chip size="small" label={m.role} variant="outlined" />
                    </Stack>
                    <Typography variant="body2" color="text.secondary" noWrap>
                      Revenue kontribusi: {fmtRp(m.revenue)} • Profit: {fmtRp(m.profit)}
                    </Typography>
                  </Box>
                  <Chip size="small" label={`Skor ${m.score}`} color={m.score >= 80 ? "success" : m.score >= 65 ? "warning" : "default"} />
                </Stack>
                <Box sx={{ mt: 1.1 }}>
                  <Typography variant="caption" color="text.secondary">
                    Konsistensi
                  </Typography>
                  <LinearProgress variant="determinate" value={m.score} sx={{ mt: 0.6, height: 8, borderRadius: 99 }} />
                </Box>
              </CardContent>
            </Card>
          ))}
        </Stack>
      </Stack>
    </AppShell>
  );
}
