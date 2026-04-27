import { Navigate, Route, Routes, useLocation } from "react-router-dom";
import { PhoneFrame } from "../layout/PhoneFrame";
import { useAppState } from "../state/AppState";
import { Page } from "../components/Page";
import { useEffect, Suspense, lazy } from "react";
import { Box } from "@mui/material";

// PERF: route-level code splitting (load screen modules only when needed)
const LoginPage = lazy(() => import("../screens/LoginPage").then((m) => ({ default: m.LoginPage })));
const DashboardPage = lazy(() => import("../screens/DashboardPage").then((m) => ({ default: m.DashboardPage })));
const FarmsPage = lazy(() => import("../screens/FarmsPage").then((m) => ({ default: m.FarmsPage })));
const FarmDetailPage = lazy(() => import("../screens/FarmDetailPage").then((m) => ({ default: m.FarmDetailPage })));
const SeasonDetailPage = lazy(() => import("../screens/SeasonDetailPage").then((m) => ({ default: m.SeasonDetailPage })));
const DebtPage = lazy(() => import("../screens/DebtPage").then((m) => ({ default: m.DebtPage })));
const ReportsPage = lazy(() => import("../screens/ReportsPage").then((m) => ({ default: m.ReportsPage })));
const ReportsPrintPage = lazy(() => import("../screens/ReportsPrintPage").then((m) => ({ default: m.ReportsPrintPage })));
const GroupPage = lazy(() => import("../screens/GroupPage").then((m) => ({ default: m.GroupPage })));
const GroupDetailPage = lazy(() => import("../screens/GroupDetailPage").then((m) => ({ default: m.GroupDetailPage })));
const LearnPage = lazy(() => import("../screens/LearnPage").then((m) => ({ default: m.LearnPage })));
const GuideCabaiPage = lazy(() => import("../screens/GuideCabaiPage").then((m) => ({ default: m.GuideCabaiPage })));
const GuidePadiPage = lazy(() => import("../screens/GuidePadiPage").then((m) => ({ default: m.GuidePadiPage })));
const GuideJagungPage = lazy(() => import("../screens/GuideJagungPage").then((m) => ({ default: m.GuideJagungPage })));
const GuideTomatPage = lazy(() => import("../screens/GuideTomatPage").then((m) => ({ default: m.GuideTomatPage })));
const RecommendationPage = lazy(() => import("../screens/RecommendationPage").then((m) => ({ default: m.RecommendationPage })));
const PriceForecastPage = lazy(() => import("../screens/PriceForecastPage").then((m) => ({ default: m.PriceForecastPage })));
const LeaderDashboardPage = lazy(() => import("../screens/LeaderDashboardPage").then((m) => ({ default: m.LeaderDashboardPage })));
const MemberDetailPage = lazy(() => import("../screens/MemberDetailPage").then((m) => ({ default: m.MemberDetailPage })));
const SettingsPage = lazy(() => import("../screens/SettingsPage").then((m) => ({ default: m.SettingsPage })));
const QuickInputPage = lazy(() => import("../screens/QuickInputPage").then((m) => ({ default: m.QuickInputPage })));

function Fallback() {
  return <Box sx={{ height: "100%" }} />;
}

function LazyPage({ children }: { children: React.ReactNode }) {
  return (
    <Page>
      <Suspense fallback={<Fallback />}>{children}</Suspense>
    </Page>
  );
}

function RequireRole({ children }: { children: React.ReactNode }) {
  const { role } = useAppState();
  if (!role) return <Navigate to="/login" replace />;
  return <>{children}</>;
}

export function AppRoutes() {
  const location = useLocation();
  const { setNavDirection } = useAppState();

  // setelah navigasi, reset arah agar animasi click tetap natural
  useEffect(() => {
    setNavDirection(0);
  }, [location.pathname, setNavDirection]);
  return (
    <PhoneFrame>
      <Routes location={location} key={location.pathname}>
        <Route path="/login" element={<LazyPage><LoginPage /></LazyPage>} />

        <Route
          path="/"
          element={
            <RequireRole>
              <LazyPage><DashboardPage /></LazyPage>
            </RequireRole>
          }
        />

        <Route
          path="/input"
          element={
            <RequireRole>
              <LazyPage><QuickInputPage /></LazyPage>
            </RequireRole>
          }
        />

        <Route
          path="/farms"
          element={
            <RequireRole>
              <LazyPage><FarmsPage /></LazyPage>
            </RequireRole>
          }
        />
        <Route
          path="/farms/:farmId"
          element={
            <RequireRole>
              <LazyPage><FarmDetailPage /></LazyPage>
            </RequireRole>
          }
        />
        <Route
          path="/seasons/:seasonId"
          element={
            <RequireRole>
              <LazyPage><SeasonDetailPage /></LazyPage>
            </RequireRole>
          }
        />

        <Route
          path="/debt"
          element={
            <RequireRole>
              <LazyPage><DebtPage /></LazyPage>
            </RequireRole>
          }
        />

        <Route
          path="/reports"
          element={
            <RequireRole>
              <LazyPage><ReportsPage /></LazyPage>
            </RequireRole>
          }
        />
        <Route
          path="/reports/print"
          element={
            <RequireRole>
              <LazyPage><ReportsPrintPage /></LazyPage>
            </RequireRole>
          }
        />

        <Route
          path="/group"
          element={
            <RequireRole>
              <LazyPage><GroupPage /></LazyPage>
            </RequireRole>
          }
        />
        <Route
          path="/group/:groupId"
          element={
            <RequireRole>
              <LazyPage><GroupDetailPage /></LazyPage>
            </RequireRole>
          }
        />

        <Route
          path="/learn"
          element={
            <RequireRole>
              <LazyPage><LearnPage /></LazyPage>
            </RequireRole>
          }
        />
        <Route
          path="/learn/cabai"
          element={
            <RequireRole>
              <LazyPage><GuideCabaiPage /></LazyPage>
            </RequireRole>
          }
        />
        <Route
          path="/learn/padi"
          element={
            <RequireRole>
              <LazyPage><GuidePadiPage /></LazyPage>
            </RequireRole>
          }
        />
        <Route
          path="/learn/jagung"
          element={
            <RequireRole>
              <LazyPage><GuideJagungPage /></LazyPage>
            </RequireRole>
          }
        />
        <Route
          path="/learn/tomat"
          element={
            <RequireRole>
              <LazyPage><GuideTomatPage /></LazyPage>
            </RequireRole>
          }
        />
        <Route
          path="/recommend"
          element={
            <RequireRole>
              <LazyPage><RecommendationPage /></LazyPage>
            </RequireRole>
          }
        />
        <Route
          path="/price"
          element={
            <RequireRole>
              <LazyPage><PriceForecastPage /></LazyPage>
            </RequireRole>
          }
        />

        <Route
          path="/leader"
          element={
            <RequireRole>
              <LazyPage><LeaderDashboardPage /></LazyPage>
            </RequireRole>
          }
        />
        <Route
          path="/leader/member/:memberId/season/:seasonId"
          element={
            <RequireRole>
              <LazyPage><MemberDetailPage /></LazyPage>
            </RequireRole>
          }
        />

        <Route
          path="/settings"
          element={
            <RequireRole>
              <LazyPage><SettingsPage /></LazyPage>
            </RequireRole>
          }
        />

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </PhoneFrame>
  );
}
