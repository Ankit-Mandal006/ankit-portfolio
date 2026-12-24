export type GamePhase = "title" | "playing" | "paused" | "gameover";
export type GameOutcome = "victory" | "defeat" | null;

export type PlanetBiome = "ocean" | "volcanic" | "emerald" | "desert" | "crystal" | "violet";

export interface Project {
  slug: string;
  title: string;
  engine: string;
  tagline: string;
  description: string;
  technologies: string[];
  biome: PlanetBiome;
  year: string;
  highlights: string[];
  status: string;
  cover?: string;
  coverPosition?: string;
  itch?: string;
  github?: string;
  role?: string;
  duration?: string;
  featured?: boolean;
  planetSeed?: number;
}

export interface GameNode {
  id: string;
  slug: string;
  title: string;
  category: string;
  x: number;
  y: number;
  color: string;
  ringColor: string;
  biome: PlanetBiome;
  planetSeed: number;
  desc: string;
  tags: string[];
  raw: Project;
  radius: number;
  gravityRadius: number;
  orbitRadius: number;
  mass: number;
  hasRing: boolean;
  ringAngle: number;
  moonAngle: number;
  moonSpeed: number;
  moonDistance: number;
  moonSize: number;
  scanProgress: number; // 0..1
  scanned: boolean;
  pulsePhase: number;
}

export interface PlayerState {
  x: number;
  y: number;
  vx: number;
  vy: number;
  angle: number;
  thrusting: boolean;
  isOrbiting: boolean;
  orbitNodeId: string | null;
  orbitAngle: number;
  orbitRadius: number;
  orbitSpeed: number;
  hp: number;
  maxHp: number;
  invulnTimer: number; // seconds
  dashCooldown: number; // seconds remaining
  dashMaxCooldown: number;
  dashActiveTimer: number;
  fireCooldown: number;
  rapidTimer: number;
  spreadTimer: number;
  shieldPulse: number;
  afterimages: Afterimage[];
}

export interface Afterimage {
  x: number;
  y: number;
  angle: number;
  life: number;
  maxLife: number;
}

export interface CameraState {
  x: number;
  y: number;
  trauma: number; // 0..1 decaying shake
  shakeX: number;
  shakeY: number;
  hitFlash: number; // 0..1 white/red screen flash
  flashColor: string;
}

export interface Star {
  x: number;
  y: number;
  depth: number; // 0.15 (far) .. 0.65 (mid)
  size: 1 | 2;
  color: string;
  twinklePhase: number;
  twinkleSpeed: number;
  isCross: boolean;
}

export interface ShootingStar {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  color: string;
}

export type AsteroidSize = "large" | "medium" | "small";

export interface Asteroid {
  id: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  size: AsteroidSize;
  hp: number;
  maxHp: number;
  points: number;
  color: string;
  shadeColor: string;
  highlightColor: string;
  rotation: number;
  vRot: number;
  variant: number;
  hitFlash: number;
}

export type EnemyKind = "drifter" | "wasp" | "saucer";

export interface Enemy {
  id: number;
  kind: EnemyKind;
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  hp: number;
  maxHp: number;
  points: number;
  angle: number;
  hitFlash: number;
  state: "patrol" | "telegraph" | "lunge" | "orbit";
  stateTimer: number;
  orbitNodeId: string | null;
  orbitAngle: number;
  fireCooldown: number;
  seed: number;
}

export interface Laser {
  id: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  fromEnemy: boolean;
  color: string;
  coreColor: string;
  radius: number;
  damage: number;
}

export type PickupKind = "gem" | "spread" | "rapid" | "repair";

export interface Pickup {
  id: number;
  kind: PickupKind;
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  bobPhase: number;
}

export interface Particle {
  active: boolean;
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  life: number;
  maxLife: number;
  color: string;
  gravity: number;
  drag: number;
  square: boolean;
}

export interface Shockwave {
  active: boolean;
  x: number;
  y: number;
  radius: number;
  maxRadius: number;
  life: number;
  maxLife: number;
  color: string;
}

export interface FloatingText {
  active: boolean;
  x: number;
  y: number;
  vy: number;
  text: string;
  color: string;
  life: number;
  maxLife: number;
  scale: number;
}

export interface InputState {
  moveX: number;
  moveY: number;
  touchX: number;
  touchY: number;
  fireHeld: boolean;
  dashJustPressed: boolean;
  aimWorldX: number | null;
  aimWorldY: number | null;
  autoAimEnabled: boolean;
}

export interface WorldState {
  phase: GamePhase;
  outcome: GameOutcome;
  score: number;
  bestScore: number;
  combo: number;
  comboTimer: number;
  comboMaxTimer: number;
  wave: number;
  waveKills: number;
  waveTargetKills: number;
  asteroidsDestroyed: number;
  enemiesDefeated: number;
  elapsedTime: number;
  hitstop: number;
  nextId: number;
  spawnTimer: number;
  shootingStarTimer: number;
  activeNodeId: string | null;
  nodes: GameNode[];
  player: PlayerState;
  camera: CameraState;
  asteroids: Asteroid[];
  enemies: Enemy[];
  lasers: Laser[];
  pickups: Pickup[];
  particles: Particle[];
  shockwaves: Shockwave[];
  floatingTexts: FloatingText[];
  stars: Star[];
  shootingStars: ShootingStar[];
}

export interface HudSnapshot {
  phase: GamePhase;
  outcome: GameOutcome;
  score: number;
  bestScore: number;
  hp: number;
  maxHp: number;
  combo: number;
  comboRatio: number;
  wave: number;
  scannedCount: number;
  totalPlanets: number;
  dashReadyRatio: number;
  rapidTimer: number;
  spreadTimer: number;
  activeNode: {
    id: string;
    slug: string;
    title: string;
    category: string;
    desc: string;
    tags: string[];
    color: string;
    biome: PlanetBiome;
    planetSeed: number;
    scanProgress: number;
    scanned: boolean;
    raw: Project;
  } | null;
  asteroidsDestroyed: number;
  enemiesDefeated: number;
  elapsedTime: number;
}

export interface SimEvent {
  type:
    | "laser"
    | "enemyLaser"
    | "asteroidHit"
    | "asteroidBreak"
    | "enemyHit"
    | "enemyKill"
    | "playerHit"
    | "dash"
    | "pickup"
    | "powerup"
    | "scanTick"
    | "scanComplete"
    | "waveUp"
    | "victory"
    | "gameover";
  x?: number;
  y?: number;
  size?: AsteroidSize;
  kind?: PickupKind;
}

// World coordinates are in virtual pixel-art units (1 world px = 1 art px!)
export const WORLD_SIZE = {
  width: 1200,
  height: 900,
};

export const PARTICLE_POOL_SIZE = 240;
export const SHOCKWAVE_POOL_SIZE = 20;
export const FLOATING_TEXT_POOL_SIZE = 24;

// Curated Endesga/PICO-8 inspired cosmic pixel palette
export const PALETTE = {
  void: "#0d0a1a",
  outline: "#070411",
  nebulaDeep: "#140e29",
  nebulaMid: "#22143a",
  nebulaPlum: "#351a48",
  nebulaTeal: "#12263f",
  cream: "#fff8e7",
  gold: "#ffd166",
  amber: "#ff9f43",
  coral: "#ff5d73",
  crimson: "#d93654",
  cyan: "#4deeea",
  sky: "#38a3ff",
  mint: "#5ce6a0",
  emerald: "#25b87f",
  violet: "#9b72ff",
  magenta: "#f065c8",
  slateLight: "#b4b2cc",
  slateMid: "#6f698a",
  slateDark: "#383052",
} as const;

export const BIOME_COLORS: Record<
  PlanetBiome,
  { accent: string; ring: string; base: string; shade: string; light: string; detail: string; atmo: string }
> = {
  ocean: {
    accent: "#4deeea",
    ring: "#ffd166",
    base: "#2466a8",
    shade: "#13325f",
    light: "#69b9ff",
    detail: "#4bc98a",
    atmo: "#4deeea",
  },
  volcanic: {
    accent: "#ff9f43",
    ring: "#ff5d73",
    base: "#7a2c3b",
    shade: "#3f1422",
    light: "#d45d4c",
    detail: "#ffd166",
    atmo: "#ff7f50",
  },
  emerald: {
    accent: "#5ce6a0",
    ring: "#4deeea",
    base: "#207a60",
    shade: "#104238",
    light: "#63e09f",
    detail: "#d7f5a6",
    atmo: "#5ce6a0",
  },
  desert: {
    accent: "#ffd166",
    ring: "#f4a261",
    base: "#c87d41",
    shade: "#6f3a21",
    light: "#f4b860",
    detail: "#ffe8a3",
    atmo: "#ffd166",
  },
  crystal: {
    accent: "#a5e8ff",
    ring: "#9b72ff",
    base: "#4f72a8",
    shade: "#26365e",
    light: "#b5f0ff",
    detail: "#e8fbff",
    atmo: "#8ce2ff",
  },
  violet: {
    accent: "#f065c8",
    ring: "#9b72ff",
    base: "#633899",
    shade: "#2f1754",
    light: "#b77cff",
    detail: "#ff9ce3",
    atmo: "#e072ff",
  },
};

export const DEFAULT_PROJECTS: Project[] = [
  {
    slug: "pixel-forge",
    title: "Pixel Forge",
    engine: "WebGL + Canvas",
    tagline: "Browser-based sprite animator with onion skinning and sheet export.",
    description:
      "A compact pixel editor built for indie game teams. Supports custom palettes, frame-by-frame animation timelines, tiled previews, and instant sprite-sheet packing.",
    technologies: ["TypeScript", "Canvas 2D", "Web Workers"],
    biome: "ocean",
    year: "2026",
    highlights: ["Zero-lag 64×64 to 256×256 brushes", "Bayer ordered dither tool", "GIF & PNG atlas export"],
    status: "Shipped",
  },
  {
    slug: "ember-citadel",
    title: "Ember Citadel",
    engine: "Game Engine",
    tagline: "Tactical roguelike dungeon crawler set inside a collapsing volcano.",
    description:
      "Turn-based grid tactics blended with chain-reaction lava tiles, destructible pillars, and compact boss arenas designed for quick 10-minute sessions.",
    technologies: ["Rust", "WASM", "Shader FX"],
    biome: "volcanic",
    year: "2026",
    highlights: ["Procedural cavern seeds", "32 handcrafted relic synergies", "60fps software fallback"],
    status: "Playable Demo",
  },
  {
    slug: "moss-beacon",
    title: "Moss Beacon",
    engine: "Interactive Audio",
    tagline: "Ambient chiptune synthesizer inspired by botanical greenhouses.",
    description:
      "Arrange glowing plant nodes on a sunlit grid to weave evolving lo-fi melodies. Each biome switches harmonic scales, arpeggios, and percussion layers.",
    technologies: ["Web Audio", "React", "MIDI"],
    biome: "emerald",
    year: "2025",
    highlights: ["4-channel retro synth engine", "Shareable melody seeds", "Touch-friendly sequencer"],
    status: "Shipped",
  },
  {
    slug: "dune-drifter",
    title: "Dune Drifter",
    engine: "Physics Sim",
    tagline: "High-speed hover racer carving across golden canyon ruins.",
    description:
      "Momentum-driven arcade racing with wind drafts, sand-ramp boosts, ghost replay leaderboards, and razor-sharp drift control on keyboard or touch.",
    technologies: ["TypeScript", "Physics", "Audio FX"],
    biome: "desert",
    year: "2026",
    highlights: ["Deterministic replay system", "Dynamic dust trail particles", "12 gold-medal circuits"],
    status: "Beta",
  },
  {
    slug: "glacier-relay",
    title: "Glacier Relay",
    engine: "Systems",
    tagline: "Real-time polar satellite tracker and atmospheric puzzle game.",
    description:
      "Route solar beams between drifting ice satellites before storms roll in. Clean isometric pixel optics meet tight resource balancing.",
    technologies: ["Go", "Canvas", "SVG UI"],
    biome: "crystal",
    year: "2025",
    highlights: ["Custom ray-bounce solver", "Hand-pixelated ice biomes", "Colorblind-safe beam shapes"],
    status: "Shipped",
  },
  {
    slug: "nebula-archive",
    title: "Nebula Archive",
    engine: "Creative Tool",
    tagline: "Interactive star-chart notebook for worldbuilders and authors.",
    description:
      "Map factions, trade lanes, and planetary dossiers across a zoomable pixel galaxy with instant keyboard jumps and local offline saves.",
    technologies: ["React", "IndexedDB", "Tailwind"],
    biome: "violet",
    year: "2026",
    highlights: ["Offline-first galaxy saves", "Custom planet generator", "Markdown lore cards"],
    status: "Shipped",
  },
];

export const ASTEROID_PALETTES = [
  { color: "#706684", shadeColor: "#403754", highlightColor: "#a89ec0" },
  { color: "#7c5e56", shadeColor: "#4a3330", highlightColor: "#b89082" },
  { color: "#4e627a", shadeColor: "#2b384d", highlightColor: "#89a4c4" },
];
