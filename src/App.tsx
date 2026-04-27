import { CssBaseline, ThemeProvider } from "@mui/material";
import { BrowserRouter } from "react-router-dom";
import { AppStateProvider } from "./app/state/AppState";
import { theme } from "./app/theme/theme";
import { AppRoutes } from "./app/routes/AppRoutes";
import { ErrorBoundary } from "./app/components/ErrorBoundary";

export default function App() {
  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <AppStateProvider>
        <BrowserRouter>
          <ErrorBoundary>
            <AppRoutes />
          </ErrorBoundary>
        </BrowserRouter>
      </AppStateProvider>
    </ThemeProvider>
  );
}
