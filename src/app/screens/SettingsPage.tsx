import { Alert, Button, Card, CardContent, Stack, Switch, Typography } from "@mui/material";
import LogoutRoundedIcon from "@mui/icons-material/LogoutRounded";
import { useNavigate } from "react-router-dom";
import { AppShell } from "../layout/AppShell";
import { useAppState } from "../state/AppState";

export function SettingsPage() {
  const nav = useNavigate();
  const { role, setRole, syncStatus, toggleSyncStatus } = useAppState();

  return (
    <AppShell title="Pengaturan">
      <Stack spacing={1.4}>
        <Card variant="outlined" sx={{ borderRadius: 4 }}>
          <CardContent>
            <Typography sx={{ fontWeight: 900 }}>Aksesibilitas</Typography>
            <Stack direction="row" sx={{ mt: 1, justifyContent: "space-between", alignItems: "center" }}>
              <Typography>Mode tampilan besar</Typography>
              <Switch defaultChecked />
            </Stack>
            <Stack direction="row" sx={{ justifyContent: "space-between", alignItems: "center" }}>
              <Typography>Kontras tinggi</Typography>
              <Switch defaultChecked />
            </Stack>
          </CardContent>
        </Card>

        <Card variant="outlined" sx={{ borderRadius: 4 }}>
          <CardContent>
            <Typography sx={{ fontWeight: 900 }}>Status Sync</Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
              Saat ini: {syncStatus}
            </Typography>
            <Button variant="outlined" sx={{ mt: 1 }} onClick={toggleSyncStatus}>
              Toggle Offline/Sinkron
            </Button>
          </CardContent>
        </Card>

        <Alert severity="info">Role saat ini: {role === "leader" ? "Ketua" : "Petani"}</Alert>

        <Button
          variant="contained"
          color="secondary"
          startIcon={<LogoutRoundedIcon />}
          onClick={() => {
            setRole(null);
            nav("/login");
          }}
        >
          Keluar (reset role)
        </Button>
      </Stack>
    </AppShell>
  );
}
