import { ASTEROID_PALETTES, BIOME_COLORS, type AsteroidSize, type EnemyKind, type PlanetBiome } from "./types";

// 4x4 Bayer ordered dithering matrix (values 0..15)
const BAYER_4 = [
  [0, 8, 2, 10],
  [12, 4, 14, 6],
  [3, 11, 1, 9],
  [15, 7, 13, 5],
];

function bayerThreshold(x: number, y: number): number {
  return (BAYER_4[y & 3][x & 3] + 0.5) / 16;
}

function makeCanvas(w: number, h: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  const ctx = c.getContext("2d")!;
  ctx.imageSmoothingEnabled = false;
  return [c, ctx];
}

function seededRand(seed: number): () => number {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

// Draw a 1px dark cosmic outline around every opaque pixel
function applyPixelOutline(ctx: CanvasRenderingContext2D, w: number, h: number, outlineHex = "#070411") {
  const img = ctx.getImageData(0, 0, w, h);
  const d = img.data;
  const copy = new Uint8ClampedArray(d);
  const r = parseInt(outlineHex.slice(1, 3), 16);
  const g = parseInt(outlineHex.slice(3, 5), 16);
  const b = parseInt(outlineHex.slice(5, 7), 16);

  const isOpaque = (px: number, py: number) => {
    if (px < 0 || py < 0 || px >= w || py >= h) return false;
    return copy[(py * w + px) * 4 + 3] > 20;
  };

  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const idx = (y * w + x) * 4;
      if (copy[idx + 3] > 20) continue;
      if (isOpaque(x - 1, y) || isOpaque(x + 1, y) || isOpaque(x, y - 1) || isOpaque(x, y + 1)) {
        d[idx] = r;
        d[idx + 1] = g;
        d[idx + 2] = b;
        d[idx + 3] = 255;
      }
    }
  }
  ctx.putImageData(img, 0, 0);
}

// Bake a string pixel matrix into an offscreen canvas
function bakeMatrix(rows: string[], palette: Record<string, string>, outline = true): HTMLCanvasElement {
  const h = rows.length;
  const w = rows[0].length;
  const pad = outline ? 1 : 0;
  const [canvas, ctx] = makeCanvas(w + pad * 2, h + pad * 2);

  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const ch = rows[y][x];
      const color = palette[ch];
      if (!color) continue;
      ctx.fillStyle = color;
      ctx.fillRect(x + pad, y + pad, 1, 1);
    }
  }
  if (outline) applyPixelOutline(ctx, w + pad * 2, h + pad * 2);
  return canvas;
}

// Player starship pointing RIGHT (+X) so canvas rotation matches Math.atan2
const SHIP_MATRIX = [
  "....GG..........",
  "...GCCG.........",
  "..WWWGG.........",
  ".SSSWWWGG.......",
  "SSBBBBWWGYY.....",
  "OOBBCBBBWWWWW...",
  "OOBBCBBCCWWWWWW.",
  "OOBBCBBBWWWWW...",
  "SSBBBBWWGYY.....",
  ".SSSWWWGG.......",
  "..WWWGG.........",
  "...GCCG.........",
  "....GG..........",
];

const SHIP_PALETTE: Record<string, string> = {
  W: "#fff8e7", // hull cream
  S: "#b4b2cc", // mid armor
  B: "#4f628a", // slate fuselage
  C: "#4deeea", // plasma cockpit
  G: "#ff5d73", // wing accent coral
  Y: "#ffd166", // trim gold
  O: "#383052", // thruster collar
};

// Enemy sprites
const DRIFTER_MATRIX = [
  "...AAAA...",
  "..AOOOCA..",
  ".AOBBBBOA.",
  "AOBGYYGBOA",
  "AOBGWWGBOA",
  "AOBGYYGBOA",
  ".AOBBBBOA.",
  "..AOOOCA..",
  "...AAAA...",
];

const DRIFTER_PALETTE: Record<string, string> = {
  A: "#ff9f43",
  O: "#c76822",
  B: "#4d2f3b",
  C: "#ffe08a",
  G: "#ff5d73",
  Y: "#ffd166",
  W: "#fff8e7",
};

const WASP_MATRIX = [
  "........RR...",
  "......RRYYR..",
  "....RRWWYY...",
  "..PPRRWWR....",
  "PPDDWWWWYYRR.",
  "PPDDWWYYYYRWW",
  "PPDDWWWWYYRR.",
  "..PPRRWWR....",
  "....RRWWYY...",
  "......RRYYR..",
  "........RR...",
];

const WASP_PALETTE: Record<string, string> = {
  R: "#ff5d73",
  D: "#7a1f36",
  P: "#c0395d",
  Y: "#ffd166",
  W: "#fff8e7",
};

const SAUCER_MATRIX = [
  ".....CCCC.....",
  "....CCWWCC....",
  "...CCVVVVCC...",
  "..PPPPPPPPPP..",
  ".PPVVVVVVVVPP.",
  "PPYGVYGVYGVYPP",
  "PPPPPPPPPPPPPP",
  "..DD..DD..DD..",
];

const SAUCER_PALETTE: Record<string, string> = {
  C: "#b5f0ff",
  W: "#ffffff",
  V: "#9b72ff",
  P: "#663aa3",
  Y: "#ffd166",
  G: "#f065c8",
  D: "#382259",
};

// Power-up sprites (11x11)
const GEM_MATRIX = [
  "...CCC...",
  "..CWCCC..",
  ".CWWCCCC.",
  "CCWCCCCBC",
  ".CCCCBBC.",
  "..CCBBC..",
  "...CBC...",
  "....B....",
];

const SPREAD_MATRIX = [
  "....CC...",
  "...CWWC..",
  ".C..CC..C",
  "CWC.YY.CW",
  ".C.YYYY.C",
  "...YYYY..",
  "...Y..Y..",
];

const RAPID_MATRIX = [
  "....YYY..",
  "...YYWY..",
  "..YYWW...",
  ".YYWWWWY.",
  "...YYWY..",
  "..YYWY...",
  ".YYWY....",
  ".YY......",
];

const REPAIR_MATRIX = [
  "...MMM...",
  "...MWM...",
  "MMMMWMMMM",
  "MWWWWWWWM",
  "MMMMWMMMM",
  "...MWM...",
  "...MMM...",
];

// Bake a rich pixel-art planet with Bayer-dithered terminator shading, biome features, & specular highlight
function bakePlanetSprite(radius: number, biome: PlanetBiome, seed: number): HTMLCanvasElement {
  const r = Math.round(radius);
  const pad = 4;
  const size = (r + pad) * 2;
  const cx = size / 2;
  const cy = size / 2;
  const [canvas, ctx] = makeCanvas(size, size);
  const pal = BIOME_COLORS[biome];
  const rand = seededRand(seed);

  // Pre-generate biome spots (craters / continents / clouds)
  const spots: { x: number; y: number; rad: number; band?: boolean }[] = [];
  for (let i = 0; i < 8; i++) {
    spots.push({
      x: (rand() - 0.5) * r * 1.4,
      y: (rand() - 0.5) * r * 1.3,
      rad: r * (0.2 + rand() * 0.28),
    });
  }

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const dx = x + 0.5 - cx;
      const dy = y + 0.5 - cy;
      const dist = Math.hypot(dx, dy);

      // Soft pixel rim atmosphere halo (1px dithered)
      if (dist > r && dist <= r + 1.6) {
        if ((x + y) % 2 === 0 && dx * -0.6 + dy * -0.7 > -r * 0.4) {
          ctx.fillStyle = pal.atmo;
          ctx.globalAlpha = 0.45;
          ctx.fillRect(x, y, 1, 1);
          ctx.globalAlpha = 1;
        }
        continue;
      }

      if (dist > r) continue;

      // Normalized sphere normal for classic top-left sunlit shading
      const nx = dx / r;
      const ny = dy / r;
      const nz = Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
      const light = nx * -0.58 + ny * -0.52 + nz * 0.63;
      const d = bayerThreshold(x, y);

      let color = pal.base;

      // Biome detail patterns
      if (biome === "ocean") {
        // Continents + cloud wisps
        let isLand = false;
        for (const s of spots) {
          if (Math.hypot(dx - s.x, dy - s.y) < s.rad) isLand = true;
        }
        if (isLand) color = pal.detail;
        // Thin horizontal cloud streaks
        if (Math.abs(Math.sin(dy * 0.35 + seed)) > 0.9 && Math.sin(dx * 0.22 + dy * 0.1) > 0.15) {
          color = "#e8fbff";
        }
      } else if (biome === "volcanic") {
        // Cracked magma veins
        const vein = Math.abs(Math.sin(dx * 0.25 + Math.cos(dy * 0.28) * 1.6 + seed));
        if (vein < 0.16 && dist < r * 0.92) {
          color = pal.detail;
        } else {
          for (const s of spots) {
            if (Math.hypot(dx - s.x, dy - s.y) < s.rad * 0.55) color = pal.shade;
          }
        }
      } else if (biome === "emerald") {
        // Lush banded gas-giant style canopy stripes
        const band = Math.sin(dy * 0.32 + Math.sin(dx * 0.12) * 1.2 + seed);
        if (band > 0.45) color = pal.detail;
        else if (band < -0.45) color = pal.shade;
      } else if (biome === "desert") {
        // Sweeping dune bands + crater rims
        const dune = Math.sin(dy * 0.38 + dx * 0.08 + seed);
        if (dune > 0.55) color = pal.detail;
        else if (dune < -0.5) color = pal.shade;
      } else if (biome === "crystal") {
        // Angular crystalline facets
        const facet = Math.sin((dx + dy) * 0.28 + seed) * Math.cos((dx - dy) * 0.24);
        if (facet > 0.35) color = pal.detail;
        else if (facet < -0.3) color = pal.shade;
      } else if (biome === "violet") {
        // Swirling nebula storms
        const swirl = Math.sin(dy * 0.26 + Math.sin(dx * 0.2 + seed) * 2.2);
        if (swirl > 0.5) color = pal.detail;
        else if (swirl < -0.4) color = pal.shade;
      }

      // Apply Bayer-dithered cel shading bands
      if (light < 0.02 + d * 0.12) {
        color = pal.shade;
      } else if (light < 0.28 + d * 0.14 && color === pal.base) {
        // Keep base in midtone, dither shadow edge
        color = (x + y) % 2 === 0 ? pal.shade : pal.base;
      } else if (light > 0.72 + d * 0.12 && color !== pal.detail) {
        color = pal.light;
      }

      // Crisp specular highlight pixel cluster
      if (light > 0.91 && dist < r * 0.8) {
        color = "#fff8e7";
      }

      // Subtle rim glow on dark edge
      if (dist > r - 1.3 && light < 0.05) {
        color = pal.atmo;
      }

      ctx.fillStyle = color;
      ctx.fillRect(x, y, 1, 1);
    }
  }

  applyPixelOutline(ctx, size, size, "#070411");
  return canvas;
}

// Bake craggy pixel asteroid sprite with craters & dithered shading
function bakeAsteroidSprite(radius: number, variant: number, paletteIdx: number): HTMLCanvasElement {
  const r = Math.round(radius);
  const size = (r + 3) * 2;
  const cx = size / 2;
  const cy = size / 2;
  const [canvas, ctx] = makeCanvas(size, size);
  const pal = ASTEROID_PALETTES[paletteIdx % ASTEROID_PALETTES.length];
  const rand = seededRand(1000 + variant * 137 + r * 31);

  const bumps: { angle: number; amp: number; freq: number }[] = [
    { angle: rand() * Math.PI * 2, amp: 0.14, freq: 3 + Math.floor(rand() * 2) },
    { angle: rand() * Math.PI * 2, amp: 0.09, freq: 5 + Math.floor(rand() * 3) },
  ];

  const craters: { x: number; y: number; rad: number }[] = [];
  const craterCount = Math.max(1, Math.floor(r / 4));
  for (let i = 0; i < craterCount; i++) {
    craters.push({
      x: (rand() - 0.5) * r * 1.1,
      y: (rand() - 0.5) * r * 1.1,
      rad: Math.max(2, r * (0.2 + rand() * 0.18)),
    });
  }

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const dx = x + 0.5 - cx;
      const dy = y + 0.5 - cy;
      const angle = Math.atan2(dy, dx);
      let maxR = r * 0.88;
      for (const b of bumps) {
        maxR += Math.sin(angle * b.freq + b.angle) * r * b.amp;
      }
      const dist = Math.hypot(dx, dy);
      if (dist > maxR) continue;

      const light = (-dx * 0.65 - dy * 0.65) / maxR;
      const d = bayerThreshold(x, y);
      let color = pal.color;

      if (light < -0.15 + d * 0.18) color = pal.shadeColor;
      else if (light > 0.36 + d * 0.18) color = pal.highlightColor;

      for (const c of craters) {
        const cd = Math.hypot(dx - c.x, dy - c.y);
        if (cd < c.rad) {
          color = dy - c.y < 0 ? pal.shadeColor : pal.color;
          if (cd > c.rad - 1.1 && dx - c.x > 0 && dy - c.y > 0) {
            color = pal.highlightColor;
          }
        }
      }

      ctx.fillStyle = color;
      ctx.fillRect(x, y, 1, 1);
    }
  }

  applyPixelOutline(ctx, size, size, "#070411");
  return canvas;
}

// Bake a tileable Bayer-dithered nebula backdrop canvas for rich cosmic depth
function bakeNebulaTile(w = 320, h = 240): HTMLCanvasElement {
  const [canvas, ctx] = makeCanvas(w, h);
  ctx.fillStyle = "#0d0a1a";
  ctx.fillRect(0, 0, w, h);

  const clouds = [
    { x: 75, y: 60, rx: 110, ry: 72, color1: "#25143f", color2: "#441d54" },
    { x: 245, y: 175, rx: 120, ry: 80, color1: "#132944", color2: "#1f4161" },
    { x: 220, y: 55, rx: 75, ry: 55, color1: "#2e1745", color2: "#502359" },
    { x: 70, y: 190, rx: 85, ry: 50, color1: "#171c3a", color2: "#262b5c" },
  ];

  // Pixel-stepped tileable cloud blobs using Bayer dithering
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const b = bayerThreshold(x, y);
      let out = "";
      for (const c of clouds) {
        // Wrap distance for seamless tiling
        let dx = Math.abs(x - c.x);
        if (dx > w / 2) dx = w - dx;
        let dy = Math.abs(y - c.y);
        if (dy > h / 2) dy = h - dy;
        const n = (dx * dx) / (c.rx * c.rx) + (dy * dy) / (c.ry * c.ry);
        const wx = (x / w) * Math.PI * 2;
        const wy = (y / h) * Math.PI * 2;
        const density = 1 - Math.sqrt(n) + Math.sin(wx * 3 + wy * 2) * 0.09 + Math.cos(wx * 2 - wy * 3) * 0.05;
        if (density > 0.62 + b * 0.25) {
          out = c.color2;
        } else if (density > 0.22 + b * 0.35 && !out) {
          out = c.color1;
        }
      }
      if (out) {
        ctx.fillStyle = out;
        ctx.fillRect(x, y, 1, 1);
      }
    }
  }

  return canvas;
}

export interface SpriteBank {
  playerShip: HTMLCanvasElement;
  enemies: Record<EnemyKind, HTMLCanvasElement>;
  pickups: Record<"gem" | "spread" | "rapid" | "repair", HTMLCanvasElement>;
  nebulaTile: HTMLCanvasElement;
  planetCache: Map<string, HTMLCanvasElement>;
  asteroidCache: Map<string, HTMLCanvasElement>;
  getPlanet: (biome: PlanetBiome, radius: number, seed: number) => HTMLCanvasElement;
  getAsteroid: (size: AsteroidSize, radius: number, variant: number, paletteIdx: number) => HTMLCanvasElement;
}

export function createSpriteBank(): SpriteBank {
  const planetCache = new Map<string, HTMLCanvasElement>();
  const asteroidCache = new Map<string, HTMLCanvasElement>();

  return {
    playerShip: bakeMatrix(SHIP_MATRIX, SHIP_PALETTE, true),
    enemies: {
      drifter: bakeMatrix(DRIFTER_MATRIX, DRIFTER_PALETTE, true),
      wasp: bakeMatrix(WASP_MATRIX, WASP_PALETTE, true),
      saucer: bakeMatrix(SAUCER_MATRIX, SAUCER_PALETTE, true),
    },
    pickups: {
      gem: bakeMatrix(GEM_MATRIX, { C: "#4deeea", W: "#fff8e7", B: "#38a3ff" }, true),
      spread: bakeMatrix(SPREAD_MATRIX, { C: "#4deeea", W: "#fff8e7", Y: "#ffd166" }, true),
      rapid: bakeMatrix(RAPID_MATRIX, { Y: "#ffd166", W: "#fff8e7" }, true),
      repair: bakeMatrix(REPAIR_MATRIX, { M: "#5ce6a0", W: "#fff8e7" }, true),
    },
    nebulaTile: bakeNebulaTile(320, 240),
    planetCache,
    asteroidCache,
    getPlanet(biome: PlanetBiome, radius: number, seed: number) {
      const r = Math.round(radius);
      const key = `${biome}_${r}_${seed}`;
      let img = planetCache.get(key);
      if (!img) {
        img = bakePlanetSprite(r, biome, seed);
        planetCache.set(key, img);
      }
      return img;
    },
    getAsteroid(size: AsteroidSize, radius: number, variant: number, paletteIdx: number) {
      const r = Math.round(radius);
      const key = `${size}_${r}_${variant}_${paletteIdx}`;
      let img = asteroidCache.get(key);
      if (!img) {
        img = bakeAsteroidSprite(r, variant, paletteIdx);
        asteroidCache.set(key, img);
      }
      return img;
    },
  };
}

// Helper for rendering a miniature crisp planet preview onto the Planet Dossier modal canvas
export function renderPlanetPreview(canvas: HTMLCanvasElement, biome: PlanetBiome, seed = 7) {
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  ctx.imageSmoothingEnabled = false;
  const w = canvas.width;
  const h = canvas.height;
  ctx.fillStyle = "#0d0a1a";
  ctx.fillRect(0, 0, w, h);

  // Twinkling background stars
  const rand = seededRand(seed * 99);
  for (let i = 0; i < 20; i++) {
    ctx.fillStyle = i % 3 === 0 ? "#ffd166" : "#fff8e7";
    ctx.fillRect(Math.floor(rand() * w), Math.floor(rand() * h), 1, 1);
  }

  const sprite = bakePlanetSprite(Math.floor(Math.min(w, h) * 0.34), biome, seed);
  const pal = BIOME_COLORS[biome];

  // Back ring half
  ctx.save();
  ctx.translate(Math.floor(w / 2), Math.floor(h / 2));
  ctx.rotate(-0.26);
  ctx.strokeStyle = pal.ring;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.ellipse(0, 0, Math.floor(w * 0.42), Math.floor(h * 0.14), 0, Math.PI, Math.PI * 2);
  ctx.stroke();
  ctx.restore();

  ctx.drawImage(sprite, Math.floor((w - sprite.width) / 2), Math.floor((h - sprite.height) / 2));

  // Front ring half
  ctx.save();
  ctx.translate(Math.floor(w / 2), Math.floor(h / 2));
  ctx.rotate(-0.26);
  ctx.strokeStyle = pal.ring;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.ellipse(0, 0, Math.floor(w * 0.42), Math.floor(h * 0.14), 0, 0, Math.PI);
  ctx.stroke();
  ctx.restore();
}
