import {
  Box,
  Button,
  Chip,
  Divider,
  MenuItem,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import PaidRoundedIcon from "@mui/icons-material/PaidRounded";
import ScienceRoundedIcon from "@mui/icons-material/ScienceRounded";
import AgricultureRoundedIcon from "@mui/icons-material/AgricultureRounded";
import ShoppingBasketRoundedIcon from "@mui/icons-material/ShoppingBasketRounded";
import { motion } from "framer-motion";
import React, { useMemo, useState } from "react";
import { addActivity, addExpense, addHarvest, addSale } from "../../state/txStore";
import { useKios } from "../../state/kiosStore";

function todayISO() {
  const d = new Date();
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const dd = String(d.getDate()).padStart(2, "0");
  return `${yyyy}-${mm}-${dd}`;
}

export type TabKey = "biaya" | "aktivitas" | "panen" | "jual";

export function TxForms({
  seasonId,
  tab,
  onSaved,
}: {
  seasonId: string;
  tab: TabKey;
  onSaved: () => void;
}) {
  return (
    <Box>
      {tab === "biaya" ? <ExpenseForm seasonId={seasonId} onSaved={onSaved} /> : null}
      {tab === "aktivitas" ? <ActivityForm seasonId={seasonId} onSaved={onSaved} /> : null}
      {tab === "panen" ? <HarvestForm seasonId={seasonId} onSaved={onSaved} /> : null}
      {tab === "jual" ? <SaleForm seasonId={seasonId} onSaved={onSaved} /> : null}
    </Box>
  );
}

function Header({
  icon,
  title,
  subtitle,
}: {
  icon: React.ReactNode;
  title: string;
  subtitle: string;
}) {
  return (
    <Stack direction="row" spacing={1} sx={{ alignItems: "center" }}>
      <Box
        component={motion.div}
        initial={{ scale: 0.9, rotate: -6, opacity: 0 }}
        animate={{ scale: 1, rotate: 0, opacity: 1 }}
        transition={{ duration: 0.2 }}
        sx={{
          width: 44,
          height: 44,
          borderRadius: 3,
          display: "grid",
          placeItems: "center",
          bgcolor: "rgba(46,125,50,0.10)",
          color: "primary.main",
        }}
      >
        {icon}
      </Box>
      <Box sx={{ flex: 1 }}>
        <Typography sx={{ fontWeight: 900 }}>{title}</Typography>
        <Typography variant="body2" color="text.secondary">
          {subtitle}
        </Typography>
      </Box>
    </Stack>
  );
}

function ExpenseForm({ seasonId, onSaved }: { seasonId: string; onSaved: () => void }) {
  const { names: kiosNames } = useKios();
  const [date, setDate] = useState(todayISO());
  const [category, setCategory] = useState<"Pupuk" | "Obat" | "Benih" | "Tenaga kerja" | "Transport" | "Sewa alat" | "Lainnya">("Pupuk");
  const [amount, setAmount] = useState<number>(200000);
  const [payment, setPayment] = useState<"Cash" | "Hutang">("Hutang");
  const [vendor, setVendor] = useState("Kios A");
  const [note, setNote] = useState("");

  const templates = useMemo(
    () => [
      { label: "NPK", category: "Pupuk" as const, amount: 200000, payment: "Hutang" as const, vendor: "Kios A" },
      { label: "Urea/ZA", category: "Pupuk" as const, amount: 150000, payment: "Hutang" as const, vendor: "Kios A" },
      { label: "Obat jamur", category: "Obat" as const, amount: 120000, payment: "Cash" as const, vendor: "" },
      { label: "Tenaga kerja", category: "Tenaga kerja" as const, amount: 250000, payment: "Cash" as const, vendor: "" },
    ],
    [],
  );

  const canSave = amount > 0 && date.length > 0 && (payment === "Cash" || vendor.trim().length > 0);

  return (
    <Stack spacing={1.4}>
      <Header icon={<PaidRoundedIcon />} title="Tambah Biaya" subtitle="Cepat, fokus 3 input: tanggal–kategori–nominal." />

      <Stack direction="row" spacing={1} sx={{ flexWrap: "wrap" }}>
        {templates.map((t) => (
          <Chip
            key={t.label}
            label={t.label}
            variant="outlined"
            onClick={() => {
              setCategory(t.category);
              setAmount(t.amount);
              setPayment(t.payment);
              setVendor(t.vendor);
            }}
          />
        ))}
      </Stack>

      <Divider />

      <Stack spacing={1.2}>
        <TextField size="small" label="Tanggal" type="date" value={date} onChange={(e) => setDate(e.target.value)} />
        <TextField
          select
          size="small"
          label="Kategori"
          value={category}
          onChange={(e) => setCategory(e.target.value as any)}
        >
          {["Pupuk", "Obat", "Benih", "Tenaga kerja", "Transport", "Sewa alat", "Lainnya"].map((x) => (
            <MenuItem key={x} value={x}>
              {x}
            </MenuItem>
          ))}
        </TextField>
        <TextField
          size="small"
          label="Nominal (Rp)"
          type="number"
          value={amount}
          onChange={(e) => setAmount(Number(e.target.value))}
          slotProps={{ htmlInput: { min: 0, step: 1000 } }}
        />

        <Stack direction="row" spacing={1}>
          <Button
            fullWidth
            variant={payment === "Cash" ? "contained" : "outlined"}
            onClick={() => setPayment("Cash")}
          >
            Cash
          </Button>
          <Button
            fullWidth
            variant={payment === "Hutang" ? "contained" : "outlined"}
            color="warning"
            onClick={() => setPayment("Hutang")}
          >
            Hutang
          </Button>
        </Stack>

        {payment === "Hutang" ? (
          <Stack spacing={1}>
            {kiosNames.length ? (
              <Stack direction="row" spacing={1} sx={{ overflowX: "auto", pb: 0.5 }}>
                {kiosNames.slice(0, 10).map((k) => (
                  <Chip
                    key={k}
                    size="small"
                    label={k}
                    color={vendor === k ? "success" : "default"}
                    variant={vendor === k ? "filled" : "outlined"}
                    onClick={() => setVendor(k)}
                  />
                ))}
              </Stack>
            ) : null}
            <TextField
              size="small"
              label="Vendor kios (wajib)"
              value={vendor}
              onChange={(e) => setVendor(e.target.value)}
              placeholder="Contoh: Kios Sumber Tani"
            />
          </Stack>
        ) : null}

        <TextField
          size="small"
          label="Catatan (opsional)"
          value={note}
          onChange={(e) => setNote(e.target.value)}
          placeholder="Contoh: pupuk dasar"
        />
      </Stack>

      <Button
        disabled={!canSave}
        variant="contained"
        size="large"
        type="button"
        component={motion.button}
        whileTap={{ scale: 0.98 }}
        onClick={() => {
          addExpense(seasonId, {
            date,
            category,
            amountRp: amount,
            payment,
            vendor: payment === "Hutang" ? vendor : undefined,
            note: note || undefined,
          });
          onSaved();
        }}
      >
        Simpan biaya
      </Button>
    </Stack>
  );
}

function ActivityForm({ seasonId, onSaved }: { seasonId: string; onSaved: () => void }) {
  const [date, setDate] = useState(todayISO());
  const [type, setType] = useState<"Tanam" | "Pemupukan" | "Penyemprotan" | "Penyiangan" | "Pengairan" | "Lainnya">("Pemupukan");
  const [note, setNote] = useState("");

  return (
    <Stack spacing={1.4}>
      <Header icon={<ScienceRoundedIcon />} title="Tambah Aktivitas" subtitle="Log singkat untuk monitoring dan pembinaan ketua." />
      <Stack spacing={1.2}>
        <TextField size="small" label="Tanggal" type="date" value={date} onChange={(e) => setDate(e.target.value)} />
        <TextField select size="small" label="Tipe" value={type} onChange={(e) => setType(e.target.value as any)}>
          {["Tanam", "Pemupukan", "Penyemprotan", "Penyiangan", "Pengairan", "Lainnya"].map((x) => (
            <MenuItem key={x} value={x}>
              {x}
            </MenuItem>
          ))}
        </TextField>
        <TextField
          size="small"
          label="Catatan (opsional)"
          value={note}
          onChange={(e) => setNote(e.target.value)}
          placeholder="Contoh: kocor 1x, dosis sesuai rekomendasi"
          multiline
          minRows={2}
        />
      </Stack>
      <Button
        variant="contained"
        size="large"
        type="button"
        component={motion.button}
        whileTap={{ scale: 0.98 }}
        onClick={() => {
          addActivity(seasonId, { date, activityType: type, note: note || undefined });
          onSaved();
        }}
      >
        Simpan aktivitas
      </Button>
    </Stack>
  );
}

function HarvestForm({ seasonId, onSaved }: { seasonId: string; onSaved: () => void }) {
  const [date, setDate] = useState(todayISO());
  const [qty, setQty] = useState(30);
  const [grade, setGrade] = useState<"A" | "B" | "Campur">("Campur");

  const canSave = qty > 0;

  return (
    <Stack spacing={1.4}>
      <Header icon={<AgricultureRoundedIcon />} title="Tambah Panen" subtitle="Cabai bisa panen bertahap—catat per hari." />
      <Stack spacing={1.2}>
        <TextField size="small" label="Tanggal" type="date" value={date} onChange={(e) => setDate(e.target.value)} />
        <TextField
          size="small"
          label="Qty panen (kg)"
          type="number"
          value={qty}
          onChange={(e) => setQty(Number(e.target.value))}
          slotProps={{ htmlInput: { min: 0, step: 1 } }}
        />
        <TextField select size="small" label="Grade (opsional)" value={grade} onChange={(e) => setGrade(e.target.value as any)}>
          {["A", "B", "Campur"].map((x) => (
            <MenuItem key={x} value={x}>
              {x}
            </MenuItem>
          ))}
        </TextField>
      </Stack>
      <Button
        disabled={!canSave}
        variant="contained"
        size="large"
        color="success"
        type="button"
        component={motion.button}
        whileTap={{ scale: 0.98 }}
        onClick={() => {
          addHarvest(seasonId, { date, qtyKg: qty, grade });
          onSaved();
        }}
      >
        Simpan panen
      </Button>
    </Stack>
  );
}

function SaleForm({ seasonId, onSaved }: { seasonId: string; onSaved: () => void }) {
  const [date, setDate] = useState(todayISO());
  const [qty, setQty] = useState(20);
  const [price, setPrice] = useState(45000);
  const [buyer, setBuyer] = useState("Pengepul A");
  const [deduction, setDeduction] = useState(0);

  const canSave = qty > 0 && price > 0;

  const total = qty * price - deduction;

  return (
    <Stack spacing={1.4}>
      <Header icon={<ShoppingBasketRoundedIcon />} title="Tambah Penjualan" subtitle="Catat harga/kg agar grafik harga dan profit akurat." />
      <Stack spacing={1.2}>
        <TextField size="small" label="Tanggal" type="date" value={date} onChange={(e) => setDate(e.target.value)} />
        <Stack direction="row" spacing={1}>
          <TextField
            size="small"
            label="Qty (kg)"
            type="number"
            value={qty}
            onChange={(e) => setQty(Number(e.target.value))}
            slotProps={{ htmlInput: { min: 0, step: 1 } }}
            fullWidth
          />
          <TextField
            size="small"
            label="Harga/kg"
            type="number"
            value={price}
            onChange={(e) => setPrice(Number(e.target.value))}
            slotProps={{ htmlInput: { min: 0, step: 500 } }}
            fullWidth
          />
        </Stack>
        <TextField
          size="small"
          label="Pembeli (opsional)"
          value={buyer}
          onChange={(e) => setBuyer(e.target.value)}
          placeholder="Contoh: pengepul/pasar"
        />
        <TextField
          size="small"
          label="Potongan (opsional)"
          type="number"
          value={deduction}
          onChange={(e) => setDeduction(Number(e.target.value))}
          slotProps={{ htmlInput: { min: 0, step: 1000 } }}
        />

        <Box sx={{ p: 1.2, borderRadius: 3, bgcolor: "rgba(21,101,192,0.06)", border: "1px solid rgba(21,101,192,0.10)" }}>
          <Typography variant="body2" color="text.secondary">
            Total (estimasi)
          </Typography>
          <Typography sx={{ fontWeight: 900, fontSize: 20 }}>
            Rp {Math.max(0, total).toLocaleString("id-ID")}
          </Typography>
        </Box>
      </Stack>
      <Button
        disabled={!canSave}
        variant="contained"
        size="large"
        color="secondary"
        type="button"
        component={motion.button}
        whileTap={{ scale: 0.98 }}
        onClick={() => {
          addSale(seasonId, {
            date,
            qtyKg: qty,
            pricePerKg: price,
            buyer: buyer || undefined,
            deductionRp: deduction || undefined,
          });
          onSaved();
        }}
      >
        Simpan penjualan
      </Button>
    </Stack>
  );
}
