import type { PlanetBiome, Project } from "./types";

export interface ServerProject {
  id?: number;
  slug: string;
  title: string;
  tagline?: string;
  description?: string;
  engine?: string;
  role?: string;
  duration?: string;
  technologies?: string[];
  itch?: string;
  github?: string;
  cover?: string;
  coverPosition?: string;
  featured?: boolean;
  year?: string;
  status?: string;
  highlights?: string[];
  biome?: PlanetBiome;
}

const ALL_BIOMES: PlanetBiome[] = [
  "ocean",
  "volcanic",
  "emerald",
  "desert",
  "crystal",
  "violet",
];

const BIOME_KEYWORDS: Record<PlanetBiome, RegExp> = {
  ocean: /\b(water|ocean|sea|aqua|fish|boat|wave|rain|spy|cyber|neon|tech|stealth|city|blue|ship)\b/i,
  volcanic: /\b(fire|ember|lava|volcan|burn|hell|demon|inferno|blood|battle|combat|shooter|war|dead|wither|horror|boss|arena|zombie)\b/i,
  emerald: /\b(forest|wood|woods|moss|jungle|leaf|tree|green|santa|merry|gift|christmas|catcher|catchers|nature|farm|plant|garden)\b/i,
  desert: /\b(sand|dune|desert|sun|gold|canyon|drift|race|racer|speed|ruin|temple|ancient|dust|heat|west)\b/i,
  crystal: /\b(snow|glacier|frost|ice|crystal|winter|polar|glass|mirror|tracker|trigger|radar|signal|star|frost|relay|puzzle)\b/i,
  violet: /\b(shadow|void|night|dream|mystery|lie|lies|leap|magic|nebula|space|ghost|mr|secret|archive|lore|portal|time)\b/i,
};

export function hashSlug(str: string): number {
  let hash = 2166136261;
  for (let i = 0; i < str.length; i++) {
    hash ^= str.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return Math.abs(hash);
}

function stripMarkdownSnippet(raw: string, maxLen = 280): string {
  const cleaned = raw
    .replace(/^---[\s\S]*?---/, "")
    .replace(/!\[[^\]]*\]\([^)]*\)/g, "")
    .replace(/\[([^\]]+)\]\([^)]*\)/g, "$1")
    .replace(/```[\s\S]*?```/g, "")
    .replace(/`([^`]+)`/g, "$1")
    .replace(/^#+\s+/gm, "")
    .replace(/[*_~>#]+/g, "")
    .replace(/\s+/g, " ")
    .trim();

  if (cleaned.length <= maxLen) return cleaned;
  const cut = cleaned.slice(0, maxLen).replace(/\s+\S*$/, "");
  return `${cut}…`;
}

function extractYear(input?: string): string {
  if (!input) return "Game";
  const match = input.match(/\b(20\d{2}|19\d{2})\b/);
  return match ? match[1] : input.trim();
}

function chooseBiome(
  proj: ServerProject,
  usedCounts: Record<PlanetBiome, number>,
  index: number
): PlanetBiome {
  if (proj.biome && ALL_BIOMES.includes(proj.biome)) {
    usedCounts[proj.biome] += 1;
    return proj.biome;
  }

  const haystack = [
    proj.slug,
    proj.title,
    proj.engine ?? "",
    proj.tagline ?? "",
    (proj.technologies ?? []).join(" "),
  ].join(" ");

  const minCount = Math.min(...ALL_BIOMES.map((b) => usedCounts[b]));
  const preferred: PlanetBiome[] = [];
  for (const biome of ALL_BIOMES) {
    if (BIOME_KEYWORDS[biome].test(haystack)) {
      preferred.push(biome);
    }
  }

  // Prefer keyword-matching biome if it keeps visual variety balanced
  const balancedMatch = preferred.find((b) => usedCounts[b] <= minCount);
  if (balancedMatch) {
    usedCounts[balancedMatch] += 1;
    return balancedMatch;
  }

  // Deterministic rotation across least-used biomes so every planet looks distinct
  const candidates = ALL_BIOMES.filter((b) => usedCounts[b] === minCount);
  const seed = hashSlug(proj.slug || proj.title || String(index));
  const picked = candidates[seed % candidates.length] ?? ALL_BIOMES[index % ALL_BIOMES.length];
  usedCounts[picked] += 1;
  return picked;
}

export function mapServerProjectToPlanet(
  raw: ServerProject,
  index: number,
  usedCounts: Record<PlanetBiome, number>
): Project {
  const slug = (raw.slug || `game-${index + 1}`).trim();
  const title = (raw.title || slug).trim();
  const engine = (raw.engine || "Unity").trim();
  const tagline = stripMarkdownSnippet(raw.tagline || raw.description || "", 150);
  const description = stripMarkdownSnippet(
    raw.description || raw.tagline || `${title} — built with ${engine}.`,
    320
  );
  const technologies = Array.isArray(raw.technologies) && raw.technologies.length > 0
    ? raw.technologies.filter(Boolean).map(String).slice(0, 8)
    : [engine];

  const derivedHighlights: string[] = [];
  if (Array.isArray(raw.highlights) && raw.highlights.length > 0) {
    derivedHighlights.push(...raw.highlights.filter(Boolean));
  } else {
    if (raw.role) derivedHighlights.push(`Role: ${raw.role}`);
    if (raw.duration) derivedHighlights.push(`Timeline: ${raw.duration}`);
    if (engine) derivedHighlights.push(`Engine: ${engine}`);
    if (raw.itch) derivedHighlights.push("Playable build hosted on Itch.io");
    if (raw.github) derivedHighlights.push("Source repository available on GitHub");
  }

  return {
    slug,
    title,
    engine,
    tagline,
    description,
    technologies,
    biome: chooseBiome(raw, usedCounts, index),
    year: raw.year || extractYear(raw.duration),
    highlights: derivedHighlights.slice(0, 5),
    status: raw.status || (raw.featured ? "Featured" : raw.itch ? "Playable" : "Shipped"),
    cover: raw.cover || "",
    coverPosition: raw.coverPosition || "center",
    itch: raw.itch || "",
    github: raw.github || "",
    role: raw.role || "",
    duration: raw.duration || "",
    featured: Boolean(raw.featured),
    planetSeed: (hashSlug(slug) % 9000) + 17,
  };
}

export function mapServerProjectsToPlanets(projects: ServerProject[]): Project[] {
  const usedCounts: Record<PlanetBiome, number> = {
    ocean: 0,
    volcanic: 0,
    emerald: 0,
    desert: 0,
    crystal: 0,
    violet: 0,
  };

  // Prioritize featured games first when order matters, preserving server order otherwise
  return projects
    .filter((p) => p && (p.slug || p.title))
    .map((proj, idx) => mapServerProjectToPlanet(proj, idx, usedCounts));
}
