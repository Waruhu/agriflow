import {
  AppBar,
  Badge,
  BottomNavigation,
  BottomNavigationAction,
  Box,
  Chip,
  IconButton,
  Stack,
  Toolbar,
} from "@mui/material";
import HomeRoundedIcon from "@mui/icons-material/HomeRounded";
import AddCircleRoundedIcon from "@mui/icons-material/AddCircleRounded";
import AssessmentRoundedIcon from "@mui/icons-material/AssessmentRounded";
import GroupRoundedIcon from "@mui/icons-material/GroupRounded";
import SettingsRoundedIcon from "@mui/icons-material/SettingsRounded";
import SwapHorizRoundedIcon from "@mui/icons-material/SwapHorizRounded";
import ShowChartRoundedIcon from "@mui/icons-material/ShowChartRounded";
import React, { useMemo, useSyncExternalStore } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { useAppState } from "../state/AppState";
import { getSeasonSnapshot, getVersion, subscribe } from "../state/txStore";
import { mockSeasons } from "../state/mockData";

const navItemsBase = [
  { label: "Dashboard", value: "/", icon: (_badge?: number) => <HomeRoundedIcon /> },
  { label: "Input", value: "/input", icon: (_badge?: number) => <AddCircleRoundedIcon /> },
  { label: "Laporan", value: "/reports", icon: (_badge?: number) => <AssessmentRoundedIcon /> },
  { label: "Harga", value: "/price", icon: (_badge?: number) => <ShowChartRoundedIcon /> },
  {
    label: "Kelompok",
    value: "/group",
    icon: (badge?: number) =>
      badge && badge > 0 ? (
        <Badge color="warning" badgeContent={badge > 99 ? "99+" : badge}>
          <GroupRoundedIcon />
        </Badge>
      ) : (
        <GroupRoundedIcon />
      ),
  },
];

export function AppShell({
  title,
  children,
  hideNav,
}: {
  title: string;
  children: React.ReactNode;
  hideNav?: boolean;
}) {
  const nav = useNavigate();
  const loc = useLocation();
  const { role, syncStatus, toggleSyncStatus, setNavDirection } = useAppState();
  const txVersion = useSyncExternalStore(subscribe, getVersion, getVersion);

  const current = (() => {
    const p = loc.pathname;
    const sp = new URLSearchParams(loc.search);
    const tab = sp.get("tab");
    if (p.startsWith("/input")) return "/input";
    if (p.startsWith("/reports")) return "/reports";
    if (p.startsWith("/price")) return "/price";
    if (p.startsWith("/group")) return "/group";
    if (p.startsWith("/settings")) return "/settings";
    // Detail route: musim dipakai dari beberapa menu, jadi tentukan berdasarkan query tab
    if (p.startsWith("/seasons")) {
      if (tab === "laporan") return "/reports";
      if (tab === "biaya" || tab === "aktivitas" || tab === "panen" || tab === "jual") return "/input";
      return "/";
    }
    // Detail route lain: tetap dianggap bagian Dashboard
    if (p.startsWith("/farms")) return "/";
    if (p.startsWith("/learn") || p.startsWith("/recommend")) return "/";
    if (p.startsWith("/leader")) return "/group";
    // detail routes: map to Dashboard for now
    return "/";
  })();
  const incompleteCount = useMemo(() => {
    void txVersion;
    return mockSeasons.filter((s) => {
      const txs = getSeasonSnapshot(s.id).txs;
      const hasHarvest = txs.some((t) => t.type === "harvest");
      const hasSale = txs.some((t) => t.type === "sale");
      return !hasHarvest || !hasSale;
    }).length;
  }, [txVersion]);

  const navItems = useMemo(
    () => navItemsBase.map((x) => ({ label: x.label, value: x.value, icon: x.icon(incompleteCount) })),
    [incompleteCount],
  );

  const currentIdx = navItems.findIndex((n) => n.value === current);

  return (
    // Header & footer fixed; hanya konten tengah yang scroll.
    <Box
      sx={{
        height: "100%",
        display: "flex",
        flexDirection: "column",
        overflow: "hidden",
        // Background global seperti homescreen: setengah hijau lembut
        background:
          "linear-gradient(180deg, rgba(46,125,50,0.14) 0%, rgba(46,125,50,0.10) 50%, rgba(255,255,255,1) 50%, rgba(255,255,255,1) 100%)",
      }}
    >
      <AppBar
        position="static"
        elevation={0}
        sx={{
          bgcolor: "rgba(255,255,255,0.92)",
          color: "text.primary",
          borderBottom: "1px solid rgba(16,24,40,0.08)",
          backdropFilter: "blur(10px)",
        }}
      >
        <Toolbar>
          {/* Judul dibuat berupa tag (chip) supaya lebih ringkas */}
          <Stack direction="row" spacing={1} sx={{ alignItems: "center", flexGrow: 1, flexWrap: "wrap" }}>
            <Chip
              size="small"
              color="primary"
              label={title}
              sx={{ fontWeight: 900 }}
            />
            <Chip
              size="small"
              color={syncStatus === "Sinkron" ? "success" : "default"}
              label={`Sync: ${syncStatus}`}
              variant={syncStatus === "Sinkron" ? "filled" : "outlined"}
            />
            {role && (
              <Chip size="small" color="secondary" variant="outlined" label={role === "leader" ? "Ketua" : "Petani"} />
            )}
          </Stack>

          <Badge color="secondary" variant="dot" invisible={syncStatus === "Sinkron"}>
            <IconButton aria-label="toggle sync" onClick={toggleSyncStatus}>
              <SwapHorizRoundedIcon />
            </IconButton>
          </Badge>
          <IconButton aria-label="settings" onClick={() => nav("/settings")}>
            <SettingsRoundedIcon />
          </IconButton>
        </Toolbar>
      </AppBar>

      <Box
        sx={{
          p: 2,
          flex: 1,
          overflowY: "auto",
          background: "transparent",
        }}
      >
        {children}
      </Box>

      {!hideNav && (
        <BottomNavigation
          value={current}
          showLabels
          onChange={(_, v) => {
            const nextIdx = navItems.findIndex((n) => n.value === v);
            const dir = nextIdx > currentIdx ? 1 : nextIdx < currentIdx ? -1 : 0;
            setNavDirection(dir as any);
            nav(v);
          }}
          sx={{
            borderTop: "1px solid rgba(16,24,40,0.08)",
            bgcolor: "rgba(255,255,255,0.95)",
            backdropFilter: "blur(10px)",
            minHeight: 72,
            // iPhone safe area
            pb: "calc(env(safe-area-inset-bottom) + 6px)",
            pt: 0.6,
            // biar item pertama/terakhir tidak mepet sisi layar
            px: 1.2,
            "& .MuiBottomNavigationAction-root": {
              minWidth: 0,
              maxWidth: "none",
              flex: "1 1 0",
              px: 0.8,
              py: 0.2,
            },
            "& .MuiSvgIcon-root": {
              fontSize: 28,
            },
            "& .MuiBottomNavigationAction-label": {
              fontSize: 11.5,
              fontWeight: 800,
              letterSpacing: 0.1,
            },
          }}
        >
          {navItems.map((it) => (
            <BottomNavigationAction key={it.value} label={it.label} value={it.value} icon={it.icon} />
          ))}
        </BottomNavigation>
      )}
    </Box>
  );
}
