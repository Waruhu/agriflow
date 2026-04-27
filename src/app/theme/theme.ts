import { createTheme } from "@mui/material/styles";

// Material 3-ish, agrikultur: hijau + biru segar
export const theme = createTheme({
  palette: {
    mode: "light",
    primary: { main: "#2E7D32" }, // green
    secondary: { main: "#1565C0" }, // blue
    background: {
      default: "transparent",
      paper: "#FFFFFF",
    },
  },
  shape: { borderRadius: 16 },
  typography: {
    // PERF: gunakan system font (hapus download font) agar load lebih cepat di HP
    fontFamily: "system-ui, -apple-system, Segoe UI, Roboto, sans-serif",
    h5: { fontWeight: 700 },
    h6: { fontWeight: 700 },
  },
  components: {
    MuiButton: {
      defaultProps: { disableElevation: true },
      styleOverrides: {
        root: { borderRadius: 14, textTransform: "none", fontWeight: 700 },
      },
    },
    MuiCard: {
      styleOverrides: {
        root: { borderRadius: 18 },
      },
    },
    MuiBottomNavigation: {
      styleOverrides: {
        root: { borderTopLeftRadius: 18, borderTopRightRadius: 18 },
      },
    },
  },
});
