export type Group = {
  id: string;
  name: string;
  village: string;
  leaderName: string;
  membersCount: number;
  // seasons that contribute to group performance (mock)
  seasonIds: string[];
};

export const mockGroups: Group[] = [
  {
    id: "g1",
    name: "Kelompok Tani Sukses",
    village: "Desa Suka Maju",
    leaderName: "Pak Budi",
    membersCount: 23,
    seasonIds: ["season-1", "season-2", "season-3"],
  },
  {
    id: "g2",
    name: "Gapoktan Harapan",
    village: "Desa Mekar Jaya",
    leaderName: "Bu Rina",
    membersCount: 41,
    seasonIds: ["season-2", "season-3"],
  },
  {
    id: "g3",
    name: "Tani Mandiri",
    village: "Desa Karya Baru",
    leaderName: "Pak Andi",
    membersCount: 18,
    seasonIds: ["season-1"],
  },
];

