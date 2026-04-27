import { Box, Card, CardActionArea, CardContent, Chip, Stack, Typography } from "@mui/material";
import { useNavigate } from "react-router-dom";
import { AppShell } from "../layout/AppShell";
import { mockFarms } from "../state/mockData";
import { getFarmDisplayImage } from "../state/farmMedia";

export function FarmsPage() {
  const nav = useNavigate();
  return (
    <AppShell title="Lahan">
      <Stack spacing={1.4}>
        <Typography color="text.secondary">
          Data mock: contoh petani punya 3–4 lahan. Klik untuk lihat musim & histori.
        </Typography>
        {mockFarms.map((f) => (
          <Card key={f.id} variant="outlined" sx={{ borderRadius: 4 }}>
            <CardActionArea onClick={() => nav(`/farms/${f.id}`)}>
              <CardContent>
                <Stack direction="row" spacing={1} sx={{ alignItems: "center" }}>
                  <Box
                    sx={{
                      width: 44,
                      height: 44,
                      borderRadius: 3,
                      backgroundImage: `url(${getFarmDisplayImage(f.id)})`,
                      backgroundSize: "cover",
                      backgroundPosition: "center",
                      border: "1px solid rgba(16,24,40,0.10)",
                    }}
                  />
                  <Stack sx={{ flex: 1 }}>
                    <Typography sx={{ fontWeight: 900 }}>{f.name}</Typography>
                    <Typography variant="body2" color="text.secondary">
                      Luas: {f.areaHa} ha {f.note ? `• ${f.note}` : ""}
                    </Typography>
                  </Stack>
                  <Chip size="small" variant="outlined" label="Detail" />
                </Stack>
              </CardContent>
            </CardActionArea>
          </Card>
        ))}
      </Stack>
    </AppShell>
  );
}
