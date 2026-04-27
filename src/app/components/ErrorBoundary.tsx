import React from "react";
import { Alert, Box, Button, Card, CardContent, Stack, Typography } from "@mui/material";

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  { hasError: boolean; message?: string }
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(err: unknown) {
    const msg = err instanceof Error ? err.message : "Terjadi error.";
    return { hasError: true, message: msg };
  }

  componentDidCatch(err: unknown) {
    // eslint-disable-next-line no-console
    console.error("AgriFlow ErrorBoundary", err);
  }

  render() {
    if (!this.state.hasError) return this.props.children;

    return (
      <Box sx={{ p: 2 }}>
        <Card variant="outlined" sx={{ borderRadius: 4 }}>
          <CardContent>
            <Stack spacing={1}>
              <Typography sx={{ fontWeight: 900 }}>Aplikasi mengalami kendala</Typography>
              <Alert severity="error">
                Halaman tidak bisa ditampilkan. Silakan muat ulang. Jika masih terjadi, kirim screenshot error ini.
              </Alert>
              <Typography variant="caption" color="text.secondary" sx={{ wordBreak: "break-word" }}>
                {this.state.message}
              </Typography>
              <Button variant="contained" onClick={() => window.location.reload()}>
                Muat ulang
              </Button>
            </Stack>
          </CardContent>
        </Card>
      </Box>
    );
  }
}

