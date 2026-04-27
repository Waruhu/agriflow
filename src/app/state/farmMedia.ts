const key = (farmId: string) => `agriflow:farmImage:${farmId}`;

export function getFarmImage(farmId: string): string | null {
  try {
    return localStorage.getItem(key(farmId));
  } catch {
    return null;
  }
}

export function setFarmImage(farmId: string, dataUrl: string) {
  try {
    localStorage.setItem(key(farmId), dataUrl);
  } catch {
    // ignore (quota / privacy mode)
  }
}

export function getFarmDefaultImageUrl(farmId: string): string {
  // default images (bundled in /public/assets/farms)
  const map: Record<string, string> = {
    "farm-a": "/assets/farms/farm-a.jpg",
    "farm-b": "/assets/farms/farm-b.jpg",
    "farm-c": "/assets/farms/farm-c.jpg",
  };
  return map[farmId] ?? "/assets/farms/farm-a.jpg";
}

export function getFarmDisplayImage(farmId: string): string {
  return getFarmImage(farmId) ?? getFarmDefaultImageUrl(farmId);
}
