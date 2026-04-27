import React from "react";

export function Page({ children }: { children: React.ReactNode }) {
  return (
    <div style={{ height: "100%" }}>
      {children}
    </div>
  );
}
