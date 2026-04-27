import { Box } from "@mui/material";
import React from "react";

export function PhoneFrame({ children }: { children: React.ReactNode }) {
  return (
    <Box
      sx={{
        minHeight: "100%",
        display: "flex",
        alignItems: { xs: "stretch", sm: "center" },
        justifyContent: "center",
        py: { xs: 0, sm: 3 },
        px: { xs: 0, sm: 2 },
      }}
    >
      <Box
        sx={{
          width: "100%",
          maxWidth: 430,
          // Saat dibuka di HP, tampil seperti website (tanpa frame melengkung).
          height: { xs: "100dvh", sm: "92vh" },
          bgcolor: "background.paper",
          borderRadius: { xs: 0, sm: 6 },
          boxShadow: { xs: "none", sm: "0 18px 50px rgba(16,24,40,0.18)" },
          overflow: "hidden",
          border: { xs: "none", sm: "1px solid rgba(16,24,40,0.08)" },
        }}
      >
        {children}
      </Box>
    </Box>
  );
}
