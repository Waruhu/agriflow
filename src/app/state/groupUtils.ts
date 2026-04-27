import { getSeasonReports } from "./reportUtils";
import type { Group } from "./groupsMock";
import { groupMembers } from "./farmersMock";

export type GroupLevel = "Bronze" | "Silver" | "Gold" | "Platinum";

export type GroupStat = {
  groupId: string;
  revenue: number;
  cost: number;
  profit: number;
  level: GroupLevel;
  nextLevel?: { level: GroupLevel; targetRevenue: number };
  progressToNext: number; // 0..100
};

const tiers: Array<{ level: GroupLevel; minRevenue: number }> = [
  { level: "Bronze", minRevenue: 0 },
  { level: "Silver", minRevenue: 10_000_000 },
  { level: "Gold", minRevenue: 50_000_000 },
  { level: "Platinum", minRevenue: 150_000_000 },
];

function getLevel(revenue: number): { level: GroupLevel; next?: { level: GroupLevel; targetRevenue: number } } {
  let current = tiers[0];
  for (const t of tiers) {
    if (revenue >= t.minRevenue) current = t;
  }
  const nextTier = tiers.find((t) => t.minRevenue > current.minRevenue);
  return { level: current.level, next: nextTier ? { level: nextTier.level, targetRevenue: nextTier.minRevenue } : undefined };
}

export function computeGroupStat(g: Group): GroupStat {
  const seasonReports = getSeasonReports();
  const rel = seasonReports.filter((s) => g.seasonIds.includes(s.seasonId));
  const revenue = rel.reduce((a, r) => a + r.revenue, 0);
  const cost = rel.reduce((a, r) => a + r.cost, 0);
  const profit = revenue - cost;
  const { level, next } = getLevel(revenue);

  let progressToNext = 100;
  if (next) {
    const currentMin = tiers.find((t) => t.level === level)?.minRevenue ?? 0;
    progressToNext = Math.max(0, Math.min(100, ((revenue - currentMin) / (next.targetRevenue - currentMin)) * 100));
  }

  return { groupId: g.id, revenue, cost, profit, level, nextLevel: next, progressToNext };
}

export function fmtRp(n: number) {
  return `Rp ${Math.round(n).toLocaleString("id-ID")}`;
}

export type GroupMemberStat = {
  id: string;
  name: string;
  avatarUrl: string;
  role: "Ketua" | "Anggota";
  revenue: number;
  profit: number;
  score: number; // demo score 0..100
};

export function computeGroupMemberStats(groupId: string, groupRevenue: number, groupProfit: number): GroupMemberStat[] {
  const members = groupMembers[groupId] ?? [];
  const totalWeight = members.reduce((a, m) => a + m.weight, 0) || 1;
  return members
    .map((m) => {
      const share = m.weight / totalWeight;
      const revenue = groupRevenue * share;
      const profit = groupProfit * share;
      const score = Math.max(35, Math.min(98, Math.round(60 + share * 120))); // demo score
      return { id: m.id, name: m.name, avatarUrl: m.avatarUrl, role: m.role, revenue, profit, score };
    })
    .sort((a, b) => b.revenue - a.revenue);
}
