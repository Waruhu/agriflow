import React, { createContext, useContext, useMemo, useState } from "react";
import type { Role } from "./mockData";

type AppState = {
  role: Role | null;
  setRole: (r: Role | null) => void;
  syncStatus: "Offline" | "Sinkron";
  toggleSyncStatus: () => void;
  // -1: swipe right (prev), 1: swipe left (next), 0: neutral/click
  navDirection: -1 | 0 | 1;
  setNavDirection: (d: -1 | 0 | 1) => void;
};

const Ctx = createContext<AppState | null>(null);

export function AppStateProvider({ children }: { children: React.ReactNode }) {
  const [role, setRole] = useState<Role | null>(null);
  const [syncStatus, setSyncStatus] = useState<AppState["syncStatus"]>("Offline");
  const [navDirection, setNavDirection] = useState<AppState["navDirection"]>(0);

  const value = useMemo<AppState>(
    () => ({
      role,
      setRole,
      syncStatus,
      toggleSyncStatus: () => setSyncStatus((s) => (s === "Offline" ? "Sinkron" : "Offline")),
      navDirection,
      setNavDirection,
    }),
    [role, syncStatus, navDirection],
  );

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useAppState() {
  const v = useContext(Ctx);
  if (!v) throw new Error("useAppState must be used within AppStateProvider");
  return v;
}
