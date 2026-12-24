export interface Project {
  slug: string;
  title: string;
  description?: string;
  tagline?: string;
  engine?: string;
  technologies?: string[];
}

export interface GameNode {
  id: string;
  slug: string;
  title: string;
  category: string;
  x: number;
  y: number;
  color: string;
  desc: string;
  tags: string[];
  raw: Project;
  radius: number;
  gravityRadius: number;
  orbitRadius: number;
  mass: number;
  hasRing: boolean;
  ringAngle: number;
  ringColor: string;
  glitchTimer: number;
}

export interface Star {
  x: number;
  y: number;
  size: number;
  alpha: number;
  pulseSpeed: number;
}

export interface PlayerPosition {
  x: number;
  y: number;
  vx: number;
  vy: number;
  angle: number;
  isThrusting?: boolean;
  isOrbiting: boolean;
  orbitNodeId: string | null;
  orbitAngle: number;
  orbitRadius: number;
  orbitSpeed: number;
}

export interface CameraPosition {
  x: number;
  y: number;
  shake: number;
  glitchIntensity: number;
}

export interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  life: number;
  maxLife: number;
  color: string;
  alpha: number;
  rotation: number;
  vRot: number;
  vertices: { x: number; y: number }[];
  isGlitchShard?: boolean;
}

export interface Asteroid {
  id: string;
  x: number;
  y: number;
  radius: number;
  vx: number;
  vy: number;
  points: number;
  color: string;
  vertices: { x: number; y: number }[];
  rotation: number;
  vRot: number;
}

export interface Laser {
  id: string;
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
}

export const MAP_SIZE = {
  width: 4000,
  height: 2800,
};

export const ASTEROID_COLORS = [
  "#b49a78",
  "#ff705e",
  "#f4c95d",
  "#e8d6b6",
  "#d88a74",
];

export const NODE_COLORS = [
  "#f4c95d",
  "#ff705e",
  "#f4c95d",
  "#e8d6b6",
  "#d88a74",
  "#f0a85f",
];

export const GAME_CONFIG = {
  grid: { size: 100 },
  camera: { lerp: 0.12 },
  minimap: { size: 160, offsetX: 20, offsetY: 20 },
  gravityConstant: 1800,
};
