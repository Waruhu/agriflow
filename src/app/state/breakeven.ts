export function calcBreakEvenPerKg(args: {
  hpp: number | null;
  harvestKg: number;
  transportRp?: number;
  postHarvestRp?: number;
}) {
  const { hpp, harvestKg, transportRp = 0, postHarvestRp = 0 } = args;
  if (!hpp || harvestKg <= 0) return null;
  const extraPerKg = (transportRp + postHarvestRp) / harvestKg;
  return Math.round(hpp + extraPerKg);
}

