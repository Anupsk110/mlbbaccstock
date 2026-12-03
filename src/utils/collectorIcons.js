// MLBB Collector Level Icon Resolver
// Resolves MLBB collector level string or account object to its corresponding icon in /MLBB COLLECTOR LEVEL ICONS/

export const COLLECTOR_ICONS = {
  universal: "/MLBB COLLECTOR LEVEL ICONS/UNNIVERSAL COLLECTOR ICON.png",
  world: "/MLBB COLLECTOR LEVEL ICONS/WORLD COLLECTOR ICON.png",
  mega: "/MLBB COLLECTOR LEVEL ICONS/MEGA COLLECTOR ICON.png",
  exalted: "/MLBB COLLECTOR LEVEL ICONS/EXALTED COLLECTOR ICON.png",
  renowned: "/MLBB COLLECTOR LEVEL ICONS/REOWNED COLLECTOR ICON.png",
  expert: "/MLBB COLLECTOR LEVEL ICONS/EXPERT COLLECTOR ICON.png",
};

export const COLLECTOR_LEVEL_OPTIONS = [
  { label: "Universal Collector", value: "Universal Collector", icon: COLLECTOR_ICONS.universal },
  { label: "World Collector", value: "World Collector", icon: COLLECTOR_ICONS.world },
  { label: "Mega Collector", value: "Mega Collector", icon: COLLECTOR_ICONS.mega },
  { label: "Exalted Collector", value: "Exalted Collector", icon: COLLECTOR_ICONS.exalted },
  { label: "Renowned Collector", value: "Renowned Collector", icon: COLLECTOR_ICONS.renowned },
  { label: "Expert Collector", value: "Expert Collector", icon: COLLECTOR_ICONS.expert },
];

/**
 * Resolves an icon path from an account object or string (category, collectorLevel, title)
 */
export function getCollectorIconPath(input) {
  if (!input) return null;

  let str = "";
  if (typeof input === "object") {
    str = `${input.collectorLevel || ""} ${input.category || ""} ${input.title || ""}`.toLowerCase();
  } else {
    str = input.toString().toLowerCase();
  }

  if (str.includes("universal") || str.includes("unniversal")) {
    return COLLECTOR_ICONS.universal;
  }
  if (str.includes("world")) {
    return COLLECTOR_ICONS.world;
  }
  if (str.includes("mega")) {
    return COLLECTOR_ICONS.mega;
  }
  if (str.includes("exalted")) {
    return COLLECTOR_ICONS.exalted;
  }
  if (str.includes("renowned") || str.includes("reowned")) {
    return COLLECTOR_ICONS.renowned;
  }
  if (str.includes("expert") || str.includes("epic collector")) {
    return COLLECTOR_ICONS.expert;
  }
  if (str.includes("collector")) {
    return COLLECTOR_ICONS.renowned;
  }

  return null;
}

/**
 * Normalizes collector tier name for display
 */
export function getCollectorLevelName(input) {
  if (!input) return null;

  let str = "";
  if (typeof input === "object") {
    if (input.collectorLevel) return input.collectorLevel;
    str = `${input.category || ""} ${input.title || ""}`.toLowerCase();
  } else {
    str = input.toString().toLowerCase();
  }

  if (str.includes("universal") || str.includes("unniversal")) return "Universal Collector";
  if (str.includes("world")) return "World Collector";
  if (str.includes("mega")) return "Mega Collector";
  if (str.includes("exalted")) return "Exalted Collector";
  if (str.includes("renowned") || str.includes("reowned")) return "Renowned Collector";
  if (str.includes("expert") || str.includes("epic collector")) return "Expert Collector";
  if (str.includes("collector")) return "Renowned Collector";

  return null;
}

