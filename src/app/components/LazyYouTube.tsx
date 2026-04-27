import { Box, Button, Stack, Typography } from "@mui/material";
import PlayArrowRoundedIcon from "@mui/icons-material/PlayArrowRounded";
import { useMemo, useState } from "react";
import { markVideoViewed } from "../state/learnProgressStore";

export function LazyYouTube({
  videoId,
  title,
}: {
  videoId: string;
  title: string;
}) {
  const [play, setPlay] = useState(false);
  const thumb = useMemo(() => `https://img.youtube.com/vi/${videoId}/hqdefault.jpg`, [videoId]);

  if (!play) {
    return (
      <Box
        sx={{
          borderRadius: 4,
          overflow: "hidden",
          border: "1px solid rgba(16,24,40,0.10)",
          bgcolor: "rgba(0,0,0,0.06)",
        }}
      >
        <Box
          sx={{
            height: 180,
            backgroundImage: `url(${thumb})`,
            backgroundSize: "cover",
            backgroundPosition: "center",
          }}
        />
        <Stack direction="row" spacing={1} sx={{ p: 1, alignItems: "center" }}>
          <Typography sx={{ fontWeight: 900, flex: 1 }} noWrap>
            {title}
          </Typography>
          <Button
            variant="contained"
            size="small"
            startIcon={<PlayArrowRoundedIcon />}
            onClick={async () => {
              await markVideoViewed(videoId);
              setPlay(true);
            }}
          >
            Putar
          </Button>
        </Stack>
      </Box>
    );
  }

  return (
    <Box sx={{ borderRadius: 4, overflow: "hidden", border: "1px solid rgba(16,24,40,0.10)" }}>
      <iframe
        title={title}
        width="100%"
        height="220"
        src={`https://www.youtube-nocookie.com/embed/${videoId}?autoplay=1&rel=0`}
        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
        allowFullScreen
        style={{ display: "block", border: 0 }}
      />
    </Box>
  );
}

