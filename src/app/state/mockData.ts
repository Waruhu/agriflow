export type Role = "farmer" | "leader";

export type Farm = {
  id: string;
  name: string;
  areaHa: number;
  note?: string;
};

export type Season = {
  id: string;
  farmId: string;
  commodity: "Cabai" | "Jagung" | "Tomat" | "Padi" | "Sayur";
  status: "active" | "closed";
  startDate: string; // ISO
  consentDetailToLeader: boolean;
  // mock business outcome (untuk histori lahan)
  result?: {
    yieldKg?: number; // total panen
    revenueRp?: number;
    costRp?: number;
    notes?: string;
  };
};

export type Member = {
  id: string;
  name: string;
  flags?: string[];
};

export const mockFarms: Farm[] = [
  { id: "farm-a", name: "Lahan A (Dekat Sungai)", areaHa: 0.5, note: "Sinyal bagus" },
  { id: "farm-b", name: "Lahan B (Belakang Rumah)", areaHa: 0.3 },
  { id: "farm-c", name: "Lahan C (Kebun Lama)", areaHa: 0.2 },
];

export const mockSeasons: Season[] = [
  {
    id: "season-1",
    farmId: "farm-a",
    commodity: "Cabai",
    status: "active",
    startDate: "2026-01-10",
    consentDetailToLeader: true,
    result: { notes: "Sedang berjalan, target panen bertahap." },
  },
  {
    id: "season-2",
    farmId: "farm-a",
    commodity: "Jagung",
    status: "closed",
    startDate: "2025-09-01",
    consentDetailToLeader: false,
    result: { yieldKg: 1850, revenueRp: 7600000, costRp: 3900000, notes: "Panen bagus, biaya input terkendali." },
  },
  {
    id: "season-3",
    farmId: "farm-b",
    commodity: "Tomat",
    status: "active",
    startDate: "2026-02-01",
    consentDetailToLeader: false,
    result: { notes: "Perlu kontrol OPT saat hujan." },
  },
];

export const mockMembers: Member[] = [
  { id: "m1", name: "Anggota A", flags: ["Hutang tinggi"] },
  { id: "m2", name: "Anggota B", flags: ["Biaya obat naik"] },
  { id: "m3", name: "Anggota C", flags: ["Panen belum dicatat"] },
];
