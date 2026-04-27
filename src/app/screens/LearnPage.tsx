import {
  Accordion,
  AccordionDetails,
  AccordionSummary,
  Box,
  Button,
  Card,
  CardActionArea,
  CardContent,
  Chip,
  Divider,
  Stack,
  Tab,
  Tabs,
  TextField,
  Typography,
} from "@mui/material";
import MenuBookRoundedIcon from "@mui/icons-material/MenuBookRounded";
import TipsAndUpdatesRoundedIcon from "@mui/icons-material/TipsAndUpdatesRounded";
import ExpandMoreRoundedIcon from "@mui/icons-material/ExpandMoreRounded";
import WorkspacePremiumRoundedIcon from "@mui/icons-material/WorkspacePremiumRounded";
import OndemandVideoRoundedIcon from "@mui/icons-material/OndemandVideoRounded";
import AutoStoriesRoundedIcon from "@mui/icons-material/AutoStoriesRounded";
import PlayCircleRoundedIcon from "@mui/icons-material/PlayCircleRounded";
import { useNavigate } from "react-router-dom";
import { AppShell } from "../layout/AppShell";
import { guides } from "../state/guides";
import { learnStories, learnVideos, petaniBerdasiTrack, playlistMulaiDariNol7Hari } from "../state/learnContent";
import { toggleLessonDone, toggleStorySaved, toggleVideoSaved, getLearnProgress } from "../state/learnProgressStore";
import React, { Suspense, useEffect, useMemo, useState } from "react";
import { BottomSheet } from "../components/BottomSheet";

const LazyYouTube = React.lazy(async () => {
  const mod = await import("../components/LazyYouTube");
  return { default: mod.LazyYouTube };
});

export function LearnPage() {
  const nav = useNavigate();
  const [tab, setTab] = useState<"panduan" | "berdasi" | "video" | "kisah">("panduan");
  const [q, setQ] = useState("");
  const [saved, setSaved] = useState<Set<string>>(new Set());
  const [savedStories, setSavedStories] = useState<Set<string>>(new Set());
  const [done, setDone] = useState<Set<string>>(new Set());
  const [recent, setRecent] = useState<string[]>([]);
  const [openVideo, setOpenVideo] = useState(false);
  const [activeVideoId, setActiveVideoId] = useState<string | null>(null);
  const [videoTag, setVideoTag] = useState<string>("Semua");

  useEffect(() => {
    (async () => {
      const p = await getLearnProgress();
      setSaved(new Set(p.savedVideoIds ?? []));
      setSavedStories(new Set(p.savedStoryIds ?? []));
      setDone(new Set(p.completedLessonIds ?? []));
      setRecent(p.viewedVideoIds ?? []);
    })();
  }, []);

  // Prefetch komponen video di background (biar saat user buka video langsung cepat)
  useEffect(() => {
    if (tab !== "video") return;
    const run = () => {
      void import("../components/LazyYouTube");
    };
    // requestIdleCallback tidak selalu ada, jadi fallback ke setTimeout
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const ric = (window as any).requestIdleCallback as undefined | ((cb: () => void) => number);
    if (ric) {
      const id = ric(run);
      return () => {
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const cancel = (window as any).cancelIdleCallback as undefined | ((id: number) => void);
        cancel?.(id);
      };
    }
    const t = window.setTimeout(run, 250);
    return () => window.clearTimeout(t);
  }, [tab]);

  const guidesFiltered = useMemo(() => {
    const qq = q.trim().toLowerCase();
    if (!qq) return guides;
    return guides.filter((g) => (g.title + " " + g.subtitle).toLowerCase().includes(qq));
  }, [q]);

  const videosFiltered = useMemo(() => {
    const qq = q.trim().toLowerCase();
    if (!qq) return learnVideos;
    return learnVideos.filter((v) => (v.title + " " + (v.channel ?? "") + " " + v.tags.join(" ")).toLowerCase().includes(qq));
  }, [q]);

  const videoTags = useMemo(() => {
    // tag populer yang relevan untuk UX (tidak terlalu banyak)
    const preferred = ["Semua", "Cabai", "Cabai Keriting", "Padi", "Jagung", "Tomat", "Bisnis", "Mekanisasi", "Kisah"];
    return preferred;
  }, []);

  const videosByTag = useMemo(() => {
    if (videoTag === "Semua") return videosFiltered;
    return videosFiltered.filter((v) => v.tags.includes(videoTag));
  }, [videosFiltered, videoTag]);

  const activeVideo = useMemo(() => {
    if (!activeVideoId) return null;
    return learnVideos.find((v) => v.id === activeVideoId) ?? null;
  }, [activeVideoId]);

  const storiesFiltered = useMemo(() => {
    const qq = q.trim().toLowerCase();
    if (!qq) return learnStories;
    return learnStories.filter((s) => (s.title + " " + s.subtitle + " " + s.tags.join(" ")).toLowerCase().includes(qq));
  }, [q]);

  const badge = useMemo(() => {
    const doneCount = done.size;
    if (doneCount >= 3) return { label: "Badge: Petani Berdasi", color: "success" as const };
    if (doneCount >= 1) return { label: `Progress: ${doneCount}/3`, color: "info" as const };
    return { label: "Mulai belajar", color: "default" as const };
  }, [done.size]);

  const watched = useMemo(() => new Set(recent), [recent]);

  return (
    <AppShell title="Panduan">
      <Stack spacing={1.4}>
        <Card
          sx={{
            borderRadius: 4,
            background:
              "linear-gradient(135deg, rgba(46,125,50,0.18) 0%, rgba(251,192,45,0.14) 50%, rgba(21,101,192,0.12) 100%)",
            border: "1px solid rgba(16,24,40,0.08)",
            position: "relative",
            overflow: "hidden",
            "&::before": {
              content: '""',
              position: "absolute",
              inset: 0,
              background:
                "radial-gradient(520px 220px at 15% 20%, rgba(255,255,255,0.60), rgba(255,255,255,0) 60%), radial-gradient(420px 220px at 92% 35%, rgba(255,255,255,0.35), rgba(255,255,255,0) 60%)",
              pointerEvents: "none",
            },
          }}
        >
          <CardContent>
            <Stack direction="row" spacing={1} sx={{ alignItems: "center" }}>
              <TipsAndUpdatesRoundedIcon color="primary" />
              <Box sx={{ flex: 1 }}>
                <Typography sx={{ fontWeight: 900 }}>Pusat Belajar AgriFlow</Typography>
                <Typography variant="body2" color="text.secondary">
                  Panduan budidaya, video lapangan, dan materi bisnis untuk petani modern.
                </Typography>
              </Box>
            </Stack>
            <Stack direction="row" spacing={1} sx={{ mt: 1.1, flexWrap: "wrap" }}>
              <Chip size="small" label={badge.label} color={badge.color as any} />
              <Chip size="small" label={`${guidesFiltered.length} panduan`} variant="outlined" />
              <Chip size="small" label={`${videosFiltered.length} video`} variant="outlined" />
            </Stack>
            <TextField
              size="small"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Cari: cabai, padi, HPP, pupuk, negosiasi…"
              fullWidth
              sx={{ mt: 1.2 }}
            />
          </CardContent>
        </Card>

        <Tabs
          value={tab}
          onChange={(_, v) => setTab(v)}
          variant="scrollable"
          allowScrollButtonsMobile
          sx={{
            "& .MuiTab-root": { fontWeight: 900, minHeight: 44 },
            "& .MuiTabs-indicator": { height: 3, borderRadius: 99 },
          }}
        >
          <Tab value="panduan" label="Panduan" icon={<MenuBookRoundedIcon />} iconPosition="start" />
          <Tab value="berdasi" label="Petani Berdasi" icon={<WorkspacePremiumRoundedIcon />} iconPosition="start" />
          <Tab value="video" label="Video" icon={<OndemandVideoRoundedIcon />} iconPosition="start" />
          <Tab value="kisah" label="Kisah" icon={<AutoStoriesRoundedIcon />} iconPosition="start" />
        </Tabs>

        {tab === "panduan" ? (
          <>
            <Stack direction="row" spacing={1} sx={{ alignItems: "center" }}>
              <Typography sx={{ fontWeight: 900, flex: 1 }}>Panduan Budidaya</Typography>
              <Button size="small" variant="outlined" onClick={() => nav("/recommend")}>
                Rekomendasi Musim
              </Button>
            </Stack>

            {guidesFiltered.map((g) => (
              <Card key={g.id} variant="outlined" sx={{ borderRadius: 4 }}>
                <CardActionArea onClick={() => nav(`/learn/${g.commodity.toLowerCase()}`)}>
                  <CardContent>
                    <Stack direction="row" spacing={1.2} sx={{ alignItems: "center" }}>
                      <MenuBookRoundedIcon color="secondary" />
                      <Box sx={{ flex: 1 }}>
                        <Typography sx={{ fontWeight: 900 }}>{g.title}</Typography>
                        <Typography variant="body2" color="text.secondary">
                          {g.subtitle}
                        </Typography>
                      </Box>
                      <Chip size="small" label={`${g.steps.length} tahap`} />
                    </Stack>
                  </CardContent>
                </CardActionArea>
              </Card>
            ))}
          </>
        ) : null}

        {tab === "berdasi" ? (
          <>
            <Card variant="outlined" sx={{ borderRadius: 4 }}>
              <CardContent>
                <Stack direction="row" spacing={1} sx={{ alignItems: "center" }}>
                  <WorkspacePremiumRoundedIcon color="primary" />
                  <Box sx={{ flex: 1 }}>
                    <Typography sx={{ fontWeight: 900 }}>{petaniBerdasiTrack.title}</Typography>
                    <Typography variant="body2" color="text.secondary">
                      {petaniBerdasiTrack.subtitle}
                    </Typography>
                  </Box>
                </Stack>
              </CardContent>
            </Card>

            {petaniBerdasiTrack.lessons.map((l) => (
              <Accordion key={l.id} disableGutters sx={{ borderRadius: 4, border: "1px solid rgba(16,24,40,0.10)", "&:before": { display: "none" } }}>
                <AccordionSummary expandIcon={<ExpandMoreRoundedIcon />}>
                  <Stack direction="row" spacing={1} sx={{ alignItems: "center", width: "100%" }}>
                    <Typography sx={{ fontWeight: 900, flex: 1 }}>{l.title}</Typography>
                    <Chip size="small" label={done.has(l.id) ? "Selesai" : "Belum"} color={done.has(l.id) ? "success" : "default"} />
                  </Stack>
                </AccordionSummary>
                <AccordionDetails>
                  <Typography variant="body2" color="text.secondary">
                    <b>Tujuan:</b> {l.goal}
                  </Typography>
                  <Divider sx={{ my: 1.2 }} />
                  <Typography sx={{ fontWeight: 900, mb: 0.6 }}>Yang dipelajari</Typography>
                  <Stack spacing={0.4}>
                    {l.takeaways.map((t) => (
                      <Typography key={t} variant="body2" color="text.secondary">
                        • {t}
                      </Typography>
                    ))}
                  </Stack>
                  <Typography sx={{ fontWeight: 900, mt: 1.2, mb: 0.6 }}>Praktik</Typography>
                  <Stack spacing={0.4}>
                    {l.practice.map((t) => (
                      <Typography key={t} variant="body2" color="text.secondary">
                        • {t}
                      </Typography>
                    ))}
                  </Stack>
                  <Stack direction="row" spacing={1} sx={{ mt: 1.4, flexWrap: "wrap" }}>
                    <Button
                      variant="contained"
                      onClick={async () => {
                        await toggleLessonDone(l.id);
                        const p = await getLearnProgress();
                        setDone(new Set(p.completedLessonIds ?? []));
                      }}
                    >
                      {done.has(l.id) ? "Batalkan selesai" : "Tandai selesai"}
                    </Button>
                    <Button variant="outlined" onClick={() => nav("/reports")}>
                      Buka Laporan
                    </Button>
                    <Button variant="outlined" onClick={() => nav("/price")}>
                      Buka Harga
                    </Button>
                  </Stack>
                </AccordionDetails>
              </Accordion>
            ))}
          </>
        ) : null}

        {tab === "video" ? (
          <>
            {saved.size ? (
              <Card variant="outlined" sx={{ borderRadius: 4 }}>
                <CardContent>
                  <Typography sx={{ fontWeight: 900 }}>Tersimpan</Typography>
                  <Stack direction="row" spacing={1} sx={{ mt: 1, overflowX: "auto", pb: 0.5 }}>
                    {Array.from(saved)
                      .map((id) => learnVideos.find((v) => v.id === id))
                      .filter(Boolean)
                      .slice(0, 10)
                      .map((v) => (
                        <Chip key={v!.id} label={v!.title.slice(0, 18) + "…"} onClick={() => setQ(v!.title)} />
                      ))}
                  </Stack>
                </CardContent>
              </Card>
            ) : null}
            {recent.length ? (
              <Card variant="outlined" sx={{ borderRadius: 4 }}>
                <CardContent>
                  <Typography sx={{ fontWeight: 900 }}>Terakhir ditonton</Typography>
                  <Stack direction="row" spacing={1} sx={{ mt: 1, overflowX: "auto", pb: 0.5 }}>
                    {recent
                      .map((id) => learnVideos.find((v) => v.id === id))
                      .filter(Boolean)
                      .slice(0, 8)
                      .map((v) => (
                        <Chip key={v!.id} label={v!.title.slice(0, 18) + "…"} onClick={() => setQ(v!.title)} />
                      ))}
                  </Stack>
                </CardContent>
              </Card>
            ) : null}

            {!q.trim() ? (
              <Card
                sx={{
                  borderRadius: 4,
                  border: "1px solid rgba(16,24,40,0.10)",
                  background: "linear-gradient(135deg, rgba(46,125,50,0.12), rgba(251,192,45,0.10), rgba(21,101,192,0.08))",
                }}
              >
                <CardContent>
                  <Stack direction="row" spacing={1} sx={{ alignItems: "center" }}>
                    <Box sx={{ flex: 1, minWidth: 0 }}>
                      <Typography sx={{ fontWeight: 900 }}>{playlistMulaiDariNol7Hari.title}</Typography>
                      <Typography variant="body2" color="text.secondary" sx={{ mt: 0.3 }}>
                        {playlistMulaiDariNol7Hari.subtitle}
                      </Typography>
                    </Box>
                    <Button
                      size="small"
                      variant="contained"
                      onClick={() => {
                        const first = playlistMulaiDariNol7Hari.days[0];
                        if (!first) return;
                        setActiveVideoId(first.videoId);
                        setOpenVideo(true);
                      }}
                    >
                      Mulai
                    </Button>
                  </Stack>

                  <Box
                    sx={{
                      mt: 1.2,
                      display: "flex",
                      gap: 1,
                      overflowX: "auto",
                      pb: 0.5,
                      scrollSnapType: "x mandatory",
                      "&::-webkit-scrollbar": { height: 6 },
                      "&::-webkit-scrollbar-thumb": { background: "rgba(16,24,40,0.12)", borderRadius: 99 },
                    }}
                  >
                    {playlistMulaiDariNol7Hari.days.map((d) => {
                      const v = learnVideos.find((x) => x.id === d.videoId);
                      if (!v) return null;
                      const isWatched = watched.has(v.id);
                      return (
                        <Card
                          key={d.day}
                          variant="outlined"
                          sx={{
                            minWidth: 280,
                            borderRadius: 3,
                            overflow: "hidden",
                            bgcolor: "rgba(255,255,255,0.74)",
                            scrollSnapAlign: "start",
                          }}
                        >
                          <CardActionArea
                            onClick={() => {
                              setActiveVideoId(v.id);
                              setOpenVideo(true);
                            }}
                          >
                            <CardContent sx={{ py: 1.1 }}>
                              <Stack spacing={0.6}>
                                <Stack direction="row" spacing={1} sx={{ alignItems: "center" }}>
                                  <Chip size="small" color="success" label={`Hari ${d.day}`} />
                                  {isWatched ? <Chip size="small" color="info" label="Ditonton" variant="outlined" /> : null}
                                  <Box sx={{ flex: 1 }} />
                                  <Chip size="small" icon={<PlayCircleRoundedIcon />} label="Putar" variant="outlined" />
                                </Stack>
                                <Typography sx={{ fontWeight: 900 }} noWrap>
                                  {d.label}
                                </Typography>
                                <Typography variant="caption" color="text.secondary" noWrap>
                                  {v.title}
                                </Typography>
                              </Stack>
                            </CardContent>
                          </CardActionArea>
                        </Card>
                      );
                    })}
                  </Box>
                </CardContent>
              </Card>
            ) : null}

            {(videoTag === "Semua" || videoTag === "Cabai" || videoTag === "Cabai Keriting") ? (
              <Card variant="outlined" sx={{ borderRadius: 4 }}>
                <CardContent>
                  <Typography sx={{ fontWeight: 900 }}>Rekomendasi Cabai Merah Keriting</Typography>
                  <Typography variant="body2" color="text.secondary" sx={{ mt: 0.4 }}>
                    Dipilih khusus untuk komoditas yang paling sering dijual: mulai dari budidaya sampai strategi varietas.
                  </Typography>
                  <Stack spacing={0.8} sx={{ mt: 1.1 }}>
                    {learnVideos
                      .filter((v) => v.tags.includes("Cabai Keriting"))
                      .slice(0, 4)
                      .map((v) => (
                        <Card key={v.id} variant="outlined" sx={{ borderRadius: 3 }}>
                          <CardActionArea
                            onClick={() => {
                              setActiveVideoId(v.id);
                              setOpenVideo(true);
                            }}
                          >
                            <CardContent sx={{ py: 1.1 }}>
                              <Stack direction="row" spacing={1} sx={{ alignItems: "center" }}>
                                <Chip size="small" color="success" label="CMK" />
                                <Box sx={{ flex: 1, minWidth: 0 }}>
                                  <Typography sx={{ fontWeight: 900 }} noWrap>
                                    {v.title}
                                  </Typography>
                                  <Typography variant="caption" color="text.secondary" noWrap>
                                    {v.channel ?? "YouTube"} • {v.minutes ? `${v.minutes} menit` : "Video"}
                                  </Typography>
                                </Box>
                                <Chip size="small" icon={<PlayCircleRoundedIcon />} label="Putar" variant="outlined" />
                              </Stack>
                            </CardContent>
                          </CardActionArea>
                        </Card>
                      ))}
                  </Stack>
                </CardContent>
              </Card>
            ) : null}

            <Typography sx={{ fontWeight: 900 }}>Kategori</Typography>
            <Stack direction="row" spacing={1} sx={{ overflowX: "auto", pb: 0.5 }}>
              {videoTags.map((t) => (
                <Chip
                  key={t}
                  label={t}
                  color={videoTag === t ? "success" : "default"}
                  variant={videoTag === t ? "filled" : "outlined"}
                  onClick={() => setVideoTag(t)}
                />
              ))}
            </Stack>

            <Typography sx={{ fontWeight: 900 }}>Video pilihan</Typography>
            <Box sx={{ display: "grid", gridTemplateColumns: "1fr", gap: 1 }}>
              {videosByTag.map((v) => {
                const thumb = `https://img.youtube.com/vi/${v.id}/hqdefault.jpg`;
                return (
                  <Card key={v.id} variant="outlined" sx={{ borderRadius: 4, overflow: "hidden" }}>
                    <CardActionArea
                      onClick={() => {
                        setActiveVideoId(v.id);
                        setOpenVideo(true);
                      }}
                    >
                      <Box
                        sx={{
                          height: 160,
                          backgroundImage: `url(${thumb})`,
                          backgroundSize: "cover",
                          backgroundPosition: "center",
                          position: "relative",
                        }}
                      >
                        <Box
                          sx={{
                            position: "absolute",
                            inset: 0,
                            background:
                              "linear-gradient(180deg, rgba(0,0,0,0.00) 0%, rgba(0,0,0,0.45) 100%)",
                          }}
                        />
                        <Box sx={{ position: "absolute", right: 12, bottom: 12, display: "flex", alignItems: "center", gap: 1 }}>
                          <Chip
                            size="small"
                            icon={<PlayCircleRoundedIcon />}
                            label="Putar"
                            sx={{ bgcolor: "rgba(255,255,255,0.88)" }}
                          />
                        </Box>
                      </Box>
                      <CardContent>
                        <Stack spacing={0.4}>
                          <Stack direction="row" spacing={1} sx={{ alignItems: "center" }}>
                            <Typography sx={{ fontWeight: 900, flex: 1 }} noWrap>
                              {v.title}
                            </Typography>
                            <Chip
                              size="small"
                              label={saved.has(v.id) ? "Tersimpan" : "Simpan"}
                              variant={saved.has(v.id) ? "filled" : "outlined"}
                              color={saved.has(v.id) ? "success" : "default"}
                              onClick={async (e) => {
                                e.preventDefault();
                                e.stopPropagation();
                                await toggleVideoSaved(v.id);
                                const p = await getLearnProgress();
                                setSaved(new Set(p.savedVideoIds ?? []));
                              }}
                            />
                          </Stack>
                          <Typography variant="caption" color="text.secondary">
                            {v.channel ?? "YouTube"} • {v.minutes ? `${v.minutes} menit` : "Video"}
                          </Typography>
                          <Stack direction="row" spacing={0.8} sx={{ flexWrap: "wrap", mt: 0.4 }}>
                            {v.tags.slice(0, 3).map((t) => (
                              <Chip key={t} size="small" label={t} variant="outlined" />
                            ))}
                          </Stack>
                        </Stack>
                      </CardContent>
                    </CardActionArea>
                  </Card>
                );
              })}
            </Box>
          </>
        ) : null}

        {tab === "kisah" ? (
          <>
            {savedStories.size ? (
              <Card variant="outlined" sx={{ borderRadius: 4 }}>
                <CardContent>
                  <Typography sx={{ fontWeight: 900 }}>Tersimpan</Typography>
                  <Stack spacing={0.8} sx={{ mt: 1 }}>
                    {Array.from(savedStories)
                      .map((id) => learnStories.find((s) => s.id === id))
                      .filter(Boolean)
                      .slice(0, 5)
                      .map((s) => (
                        <Stack key={s!.id} direction="row" spacing={1} sx={{ alignItems: "center" }}>
                          <Typography sx={{ fontWeight: 800, flex: 1 }} noWrap>
                            {s!.title}
                          </Typography>
                          <Button size="small" variant="outlined" onClick={() => window.open(s!.url, "_blank", "noopener,noreferrer")}>
                            Buka
                          </Button>
                        </Stack>
                      ))}
                  </Stack>
                </CardContent>
              </Card>
            ) : null}

            {storiesFiltered.map((s) => (
              <Card key={s.id} variant="outlined" sx={{ borderRadius: 4 }}>
                <CardContent>
                  <Typography sx={{ fontWeight: 900 }}>{s.title}</Typography>
                  <Typography variant="body2" color="text.secondary" sx={{ mt: 0.4 }}>
                    {s.subtitle}
                  </Typography>
                  <Stack direction="row" spacing={1} sx={{ mt: 1, flexWrap: "wrap", alignItems: "center" }}>
                    <Chip size="small" label={s.type} variant="outlined" />
                    {s.tags.slice(0, 3).map((t) => (
                      <Chip key={t} size="small" label={t} />
                    ))}
                    <Box sx={{ flex: 1 }} />
                    <Chip
                      size="small"
                      label={savedStories.has(s.id) ? "Tersimpan" : "Simpan"}
                      variant={savedStories.has(s.id) ? "filled" : "outlined"}
                      color={savedStories.has(s.id) ? "success" : "default"}
                      onClick={async () => {
                        await toggleStorySaved(s.id);
                        const p = await getLearnProgress();
                        setSavedStories(new Set(p.savedStoryIds ?? []));
                      }}
                    />
                    <Button size="small" variant="outlined" onClick={() => window.open(s.url, "_blank", "noopener,noreferrer")}>
                      Buka
                    </Button>
                  </Stack>
                </CardContent>
              </Card>
            ))}
          </>
        ) : null}

        <BottomSheet
          open={openVideo}
          onClose={() => setOpenVideo(false)}
          title={activeVideo?.title ?? "Video"}
          subtitle={activeVideo?.channel ? `${activeVideo.channel}${activeVideo.minutes ? ` • ${activeVideo.minutes} menit` : ""}` : "Pemutar video"}
        >
          {activeVideo ? (
            <Stack spacing={1.2}>
              <Suspense fallback={<Typography variant="body2" color="text.secondary">Memuat pemutar…</Typography>}>
                <LazyYouTube videoId={activeVideo.id} title={activeVideo.title} />
              </Suspense>
              <Stack direction="row" spacing={1} sx={{ flexWrap: "wrap" }}>
                <Button
                  variant={saved.has(activeVideo.id) ? "contained" : "outlined"}
                  color={saved.has(activeVideo.id) ? "success" : "primary"}
                  onClick={async () => {
                    await toggleVideoSaved(activeVideo.id);
                    const p = await getLearnProgress();
                    setSaved(new Set(p.savedVideoIds ?? []));
                  }}
                >
                  {saved.has(activeVideo.id) ? "Tersimpan" : "Simpan"}
                </Button>
                <Button variant="outlined" onClick={() => window.open(`https://www.youtube.com/watch?v=${activeVideo.id}`, "_blank", "noopener,noreferrer")}>
                  Buka YouTube
                </Button>
              </Stack>
            </Stack>
          ) : (
            <Typography variant="body2" color="text.secondary">
              Pilih video untuk diputar.
            </Typography>
          )}
        </BottomSheet>
      </Stack>
    </AppShell>
  );
}
