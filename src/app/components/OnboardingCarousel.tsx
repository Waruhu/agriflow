import { Box, Chip, IconButton, Stack, Typography } from "@mui/material";
import ArrowBackIosNewRoundedIcon from "@mui/icons-material/ArrowBackIosNewRounded";
import ArrowForwardIosRoundedIcon from "@mui/icons-material/ArrowForwardIosRounded";
import AutoGraphRoundedIcon from "@mui/icons-material/AutoGraphRounded";
import StorefrontRoundedIcon from "@mui/icons-material/StorefrontRounded";
import TipsAndUpdatesRoundedIcon from "@mui/icons-material/TipsAndUpdatesRounded";
import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useMemo, useState } from "react";

type Slide = {
  title: string;
  desc: string;
  icon: React.ReactNode;
  chips: string[];
};

export function OnboardingCarousel() {
  const slides = useMemo<Slide[]>(
    () => [
      {
        title: "Catat biaya & HPP/kg",
        desc: "Biar tahu untung beneran per musim tanam, bukan sekadar feeling.",
        icon: <AutoGraphRoundedIcon />,
        chips: ["HPP/kg", "Laba/Rugi", "Multi Lahan"],
      },
      {
        title: "Hutang kios jelas",
        desc: "Outstanding per kios otomatis, mengurangi konflik dan “kaget pas bayar”.",
        icon: <StorefrontRoundedIcon />,
        chips: ["Hutang", "Repay", "Vendor Kios"],
      },
      {
        title: "Rencana musim berikutnya",
        desc: "Rekomendasi (beta) berbasis uji tanah + cuaca, dengan alasan yang transparan.",
        icon: <TipsAndUpdatesRoundedIcon />,
        chips: ["Uji Tanah", "Cuaca", "Rekomendasi"],
      },
    ],
    [],
  );

  const [i, setI] = useState(0);

  useEffect(() => {
    const t = setInterval(() => setI((x) => (x + 1) % slides.length), 3500);
    return () => clearInterval(t);
  }, [slides.length]);

  const slide = slides[i];

  return (
    <Box
      sx={{
        mt: 2.2,
        px: 2,
        pb: 1.5,
      }}
    >
      <Stack direction="row" sx={{ mb: 1, alignItems: "center", justifyContent: "space-between" }}>
        <Typography sx={{ fontWeight: 900, opacity: 0.95 }}>Kenapa AgriFlow?</Typography>
        <Stack direction="row" spacing={0.5}>
          <IconButton size="small" onClick={() => setI((x) => (x - 1 + slides.length) % slides.length)}>
            <ArrowBackIosNewRoundedIcon fontSize="small" />
          </IconButton>
          <IconButton size="small" onClick={() => setI((x) => (x + 1) % slides.length)}>
            <ArrowForwardIosRoundedIcon fontSize="small" />
          </IconButton>
        </Stack>
      </Stack>

      <AnimatePresence mode="wait">
        <motion.div
          key={i}
          initial={{ opacity: 0, x: 18 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -18 }}
          transition={{ duration: 0.28, ease: "easeOut" }}
        >
          <Stack
            sx={{
              p: 2,
              borderRadius: 4,
              border: "1px solid rgba(255,255,255,0.22)",
              background: "rgba(255,255,255,0.14)",
              backdropFilter: "blur(8px)",
            }}
            spacing={1}
          >
            <Stack direction="row" spacing={1} sx={{ alignItems: "center" }}>
              <Box
                component={motion.div}
                animate={{ rotate: [0, -3, 3, 0] }}
                transition={{ duration: 1.4, repeat: Infinity, repeatDelay: 1.6 }}
                sx={{
                  width: 42,
                  height: 42,
                  borderRadius: 3,
                  display: "grid",
                  placeItems: "center",
                  background: "rgba(255,255,255,0.18)",
                }}
              >
                {slide.icon}
              </Box>
              <Box>
                <Typography sx={{ fontWeight: 900 }}>{slide.title}</Typography>
                <Typography variant="body2" sx={{ opacity: 0.9 }}>
                  {slide.desc}
                </Typography>
              </Box>
            </Stack>

            <Stack direction="row" spacing={1} sx={{ flexWrap: "wrap" }}>
              {slide.chips.map((c) => (
                <Chip
                  key={c}
                  size="small"
                  label={c}
                  sx={{
                    bgcolor: "rgba(255,255,255,0.18)",
                    color: "white",
                    border: "1px solid rgba(255,255,255,0.25)",
                  }}
                />
              ))}
            </Stack>

            <Stack direction="row" spacing={0.8} sx={{ mt: 0.5, justifyContent: "center" }}>
              {slides.map((_, idx) => (
                <Box
                  key={idx}
                  sx={{
                    width: idx === i ? 18 : 8,
                    height: 8,
                    borderRadius: 999,
                    bgcolor: idx === i ? "rgba(255,255,255,0.95)" : "rgba(255,255,255,0.35)",
                    transition: "all .25s ease",
                  }}
                />
              ))}
            </Stack>
          </Stack>
        </motion.div>
      </AnimatePresence>
    </Box>
  );
}
