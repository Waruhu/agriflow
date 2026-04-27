import { Avatar, Box, Button, Card, CardActionArea, CardContent, Chip, Stack, Typography } from "@mui/material";
import PaidRoundedIcon from "@mui/icons-material/PaidRounded";
import ScienceRoundedIcon from "@mui/icons-material/ScienceRounded";
import AgricultureRoundedIcon from "@mui/icons-material/AgricultureRounded";
import ShoppingBasketRoundedIcon from "@mui/icons-material/ShoppingBasketRounded";
import ArrowForwardRoundedIcon from "@mui/icons-material/ArrowForwardRounded";
import FlashOnRoundedIcon from "@mui/icons-material/FlashOnRounded";
import { useNavigate } from "react-router-dom";
import { AppShell } from "../layout/AppShell";
import { mockFarms, mockSeasons } from "../state/mockData";
import { motion } from "framer-motion";

type Tile = {
  label: string;
  desc: string;
  icon: React.ReactNode;
  color: "primary" | "secondary" | "success" | "warning";
  bg: string;
  onClick: () => void;
};

function ActionTile({ tile }: { tile: Tile }) {
  return (
    <Card
      component={motion.div}
      whileHover={{ y: -2 }}
      whileTap={{ scale: 0.985 }}
      transition={{ type: "spring", stiffness: 280, damping: 22 }}
      sx={{
        borderRadius: 4,
        border: "1px solid rgba(16,24,40,0.10)",
        background: tile.bg,
        overflow: "hidden",
        position: "relative",
      }}
    >
      <CardActionArea onClick={tile.onClick} sx={{ height: "100%" }}>
        <CardContent sx={{ height: "100%" }}>
          <Stack direction="row" sx={{ alignItems: "flex-start" }} spacing={1.2}>
            <Avatar
              sx={{
                width: 44,
                height: 44,
                borderRadius: 3,
                bgcolor: "rgba(255,255,255,0.72)",
                color: "text.primary",
                border: "1px solid rgba(16,24,40,0.08)",
              }}
            >
              {tile.icon}
            </Avatar>
            <Box sx={{ flex: 1, minWidth: 0 }}>
              <Typography sx={{ fontWeight: 900 }} noWrap>
                {tile.label}
              </Typography>
              <Typography variant="body2" sx={{ opacity: 0.85 }} color="text.secondary">
                {tile.desc}
              </Typography>
            </Box>
            <ArrowForwardRoundedIcon style={{ opacity: 0.65, marginTop: 4 }} />
          </Stack>
        </CardContent>
      </CardActionArea>
    </Card>
  );
}

export function QuickInputPage() {
  const nav = useNavigate();
  const featured = mockSeasons.find((s) => s.status === "active") ?? mockSeasons[0];
  const farm = mockFarms.find((f) => f.id === featured.farmId);

  const tiles: Tile[] = [
    {
      label: "Biaya",
      desc: "Catat pupuk/obat/tenaga kerja",
      icon: <PaidRoundedIcon color="primary" />,
      color: "primary",
      bg: "linear-gradient(135deg, rgba(46,125,50,0.12), rgba(255,255,255,0.75))",
      onClick: () => nav(`/seasons/${featured.id}?tab=biaya`),
    },
    {
      label: "Aktivitas",
      desc: "Pemupukan, semprot, tanam",
      icon: <ScienceRoundedIcon color="secondary" />,
      color: "secondary",
      bg: "linear-gradient(135deg, rgba(21,101,192,0.12), rgba(255,255,255,0.75))",
      onClick: () => nav(`/seasons/${featured.id}?tab=aktivitas`),
    },
    {
      label: "Panen",
      desc: "Panen bertahap, per hari",
      icon: <AgricultureRoundedIcon color="success" />,
      color: "success",
      bg: "linear-gradient(135deg, rgba(46,125,50,0.10), rgba(255,255,255,0.78))",
      onClick: () => nav(`/seasons/${featured.id}?tab=panen`),
    },
    {
      label: "Jual",
      desc: "Harga/kg & potongan",
      icon: <ShoppingBasketRoundedIcon color="warning" />,
      color: "warning",
      bg: "linear-gradient(135deg, rgba(237,108,2,0.10), rgba(255,255,255,0.78))",
      onClick: () => nav(`/seasons/${featured.id}?tab=jual`),
    },
  ];

  return (
    <AppShell title="Input Cepat">
      <Stack spacing={2} component={motion.div} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.25 }}>
        {/* Hero musim */}
        <Card
          sx={{
            borderRadius: 4,
            border: "1px solid rgba(16,24,40,0.10)",
            background: "linear-gradient(135deg, rgba(46,125,50,0.12), rgba(21,101,192,0.10))",
            overflow: "hidden",
            position: "relative",
          }}
          component={motion.div}
          whileHover={{ y: -2 }}
          transition={{ type: "spring", stiffness: 260, damping: 20 }}
        >
          <Box
            component={motion.div}
            animate={{ x: [0, 10, 0], y: [0, -8, 0] }}
            transition={{ duration: 8, repeat: Infinity, ease: "easeInOut" }}
            sx={{
              position: "absolute",
              width: 220,
              height: 220,
              borderRadius: "50%",
              right: -90,
              top: -120,
              background:
                "radial-gradient(circle at 30% 30%, rgba(255,255,255,0.55), rgba(255,255,255,0) 70%)",
              pointerEvents: "none",
            }}
          />
          <CardContent sx={{ position: "relative" }}>
            <Stack direction="row" sx={{ alignItems: "center" }} spacing={1}>
              <Avatar sx={{ bgcolor: "rgba(255,255,255,0.55)", color: "primary.main", border: "1px solid rgba(16,24,40,0.08)" }}>
                <FlashOnRoundedIcon />
              </Avatar>
              <Box sx={{ flex: 1 }}>
                <Typography sx={{ fontWeight: 900 }}>Musim Aktif</Typography>
                <Typography variant="body2" color="text.secondary">
                  {featured.commodity} • {farm?.name ?? "Lahan"} • mulai {featured.startDate}
                </Typography>
              </Box>
              
            </Stack>

            <Stack direction="row" spacing={1} sx={{ mt: 1.2, flexWrap: "wrap" }}>
              <Chip size="small" label="1 tap input" />
              <Chip size="small" label="Form bottom-sheet" variant="outlined" />
              <Chip size="small" label="Offline friendly" variant="outlined" />
            </Stack>
          </CardContent>
        </Card>

        <Box
          sx={{
            display: "grid",
            gridTemplateColumns: "1fr 1fr",
            gap: 1.4,
          }}
        >
          {tiles.map((t) => (
            <ActionTile key={t.label} tile={t} />
          ))}
        </Box>

        <Stack direction="row" spacing={1}>
          <Button fullWidth variant="outlined" onClick={() => nav(`/seasons/${featured.id}`)}>
            Buka Musim
          </Button>
          <Button fullWidth variant="contained" color="primary" onClick={() => nav("/debt")}>
            Hutang Kios
          </Button>
        </Stack>
      </Stack>
    </AppShell>
  );
}
