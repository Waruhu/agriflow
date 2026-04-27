import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  Divider,
  Step,
  StepContent,
  StepLabel,
  Stepper,
  Stack,
  Typography,
} from "@mui/material";
import ArrowBackRoundedIcon from "@mui/icons-material/ArrowBackRounded";
import CheckCircleRoundedIcon from "@mui/icons-material/CheckCircleRounded";
import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { AppShell } from "../layout/AppShell";
import { jagungGuide } from "../state/guides";

export function GuideJagungPage() {
  const nav = useNavigate();
  const [active, setActive] = useState(0);
  const [done, setDone] = useState<Record<string, boolean>>({});

  const progress = useMemo(() => {
    const total = jagungGuide.steps.length;
    const doneCount = jagungGuide.steps.filter((s) => done[s.id]).length;
    return { total, doneCount };
  }, [done]);

  return (
    <AppShell title="Panduan Jagung">
      <Stack spacing={1.4}>
        <Button startIcon={<ArrowBackRoundedIcon />} onClick={() => nav("/learn")} sx={{ alignSelf: "flex-start" }}>
          Kembali
        </Button>

        <Card
          sx={{
            borderRadius: 4,
            background: "linear-gradient(135deg, rgba(251,192,45,0.16), rgba(46,125,50,0.12), rgba(21,101,192,0.08))",
            border: "1px solid rgba(16,24,40,0.08)",
          }}
        >
          <CardContent>
            <Typography sx={{ fontWeight: 900 }}>{jagungGuide.title}</Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
              {jagungGuide.subtitle}
            </Typography>
            <Stack direction="row" spacing={1} sx={{ mt: 1.2, flexWrap: "wrap" }}>
              <Chip label={`Progress: ${progress.doneCount}/${progress.total}`} />
              <Chip label="Mode: edukasi" variant="outlined" />
              <Chip label="Jagung" color="success" />
            </Stack>
          </CardContent>
        </Card>

        <Alert severity="info">{jagungGuide.disclaimer}</Alert>

        <Typography sx={{ fontWeight: 900 }}>Tahapan (step-by-step)</Typography>
        <Card variant="outlined" sx={{ borderRadius: 4 }}>
          <CardContent>
            <Stepper activeStep={active} orientation="vertical">
              {jagungGuide.steps.map((s) => (
                <Step key={s.id} completed={!!done[s.id]}>
                  <StepLabel
                    optional={
                      done[s.id] ? (
                        <Typography variant="caption" color="success.main">
                          Selesai
                        </Typography>
                      ) : undefined
                    }
                  >
                    <Typography sx={{ fontWeight: 900 }}>{s.title}</Typography>
                  </StepLabel>
                  <StepContent>
                    <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
                      <b>Tujuan:</b> {s.goal}
                    </Typography>

                    <Divider sx={{ my: 1 }} />

                    <Typography sx={{ fontWeight: 900, mb: 0.8 }}>Checklist</Typography>
                    <Stack spacing={0.7}>
                      {s.checklist.map((c) => (
                        <Box key={c} sx={{ display: "flex", gap: 1 }}>
                          <CheckCircleRoundedIcon fontSize="small" color="action" style={{ opacity: 0.7, marginTop: 2 }} />
                          <Typography variant="body2">{c}</Typography>
                        </Box>
                      ))}
                    </Stack>

                    <Stack direction="row" spacing={1} sx={{ mt: 1.5, flexWrap: "wrap" }}>
                      <Button variant="contained" onClick={() => setDone((d) => ({ ...d, [s.id]: true }))}>
                        Tandai selesai
                      </Button>
                      <Button variant="outlined" onClick={() => setActive((a) => Math.min(a + 1, jagungGuide.steps.length - 1))}>
                        Lanjut
                      </Button>
                      <Button variant="text" onClick={() => setActive((a) => Math.max(a - 1, 0))}>
                        Kembali
                      </Button>
                    </Stack>
                  </StepContent>
                </Step>
              ))}
            </Stepper>
          </CardContent>
        </Card>
      </Stack>
    </AppShell>
  );
}

