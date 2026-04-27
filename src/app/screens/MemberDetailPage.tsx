import { Alert, Button, Card, CardContent, Divider, Stack, Tab, Tabs, Typography } from "@mui/material";
import ArrowBackRoundedIcon from "@mui/icons-material/ArrowBackRounded";
import NoteAddRoundedIcon from "@mui/icons-material/NoteAddRounded";
import { useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { AppShell } from "../layout/AppShell";
import { mockMembers, mockSeasons } from "../state/mockData";

type TabKey = "ringkasan" | "biaya" | "aktivitas" | "panen" | "jual" | "catatan";

export function MemberDetailPage() {
  const nav = useNavigate();
  const { memberId, seasonId } = useParams();
  const member = mockMembers.find((m) => m.id === memberId) ?? mockMembers[0];
  const season = mockSeasons.find((s) => s.id === seasonId) ?? mockSeasons[0];
  const [tab, setTab] = useState<TabKey>("ringkasan");

  const detailAllowed = season.consentDetailToLeader;
  const detailText = useMemo(
    () => ({
      biaya: ["Pupuk NPK — Rp 200.000 (hutang)", "Obat jamur — Rp 150.000 (cash)"],
      aktivitas: ["Pemupukan susulan #1", "Penyemprotan 2x/minggu"],
      panen: ["Belum ada panen"],
      jual: ["Belum ada penjualan"],
      catatan: ["Catatan ketua: cek pH tanah, jangan terlambat pemupukan"],
    }),
    [],
  );

  return (
    <AppShell title="Detail Anggota">
      <Stack spacing={1.4}>
        <Button startIcon={<ArrowBackRoundedIcon />} onClick={() => nav(-1)} sx={{ alignSelf: "flex-start" }}>
          Kembali
        </Button>

        <Card variant="outlined" sx={{ borderRadius: 4 }}>
          <CardContent>
            <Typography sx={{ fontWeight: 900 }}>{member.name}</Typography>
            <Typography variant="body2" color="text.secondary">
              Musim: {season.commodity} • Consent detail: {detailAllowed ? "ON" : "OFF"}
            </Typography>
          </CardContent>
        </Card>

        {!detailAllowed && (
          <Alert severity="warning">
            Consent detail OFF. Ketua hanya boleh melihat ringkasan. (Klik tombol “Minta Akses” untuk mengajukan izin.)
            <Button size="small" sx={{ ml: 1 }} onClick={() => alert("Permintaan akses akan tersedia segera.")}>
              Minta Akses
            </Button>
          </Alert>
        )}

        <Tabs value={tab} onChange={(_, v) => setTab(v)} variant="scrollable" scrollButtons="auto">
          <Tab value="ringkasan" label="Ringkasan" />
          <Tab value="biaya" label="Biaya" />
          <Tab value="aktivitas" label="Aktivitas" />
          <Tab value="panen" label="Panen" />
          <Tab value="jual" label="Jual" />
          <Tab value="catatan" label="Catatan" />
        </Tabs>

        <Divider />

        {tab === "ringkasan" ? (
          <Card variant="outlined" sx={{ borderRadius: 4 }}>
            <CardContent>
              <Typography sx={{ fontWeight: 900 }}>Ringkasan</Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
                Biaya: Rp 350rb • Hutang: Rp 1.2jt • Panen: 0 kg • Penjualan: Rp 0
              </Typography>
            </CardContent>
          </Card>
        ) : (
          <Stack spacing={1}>
            {(detailText[tab as keyof typeof detailText] ?? ["-"]).map((t, idx) => (
              <Card key={idx} variant="outlined" sx={{ borderRadius: 4 }}>
                <CardContent>
                  <Typography sx={{ fontWeight: 800 }}>{t}</Typography>
                </CardContent>
              </Card>
            ))}
          </Stack>
        )}

        <Button
          variant="contained"
          startIcon={<NoteAddRoundedIcon />}
          onClick={() => alert("Fitur catatan pembinaan akan tersedia segera.")}
        >
          + Catatan pembinaan
        </Button>
      </Stack>
    </AppShell>
  );
}
