import { Box, Button, Card, CardContent, Stack, Typography } from "@mui/material";
import SpaRoundedIcon from "@mui/icons-material/SpaRounded";
import SupervisorAccountRoundedIcon from "@mui/icons-material/SupervisorAccountRounded";
import AgricultureRoundedIcon from "@mui/icons-material/AgricultureRounded";
import { useNavigate } from "react-router-dom";
import { useAppState } from "../state/AppState";
import { OnboardingCarousel } from "../components/OnboardingCarousel";

export function LoginPage() {
  const nav = useNavigate();
  const { setRole } = useAppState();

  return (
    <Box sx={{ minHeight: "92vh", display: "flex", flexDirection: "column" }}>
      <Box
        sx={{
          px: 2,
          pt: 4,
          pb: 3,
          background: "linear-gradient(135deg, #2E7D32 0%, #1565C0 100%)",
          color: "white",
          position: "relative",
          overflow: "hidden",
        }}
      >
        <Box
          sx={{
            position: "absolute",
            width: 220,
            height: 220,
            borderRadius: "50%",
            top: -80,
            right: -70,
            background: "radial-gradient(circle at 30% 30%, rgba(255,255,255,0.35), rgba(255,255,255,0.05) 70%)",
          }}
        />
        <Box
          sx={{
            position: "absolute",
            width: 260,
            height: 260,
            borderRadius: "50%",
            bottom: -120,
            left: -90,
            background: "radial-gradient(circle at 30% 30%, rgba(255,255,255,0.25), rgba(255,255,255,0.03) 70%)",
          }}
        />

        <Stack direction="row" spacing={1.2} sx={{ alignItems: "center" }}>
          <Box>
            <SpaRoundedIcon />
          </Box>
          <Typography variant="h6" sx={{ fontWeight: 900, letterSpacing: 0.2 }}>
            AgriFlow
          </Typography>
        </Stack>
        <Typography sx={{ mt: 1, opacity: 0.9 }}>
          Aplikasi AgriFlow (mobile view).
        </Typography>

        <OnboardingCarousel />
      </Box>

      <Box sx={{ p: 2, flex: 1 }}>
        <Typography variant="h6" sx={{ fontWeight: 900, mb: 1 }}>
          Masuk sebagai
        </Typography>
        <Typography color="text.secondary" sx={{ mb: 2 }}>
          Pilih role untuk melihat tampilan Petani atau Ketua Kelompok.
        </Typography>

        <Stack spacing={1.5}>
          <Card variant="outlined">
            <CardContent>
              <Stack direction="row" spacing={1.5} sx={{ alignItems: "center" }}>
                <AgricultureRoundedIcon color="primary" />
                <Box sx={{ flex: 1 }}>
                  <Typography sx={{ fontWeight: 900 }}>Petani</Typography>
                  <Typography variant="body2" color="text.secondary">
                    Input biaya/panen/jual, hutang kios, laporan HPP/kg.
                  </Typography>
                </Box>
                <Button
                  variant="contained"
                  onClick={() => {
                    setRole("farmer");
                    nav("/");
                  }}
                >
                  Masuk
                </Button>
              </Stack>
            </CardContent>
          </Card>

          <Card variant="outlined">
            <CardContent>
              <Stack direction="row" spacing={1.5} sx={{ alignItems: "center" }}>
                <SupervisorAccountRoundedIcon color="secondary" />
                <Box sx={{ flex: 1 }}>
                  <Typography sx={{ fontWeight: 900 }}>Ketua Kelompok</Typography>
                  <Typography variant="body2" color="text.secondary">
                    Monitoring anggota + catatan pembinaan (berdasarkan consent).
                  </Typography>
                </Box>
                <Button
                  variant="contained"
                  color="secondary"
                  onClick={() => {
                    setRole("leader");
                    nav("/leader");
                  }}
                >
                  Masuk
                </Button>
              </Stack>
            </CardContent>
          </Card>
        </Stack>
      </Box>

      <Box sx={{ p: 2, borderTop: "1px solid rgba(16,24,40,0.08)" }}>
        <Typography variant="caption" color="text.secondary">
          Catatan: ini UI prototype. Integrasi data real (Supabase) bisa ditambahkan setelah desain disetujui.
        </Typography>
      </Box>
    </Box>
  );
}
