import { Avatar, Box, Card, CardContent, Chip, Typography } from "@mui/material";
import { motion } from "framer-motion";
import type { Tx } from "../../state/txStore";
import { IconActivity, IconExpense, IconHarvest, IconSale } from "./TxVisuals";

function formatRp(n: number) {
  return `Rp ${Math.round(n).toLocaleString("id-ID")}`;
}

function typeMeta(tx: Tx) {
  if (tx.type === "expense") return { label: "Biaya", icon: <IconExpense fontSize="small" />, color: "#2E7D32", tint: "rgba(46,125,50,0.14)" };
  if (tx.type === "activity") return { label: "Aktivitas", icon: <IconActivity fontSize="small" />, color: "#1565C0", tint: "rgba(21,101,192,0.14)" };
  if (tx.type === "harvest") return { label: "Panen", icon: <IconHarvest fontSize="small" />, color: "#2e7d32", tint: "rgba(46,125,50,0.14)" };
  return { label: "Jual", icon: <IconSale fontSize="small" />, color: "#ed6c02", tint: "rgba(237,108,2,0.14)" };
}

export function TxCard({ tx }: { tx: Tx }) {
  const meta = typeMeta(tx);

  const { title, subtitle, chips } = (() => {
    if (tx.type === "expense") {
      const t = `${tx.category}`;
      const s = `${formatRp(tx.amountRp)} • ${tx.payment}${tx.vendor ? ` • ${tx.vendor}` : ""}`;
      const c = [
        <Chip key="d" size="small" label={tx.date} variant="outlined" />,
        <Chip key="p" size="small" label={tx.payment} color={tx.payment === "Hutang" ? "warning" : "default"} />,
      ];
      return { title: t, subtitle: s, chips: c };
    }
    if (tx.type === "activity") {
      const t = tx.activityType;
      const s = tx.note ? tx.note : "Catatan aktivitas";
      const c = [<Chip key="d" size="small" label={tx.date} variant="outlined" />];
      return { title: t, subtitle: s, chips: c };
    }
    if (tx.type === "harvest") {
      const t = `Panen ${tx.qtyKg} kg`;
      const s = tx.grade ? `Grade ${tx.grade}` : "Panen bertahap";
      const c = [<Chip key="d" size="small" label={tx.date} variant="outlined" />];
      return { title: t, subtitle: s, chips: c };
    }
    // sale
    const total = tx.qtyKg * tx.pricePerKg - (tx.deductionRp || 0);
    const t = `Jual ${tx.qtyKg} kg`;
    const s = `${formatRp(tx.pricePerKg)}/kg • Total ${formatRp(total)}`;
    const c = [
      <Chip key="d" size="small" label={tx.date} variant="outlined" />,
      tx.buyer ? <Chip key="b" size="small" label={tx.buyer} variant="outlined" /> : null,
    ].filter(Boolean);
    return { title: t, subtitle: s, chips: c as any };
  })();

  return (
    <Card
      variant="outlined"
      component={motion.div}
      whileHover={{ y: -2 }}
      whileTap={{ scale: 0.99 }}
      transition={{ type: "spring", stiffness: 260, damping: 22 }}
      sx={{
        borderRadius: 4,
        borderColor: "rgba(16,24,40,0.10)",
        background: "linear-gradient(135deg, rgba(255,255,255,0.92), rgba(255,255,255,0.72))",
      }}
    >
      <CardContent sx={{ display: "flex", gap: 1.2 }}>
        <Avatar sx={{ bgcolor: meta.tint, color: meta.color, borderRadius: 3, width: 44, height: 44 }}>
          {meta.icon}
        </Avatar>

        <Box sx={{ flex: 1, minWidth: 0 }}>
          <Typography sx={{ fontWeight: 900 }} noWrap>
            {title}
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mt: 0.25 }} noWrap>
            {subtitle}
          </Typography>
          <Box sx={{ display: "flex", gap: 0.8, mt: 1, flexWrap: "wrap" }}>{chips}</Box>
        </Box>
      </CardContent>
    </Card>
  );
}
