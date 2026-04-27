export type FarmerProfile = {
  id: string;
  name: string;
  avatarUrl: string; // /public path
};

export type GroupMember = FarmerProfile & {
  role: "Ketua" | "Anggota";
  // kontribusi relatif (0..1) untuk demo perhitungan revenue
  weight: number;
};

const A = "/assets/avatars";

export const farmers: FarmerProfile[] = [
  { id: "u1", name: "Pak Budi", avatarUrl: `${A}/avatar_01.jpg` },
  { id: "u2", name: "Bu Rina", avatarUrl: `${A}/avatar_02.jpg` },
  { id: "u3", name: "Pak Syarif", avatarUrl: `${A}/avatar_03.jpg` },
  { id: "u4", name: "Pak Andi", avatarUrl: `${A}/avatar_04.jpg` },
  { id: "u5", name: "Bu Yati", avatarUrl: `${A}/avatar_05.jpg` },
  { id: "u6", name: "Pak Deni", avatarUrl: `${A}/avatar_06.jpg` },
  { id: "u7", name: "Bu Sari", avatarUrl: `${A}/avatar_02.jpg` },
  { id: "u8", name: "Pak Joko", avatarUrl: `${A}/avatar_01.jpg` },
  { id: "u9", name: "Pak Rudi", avatarUrl: `${A}/avatar_04.jpg` },
  { id: "u10", name: "Bu Lina", avatarUrl: `${A}/avatar_05.jpg` },
];

function pick(id: string) {
  const f = farmers.find((x) => x.id === id);
  if (!f) throw new Error(`Unknown farmer id ${id}`);
  return f;
}

// Mapping anggota per kelompok (untuk demo presentasi)
export const groupMembers: Record<string, GroupMember[]> = {
  g1: [
    { ...pick("u1"), role: "Ketua", weight: 0.22 },
    { ...pick("u3"), role: "Anggota", weight: 0.16 },
    { ...pick("u7"), role: "Anggota", weight: 0.14 },
    { ...pick("u8"), role: "Anggota", weight: 0.12 },
    { ...pick("u9"), role: "Anggota", weight: 0.10 },
    { ...pick("u10"), role: "Anggota", weight: 0.08 },
  ],
  g2: [
    { ...pick("u2"), role: "Ketua", weight: 0.20 },
    { ...pick("u6"), role: "Anggota", weight: 0.18 },
    { ...pick("u4"), role: "Anggota", weight: 0.16 },
    { ...pick("u5"), role: "Anggota", weight: 0.12 },
    { ...pick("u9"), role: "Anggota", weight: 0.10 },
  ],
  g3: [
    { ...pick("u4"), role: "Ketua", weight: 0.25 },
    { ...pick("u3"), role: "Anggota", weight: 0.18 },
    { ...pick("u8"), role: "Anggota", weight: 0.14 },
    { ...pick("u10"), role: "Anggota", weight: 0.10 },
  ],
};

