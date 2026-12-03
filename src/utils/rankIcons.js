// MLBB Rank Icon Resolver
// Resolves MLBB rank string to its corresponding icon in /MLBB RANK ICONS/

export const RANK_ICONS = {
  mythicImmortal: "/MLBB RANK ICONS/MYTHIC IMMORTAL ICON.png",
  mythicGlory: "/MLBB RANK ICONS/MYTHIC GLORY ICON.png",
  mythicHonor: "/MLBB RANK ICONS/MYTHIC HONOR ICON.png",
  mythic: "/MLBB RANK ICONS/MYTHIC ICON.png",
  legend: "/MLBB RANK ICONS/LEGEND ICON.png",
  epic: "/MLBB RANK ICONS/EPIC ICON.png",
};

export function getRankIconPath(rank) {
  if (!rank) return RANK_ICONS.mythic;
  const r = rank.toString().toLowerCase();

  if (r.includes("immortal")) {
    return RANK_ICONS.mythicImmortal;
  }
  if (r.includes("glory")) {
    return RANK_ICONS.mythicGlory;
  }
  if (r.includes("honor")) {
    return RANK_ICONS.mythicHonor;
  }
  if (r.includes("mythic")) {
    return RANK_ICONS.mythic;
  }
  if (r.includes("legend")) {
    return RANK_ICONS.legend;
  }
  if (r.includes("epic")) {
    return RANK_ICONS.epic;
  }

  // Fallback
  return RANK_ICONS.mythic;
}

