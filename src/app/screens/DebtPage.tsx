import {
  Box,
  Button,
  Card,
  CardActionArea,
  CardContent,
  Chip,
  Divider,
  MenuItem,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import StorefrontRoundedIcon from "@mui/icons-material/StorefrontRounded";
import ArrowBackRoundedIcon from "@mui/icons-material/ArrowBackRounded";
import WhatsAppIcon from "@mui/icons-material/WhatsApp";
import PaidRoundedIcon from "@mui/icons-material/PaidRounded";
import SettingsRoundedIcon from "@mui/icons-material/SettingsRounded";
import { useEffect, useMemo, useState, useSyncExternalStore } from "react";
import { useNavigate } from "react-router-dom";
import { AppShell } from "../layout/AppShell";
import { BottomSheet } from "../components/BottomSheet";
import { mockFarms, mockSeasons } from "../state/mockData";
import { addDebtPayment, useDebtPayments } from "../state/debtPaymentsStore";
import { computeDebt, fmtRp } from "../state/debtUtils";
import { ensureManySeasonsLoaded, getSeasonSnapshot, getVersion, subscribe, type Tx } from "../state/txStore";
import { addKios, removeKios, updateKios, useKios } from "../state/kiosStore";

export function DebtPage() {
  const nav = useNavigate();
  const txVersion = useSyncExternalStore(subscribe, getVersion, getVersion);
  const { items: payments } = useDebtPayments();
  const { kios, names: kiosNames } = useKios();

  const [open, setOpen] = useState(false);
  const [activeVendor, setActiveVendor] = useState<string | null>(null);
  const [openKios, setOpenKios] = useState(false);
  const [editKiosId, setEditKiosId] = useState<string | null>(null);

  const [payVendor, setPayVendor] = useState("Kios A");
  const [payAmount, setPayAmount] = useState<number>(100000);
  const [payDate, setPayDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [paySeason, setPaySeason] = useState<string>("(umum)");
  const [payNote, setPayNote] = useState("");

  const [newKiosName, setNewKiosName] = useState("");
  const [newKiosPhone, setNewKiosPhone] = useState("");
  const [newKiosAddr, setNewKiosAddr] = useState("");

  const seasonIds = useMemo(() => mockSeasons.map((s) => s.id), []);

  // IMPORTANT: load data in effect (jangan saat render), agar tidak memicu setState saat rendering
  useEffect(() => {
    void ensureManySeasonsLoaded(seasonIds);
  }, [seasonIds]);

  const allTxs = useMemo(() => {
    void txVersion;
    const arr: Tx[] = [];
    for (const id of seasonIds) arr.push(...getSeasonSnapshot(id).txs);
    return arr;
  }, [txVersion, seasonIds]);

  const summary = useMemo(() => computeDebt({ allTxs, payments }), [allTxs, payments]);

  const vendorNames = useMemo(() => {
    const set = new Set<string>();
    kiosNames.forEach((n) => set.add(n));
    for (const v of summary.vendors) set.add(v.vendor);
    return Array.from(set.values());
  }, [summary.vendors]);

  const editingKios = useMemo(() => {
    if (!editKiosId) return null;
    return kios.find((k) => k.id === editKiosId) ?? null;
  }, [editKiosId, kios]);

  const active = useMemo(() => {
    if (!activeVendor) return null;
    return summary.vendors.find((v) => v.vendor === activeVendor) ?? null;
  }, [activeVendor, summary.vendors]);

  const buildWa = () => {
    const lines: string[] = [];
    lines.push(`AgriFlow — Hutang Kios`);
    lines.push(`Total outstanding: ${fmtRp(summary.totalOutstanding)}`);
    lines.push(`Total hutang: ${fmtRp(summary.totalBorrowed)} • Total bayar: ${fmtRp(summary.totalRepaid)}`);
    lines.push("");
    summary.vendors.slice(0, 10).forEach((v, i) => {
      lines.push(`${i + 1}) ${v.vendor}: ${fmtRp(v.outstandingRp)} (hutang ${fmtRp(v.borrowedRp)} • bayar ${fmtRp(v.repaidRp)})`);
    });
    return lines.join("\n");
  };

  return (
    <AppShell title="Hutang Kios">
      <Stack spacing={1.4}>
        <Button startIcon={<ArrowBackRoundedIcon />} onClick={() => nav(-1)} sx={{ alignSelf: "flex-start" }}>
          Kembali
        </Button>

        <Card
          sx={{
            borderRadius: 4,
            border: "1px solid rgba(16,24,40,0.10)",
            background: "linear-gradient(135deg, rgba(237,108,2,0.14), rgba(46,125,50,0.08), rgba(21,101,192,0.08))",
          }}
        >
          <CardContent>
            <Stack direction="row" spacing={1} sx={{ alignItems: "center" }}>
              <Box
                sx={{
                  width: 44,
                  height: 44,
                  borderRadius: 3,
                  display: "grid",
                  placeItems: "center",
                  bgcolor: "rgba(255,255,255,0.65)",
                  border: "1px solid rgba(16,24,40,0.08)",
                }}
              >
                <StorefrontRoundedIcon color="primary" />
              </Box>
              <Box sx={{ flex: 1 }}>
                <Typography sx={{ fontWeight: 900 }}>Ringkasan Hutang Kios</Typography>
                <Typography variant="body2" color="text.secondary">
                  Outstanding total: <b>{fmtRp(summary.totalOutstanding)}</b>
                </Typography>
              </Box>
              <Button
                size="small"
                variant="outlined"
                startIcon={<WhatsAppIcon />}
                onClick={() => {
                  const msg = buildWa();
                  navigator.clipboard?.writeText(msg).catch(() => {});
                  window.open(`https://wa.me/?text=${encodeURIComponent(msg)}`, "_blank", "noopener,noreferrer");
                }}
              >
                Share
              </Button>
              <Button
                size="small"
                variant="outlined"
                startIcon={<SettingsRoundedIcon />}
                onClick={() => {
                  setEditKiosId(null);
                  setOpenKios(true);
                }}
              >
                Kelola Kios
              </Button>
            </Stack>

            <Stack direction="row" spacing={1} sx={{ mt: 1.1, flexWrap: "wrap" }}>
              <Chip size="small" label={`Total hutang: ${fmtRp(summary.totalBorrowed)}`} variant="outlined" />
              <Chip size="small" label={`Total bayar: ${fmtRp(summary.totalRepaid)}`} variant="outlined" />
              <Chip size="small" label={`${summary.vendors.length} kios`} />
            </Stack>
          </CardContent>
        </Card>

        <Typography sx={{ fontWeight: 900 }}>Per kios</Typography>
        <Stack spacing={1.1}>
          {summary.vendors.map((v) => (
            <Card key={v.vendor} variant="outlined" sx={{ borderRadius: 4 }}>
              <CardActionArea
                onClick={() => {
                  setActiveVendor(v.vendor);
                  setOpen(true);
                }}
              >
                <CardContent>
                  <Stack direction="row" spacing={1} sx={{ alignItems: "center" }}>
                    <StorefrontRoundedIcon color={v.outstandingRp > 0 ? "warning" : "success"} />
                    <Box sx={{ flex: 1, minWidth: 0 }}>
                      <Typography sx={{ fontWeight: 900 }} noWrap>
                        {v.vendor}
                      </Typography>
                      <Typography variant="body2" color="text.secondary" noWrap>
                        Hutang {fmtRp(v.borrowedRp)} • Bayar {fmtRp(v.repaidRp)}
                      </Typography>
                    </Box>
                    <Typography sx={{ fontWeight: 900, color: v.outstandingRp > 0 ? "warning.main" : "success.main" }}>
                      {fmtRp(v.outstandingRp)}
                    </Typography>
                  </Stack>
                </CardContent>
              </CardActionArea>
            </Card>
          ))}
          {!summary.vendors.length ? (
            <Card variant="outlined" sx={{ borderRadius: 4 }}>
              <CardContent>
                <Typography sx={{ fontWeight: 900 }}>Belum ada hutang kios</Typography>
                <Typography variant="body2" color="text.secondary" sx={{ mt: 0.4 }}>
                  Jika Anda mencatat Biaya dengan metode pembayaran “Hutang” dan mengisi vendor kios, data akan muncul di sini.
                </Typography>
                <Button sx={{ mt: 1 }} variant="outlined" onClick={() => nav("/input")}>
                  Mulai input biaya
                </Button>
              </CardContent>
            </Card>
          ) : null}
        </Stack>

        <Button
          variant="contained"
          startIcon={<PaidRoundedIcon />}
          onClick={() => {
            setActiveVendor(null);
            setOpen(true);
          }}
        >
          + Catat pembayaran
        </Button>

        <BottomSheet
          open={open}
          onClose={() => setOpen(false)}
          title={active ? `Detail ${active.vendor}` : "Catat pembayaran"}
          subtitle={active ? `Outstanding: ${fmtRp(active.outstandingRp)}` : "Kurangi outstanding hutang kios"}
        >
          <Stack spacing={1.2}>
            <TextField
              select
              size="small"
              label="Kios"
              value={active?.vendor ?? payVendor}
              onChange={(e) => setPayVendor(e.target.value)}
              disabled={!!active}
              fullWidth
            >
              {(active ? [active.vendor] : vendorNames.length ? vendorNames : ["Kios A", "Kios B"]).map((k) => (
                <MenuItem key={k} value={k}>
                  {k}
                </MenuItem>
              ))}
            </TextField>

            <TextField size="small" label="Tanggal bayar" type="date" value={payDate} onChange={(e) => setPayDate(e.target.value)} />
            <TextField
              size="small"
              label="Nominal bayar (Rp)"
              type="number"
              value={payAmount}
              onChange={(e) => setPayAmount(Number(e.target.value))}
              slotProps={{ htmlInput: { min: 0, step: 1000 } }}
            />

            <TextField
              select
              size="small"
              label="Terkait musim (opsional)"
              value={paySeason}
              onChange={(e) => setPaySeason(e.target.value)}
              fullWidth
            >
              <MenuItem value="(umum)">(umum)</MenuItem>
              {mockSeasons.map((s) => {
                const farm = mockFarms.find((f) => f.id === s.farmId);
                return (
                  <MenuItem key={s.id} value={s.id}>
                    {s.commodity} — {farm?.name ?? "Lahan"}
                  </MenuItem>
                );
              })}
            </TextField>

            <TextField size="small" label="Catatan (opsional)" value={payNote} onChange={(e) => setPayNote(e.target.value)} placeholder="Contoh: bayar sebagian" />

            <Button
              variant="contained"
              disabled={(active ? active.vendor : payVendor).trim().length === 0 || payAmount <= 0 || payDate.length === 0}
              onClick={async () => {
                const vendor = (active ? active.vendor : payVendor).trim();
                await addDebtPayment({
                  vendor,
                  date: payDate,
                  amountRp: payAmount,
                  seasonId: paySeason === "(umum)" ? undefined : paySeason,
                  note: payNote || undefined,
                });
                setPayNote("");
                setOpen(false);
              }}
            >
              Simpan pembayaran
            </Button>

            {active ? (
              <>
                <Divider />
                <Typography sx={{ fontWeight: 900 }}>Timeline</Typography>
                <Stack spacing={0.6}>
                  {active.lines.slice(0, 25).map((l, idx) => (
                    <Stack key={idx} direction="row" spacing={1} sx={{ alignItems: "center" }}>
                      <Chip size="small" color={l.kind === "borrow" ? "warning" : "success"} label={l.kind === "borrow" ? "+ Hutang" : "- Bayar"} />
                      <Box sx={{ flex: 1, minWidth: 0 }}>
                        <Typography variant="body2" noWrap>
                          {l.title}
                        </Typography>
                        <Typography variant="caption" color="text.secondary" noWrap>
                          {l.date}
                        </Typography>
                      </Box>
                      <Typography sx={{ fontWeight: 900 }}>{fmtRp(l.amountRp)}</Typography>
                    </Stack>
                  ))}
                </Stack>
              </>
            ) : null}
          </Stack>
        </BottomSheet>

        <BottomSheet
          open={openKios}
          onClose={() => setOpenKios(false)}
          title={editingKios ? `Edit Kios` : "Kelola Kios"}
          subtitle={editingKios ? editingKios.name : "Tambah / ubah daftar kios agar input hutang lebih rapi"}
        >
          <Stack spacing={1.2}>
            {!editingKios ? (
              <>
                <Typography sx={{ fontWeight: 900 }}>Tambah kios</Typography>
                <TextField size="small" label="Nama kios" value={newKiosName} onChange={(e) => setNewKiosName(e.target.value)} placeholder="Contoh: Kios Sumber Tani" />
                <TextField size="small" label="No. WhatsApp (opsional)" value={newKiosPhone} onChange={(e) => setNewKiosPhone(e.target.value)} placeholder="Contoh: 62812xxxx" />
                <TextField size="small" label="Alamat (opsional)" value={newKiosAddr} onChange={(e) => setNewKiosAddr(e.target.value)} placeholder="Contoh: Pasar Desa" />
                <Button
                  variant="contained"
                  disabled={newKiosName.trim().length < 2}
                  onClick={async () => {
                    const name = newKiosName.trim();
                    if (kiosNames.some((x) => x.toLowerCase() === name.toLowerCase())) return;
                    await addKios({
                      name,
                      phone: newKiosPhone.trim() || undefined,
                      address: newKiosAddr.trim() || undefined,
                    });
                    setNewKiosName("");
                    setNewKiosPhone("");
                    setNewKiosAddr("");
                  }}
                >
                  Simpan kios
                </Button>
                <Divider />
                <Typography sx={{ fontWeight: 900 }}>Daftar kios</Typography>
                <Stack spacing={0.8}>
                  {kios.length ? (
                    kios.map((k) => (
                      <Card key={k.id} variant="outlined" sx={{ borderRadius: 3 }}>
                        <CardActionArea onClick={() => setEditKiosId(k.id)}>
                          <CardContent sx={{ py: 1.1 }}>
                            <Stack direction="row" spacing={1} sx={{ alignItems: "center" }}>
                              <StorefrontRoundedIcon color="primary" />
                              <Box sx={{ flex: 1, minWidth: 0 }}>
                                <Typography sx={{ fontWeight: 900 }} noWrap>
                                  {k.name}
                                </Typography>
                                <Typography variant="caption" color="text.secondary" noWrap>
                                  {k.phone ? `WA: ${k.phone}` : "Tanpa WA"}{k.address ? ` • ${k.address}` : ""}
                                </Typography>
                              </Box>
                              <Chip size="small" label="Edit" variant="outlined" />
                            </Stack>
                          </CardContent>
                        </CardActionArea>
                      </Card>
                    ))
                  ) : (
                    <Typography variant="body2" color="text.secondary">
                      Belum ada kios tersimpan. Tambahkan kios agar vendor hutang tinggal pilih.
                    </Typography>
                  )}
                </Stack>
              </>
            ) : (
              <>
                <TextField
                  size="small"
                  label="Nama kios"
                  value={editingKios.name}
                  onChange={(e) => void updateKios(editingKios.id, { name: e.target.value })}
                />
                <TextField
                  size="small"
                  label="No. WhatsApp (opsional)"
                  value={editingKios.phone ?? ""}
                  onChange={(e) => void updateKios(editingKios.id, { phone: e.target.value || undefined })}
                />
                <TextField
                  size="small"
                  label="Alamat (opsional)"
                  value={editingKios.address ?? ""}
                  onChange={(e) => void updateKios(editingKios.id, { address: e.target.value || undefined })}
                />
                <Stack direction="row" spacing={1}>
                  <Button variant="outlined" fullWidth onClick={() => setEditKiosId(null)}>
                    Kembali
                  </Button>
                  <Button
                    color="error"
                    variant="contained"
                    fullWidth
                    onClick={async () => {
                      await removeKios(editingKios.id);
                      setEditKiosId(null);
                    }}
                  >
                    Hapus
                  </Button>
                </Stack>
              </>
            )}
          </Stack>
        </BottomSheet>
      </Stack>
    </AppShell>
  );
}
