import {
  BIOME_COLORS,
  DEFAULT_PROJECTS,
  FLOATING_TEXT_POOL_SIZE,
  PARTICLE_POOL_SIZE,
  SHOCKWAVE_POOL_SIZE,
  WORLD_SIZE,
  type Asteroid,
  type AsteroidSize,
  type Enemy,
  type EnemyKind,
  type FloatingText,
  type GameNode,
  type HudSnapshot,
  type InputState,
  type Particle,
  type PickupKind,
  type Project,
  type Shockwave,
  type SimEvent,
  type Star,
  type WorldState,
} from "./types";

function clamp(val: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, val));
}

function normalizeAngle(angle: number): number {
  let a = angle;
  while (a > Math.PI) a -= Math.PI * 2;
  while (a < -Math.PI) a += Math.PI * 2;
  return a;
}

function angleDiff(from: number, to: number): number {
  return normalizeAngle(to - from);
}

// Spawn 6 planets in a readable, well-spaced cosmic ring around the central launch bay
function createPlanetNodes(projects: Project[]): GameNode[] {
  const cx = WORLD_SIZE.width / 2;
  const cy = WORLD_SIZE.height / 2;
  const count = Math.max(1, projects.length);

  return projects.map((proj, idx) => {
    const baseAngle = (idx / count) * Math.PI * 2 - Math.PI / 2;
    const dist = idx % 2 === 0 ? 310 : 375;
    const px = clamp(cx + Math.cos(baseAngle) * dist, 150, WORLD_SIZE.width - 150);
    const py = clamp(cy + Math.sin(baseAngle) * dist * 0.78, 130, WORLD_SIZE.height - 130);
    const radius = 20 + (idx % 3) * 4;
    const biomePalette = BIOME_COLORS[proj.biome];

    return {
      id: proj.slug,
      slug: proj.slug,
      title: proj.title,
      category: proj.engine,
      x: Math.round(px),
      y: Math.round(py),
      color: biomePalette.accent,
      ringColor: biomePalette.ring,
      biome: proj.biome,
      desc: proj.tagline || proj.description,
      tags: proj.technologies,
      raw: proj,
      radius,
      gravityRadius: radius * 3.8,
      orbitRadius: radius + 34,
      mass: 1.0,
      hasRing: idx % 2 === 0 || idx === 5,
      ringAngle: -0.26 + (idx % 3) * 0.14,
      moonAngle: idx * 1.1,
      moonSpeed: 0.7 + (idx % 3) * 0.22,
      moonDistance: radius + 18 + (idx % 2) * 8,
      moonSize: 3 + (idx % 2),
      scanProgress: 0,
      scanned: false,
      pulsePhase: idx * 0.9,
    };
  });
}

function createStarfield(rng: () => number, count = 170): Star[] {
  const starColors = ["#fff8e7", "#fff8e7", "#a5e8ff", "#ffd166", "#d8b4ff", "#ff9ebb"];
  const stars: Star[] = [];
  for (let i = 0; i < count; i++) {
    const depth = i < count * 0.55 ? 0.18 : i < count * 0.85 ? 0.36 : 0.62;
    stars.push({
      x: rng() * WORLD_SIZE.width,
      y: rng() * WORLD_SIZE.height,
      depth,
      size: depth > 0.5 && rng() > 0.6 ? 2 : 1,
      color: starColors[Math.floor(rng() * starColors.length)],
      twinklePhase: rng() * Math.PI * 2,
      twinkleSpeed: 1.4 + rng() * 3.2,
      isCross: depth > 0.55 && rng() > 0.72,
    });
  }
  return stars;
}

function createParticlePool(): Particle[] {
  return Array.from({ length: PARTICLE_POOL_SIZE }, () => ({
    active: false,
    x: 0,
    y: 0,
    vx: 0,
    vy: 0,
    size: 1,
    life: 0,
    maxLife: 1,
    color: "#fff8e7",
    gravity: 0,
    drag: 0.96,
    square: true,
  }));
}

function createShockwavePool(): Shockwave[] {
  return Array.from({ length: SHOCKWAVE_POOL_SIZE }, () => ({
    active: false,
    x: 0,
    y: 0,
    radius: 0,
    maxRadius: 20,
    life: 0,
    maxLife: 1,
    color: "#fff8e7",
  }));
}

function createFloatingTextPool(): FloatingText[] {
  return Array.from({ length: FLOATING_TEXT_POOL_SIZE }, () => ({
    active: false,
    x: 0,
    y: 0,
    vy: -24,
    text: "",
    color: "#ffd166",
    life: 0,
    maxLife: 0.9,
    scale: 1,
  }));
}

export function spawnParticleBurst(
  world: WorldState,
  x: number,
  y: number,
  color: string,
  count: number,
  speedMin: number,
  speedMax: number,
  rng: () => number = Math.random,
  sizeMax = 3
) {
  let spawned = 0;
  for (let i = 0; i < world.particles.length && spawned < count; i++) {
    const p = world.particles[i];
    if (p.active) continue;
    const angle = rng() * Math.PI * 2;
    const speed = speedMin + rng() * (speedMax - speedMin);
    p.active = true;
    p.x = x;
    p.y = y;
    p.vx = Math.cos(angle) * speed;
    p.vy = Math.sin(angle) * speed;
    p.size = rng() > 0.5 ? Math.max(1, sizeMax) : Math.max(1, sizeMax - 1);
    p.life = 0;
    p.maxLife = 0.28 + rng() * 0.42;
    p.color = color;
    p.gravity = 0;
    p.drag = 0.93;
    p.square = true;
    spawned++;
  }
}

export function spawnShockwave(world: WorldState, x: number, y: number, maxRadius: number, color: string, maxLife = 0.32) {
  for (let i = 0; i < world.shockwaves.length; i++) {
    const sw = world.shockwaves[i];
    if (sw.active) continue;
    sw.active = true;
    sw.x = x;
    sw.y = y;
    sw.radius = 2;
    sw.maxRadius = maxRadius;
    sw.life = 0;
    sw.maxLife = maxLife;
    sw.color = color;
    return;
  }
}

export function spawnFloatingText(
  world: WorldState,
  x: number,
  y: number,
  text: string,
  color = "#ffd166",
  scale = 1
) {
  for (let i = 0; i < world.floatingTexts.length; i++) {
    const ft = world.floatingTexts[i];
    if (ft.active) continue;
    ft.active = true;
    ft.x = x;
    ft.y = y;
    ft.vy = -28;
    ft.text = text;
    ft.color = color;
    ft.life = 0;
    ft.maxLife = 0.85;
    ft.scale = scale;
    return;
  }
}

export function createAsteroid(
  world: WorldState,
  size: AsteroidSize,
  x: number,
  y: number,
  rng: () => number = Math.random
): Asteroid {
  const specs: Record<AsteroidSize, { r: number; hp: number; pts: number; speed: number }> = {
    large: { r: 16, hp: 3, pts: 120, speed: 24 },
    medium: { r: 11, hp: 2, pts: 80, speed: 38 },
    small: { r: 7, hp: 1, pts: 50, speed: 56 },
  };
  const s = specs[size];
  const angle = rng() * Math.PI * 2;
  const speed = s.speed * (0.65 + rng() * 0.7);
  const variant = Math.floor(rng() * 3);
  const palettes = [
    { color: "#706684", shadeColor: "#403754", highlightColor: "#a89ec0" },
    { color: "#7c5e56", shadeColor: "#4a3330", highlightColor: "#b89082" },
    { color: "#4e627a", shadeColor: "#2b384d", highlightColor: "#89a4c4" },
  ];
  const p = palettes[variant];

  return {
    id: world.nextId++,
    x,
    y,
    vx: Math.cos(angle) * speed,
    vy: Math.sin(angle) * speed,
    radius: s.r,
    size,
    hp: s.hp,
    maxHp: s.hp,
    points: s.pts,
    color: p.color,
    shadeColor: p.shadeColor,
    highlightColor: p.highlightColor,
    rotation: rng() * Math.PI * 2,
    vRot: (rng() - 0.5) * 1.4,
    variant,
    hitFlash: 0,
  };
}

export function spawnInitialAsteroids(world: WorldState, count: number, rng: () => number = Math.random) {
  const px = world.player.x;
  const py = world.player.y;

  let added = 0;
  let attempts = 0;
  while (added < count && attempts < count * 8) {
    attempts++;
    const x = 40 + rng() * (WORLD_SIZE.width - 80);
    const y = 40 + rng() * (WORLD_SIZE.height - 80);
    // Keep launch zone clear so players survive the first seconds safely
    if (Math.hypot(x - px, y - py) < 120) continue;
    const size: AsteroidSize = rng() > 0.45 ? "large" : "medium";
    world.asteroids.push(createAsteroid(world, size, x, y, rng));
    added++;
  }
}

export function spawnEnemy(
  world: WorldState,
  kind: EnemyKind,
  x: number,
  y: number,
  rng: () => number = Math.random
): Enemy {
  const specs: Record<EnemyKind, { r: number; hp: number; pts: number }> = {
    drifter: { r: 7, hp: 2, pts: 180 },
    wasp: { r: 8, hp: 2, pts: 240 },
    saucer: { r: 9, hp: 3, pts: 300 },
  };
  const s = specs[kind];
  const node = world.nodes[Math.floor(rng() * world.nodes.length)];

  return {
    id: world.nextId++,
    kind,
    x,
    y,
    vx: (rng() - 0.5) * 40,
    vy: (rng() - 0.5) * 40,
    radius: s.r,
    hp: s.hp,
    maxHp: s.hp,
    points: s.pts,
    angle: rng() * Math.PI * 2,
    hitFlash: 0,
    state: kind === "saucer" ? "orbit" : "patrol",
    stateTimer: 1.2 + rng() * 1.4,
    orbitNodeId: kind === "saucer" && node ? node.id : null,
    orbitAngle: rng() * Math.PI * 2,
    fireCooldown: 1.6 + rng() * 1.5,
    seed: rng() * 100,
  };
}

export function createWorld(
  projects: Project[] = DEFAULT_PROJECTS,
  bestScore = 0,
  rng: () => number = Math.random
): WorldState {
  const cx = WORLD_SIZE.width / 2;
  const cy = WORLD_SIZE.height / 2;

  const world: WorldState = {
    phase: "title",
    outcome: null,
    score: 0,
    bestScore,
    combo: 1,
    comboTimer: 0,
    comboMaxTimer: 4.0,
    wave: 1,
    waveKills: 0,
    waveTargetKills: 6,
    asteroidsDestroyed: 0,
    enemiesDefeated: 0,
    elapsedTime: 0,
    hitstop: 0,
    nextId: 1,
    spawnTimer: 5.5,
    shootingStarTimer: 2.2,
    activeNodeId: null,
    nodes: createPlanetNodes(projects),
    player: {
      x: cx,
      y: cy,
      vx: 0,
      vy: 0,
      angle: -Math.PI / 2,
      thrusting: false,
      isOrbiting: false,
      orbitNodeId: null,
      orbitAngle: 0,
      orbitRadius: 60,
      orbitSpeed: 1.4,
      hp: 6,
      maxHp: 6,
      invulnTimer: 1.0,
      dashCooldown: 0,
      dashMaxCooldown: 1.35,
      dashActiveTimer: 0,
      fireCooldown: 0,
      rapidTimer: 0,
      spreadTimer: 0,
      shieldPulse: 0,
      afterimages: [],
    },
    camera: {
      x: cx,
      y: cy,
      trauma: 0,
      shakeX: 0,
      shakeY: 0,
      hitFlash: 0,
      flashColor: "#fff8e7",
    },
    asteroids: [],
    enemies: [],
    lasers: [],
    pickups: [],
    particles: createParticlePool(),
    shockwaves: createShockwavePool(),
    floatingTexts: createFloatingTextPool(),
    stars: createStarfield(rng, 175),
    shootingStars: [],
  };

  spawnInitialAsteroids(world, 18, rng);
  return world;
}

export function resetWorldForPlay(world: WorldState, projects: Project[] = DEFAULT_PROJECTS, rng: () => number = Math.random) {
  const best = Math.max(world.bestScore, world.score);
  const fresh = createWorld(projects, best, rng);
  fresh.phase = "playing";
  Object.assign(world, fresh);
}

export function addScoreWithCombo(world: WorldState, basePoints: number, x?: number, y?: number, color = "#ffd166"): number {
  const gained = Math.round(basePoints * world.combo);
  world.score += gained;
  if (world.score > world.bestScore) {
    world.bestScore = world.score;
  }
  world.combo = Math.min(8, world.combo + 1);
  world.comboTimer = world.comboMaxTimer;
  if (x !== undefined && y !== undefined) {
    const label = world.combo >= 3 ? `+${gained} x${world.combo - 1}` : `+${gained}`;
    spawnFloatingText(world, x, y, label, color, world.combo >= 4 ? 1.2 : 1);
  }
  return gained;
}

function findAutoAimAngle(world: WorldState, baseAngle: number): number {
  const p = world.player;
  const maxDist = 230;
  const maxCone = 0.72; // ~41 deg cone each side
  let bestScore = Infinity;
  let bestAngle = baseAngle;

  const consider = (tx: number, ty: number, priorityBias: number) => {
    const d = Math.hypot(tx - p.x, ty - p.y);
    if (d > maxDist || d < 8) return;
    const a = Math.atan2(ty - p.y, tx - p.x);
    const diff = Math.abs(angleDiff(baseAngle, a));
    if (diff > maxCone) return;
    const score = d * priorityBias + diff * 110;
    if (score < bestScore) {
      bestScore = score;
      bestAngle = a;
    }
  };

  for (const e of world.enemies) consider(e.x, e.y, 0.75);
  for (const a of world.asteroids) consider(a.x, a.y, 1.0);
  return bestAngle;
}

export function firePlayerWeapon(world: WorldState, input: InputState, events: SimEvent[]) {
  const p = world.player;
  if (p.fireCooldown > 0) return;

  let angle = p.angle;
  if (input.aimWorldX !== null && input.aimWorldY !== null) {
    angle = Math.atan2(input.aimWorldY - p.y, input.aimWorldX - p.x);
    p.angle = angle;
  } else if (input.autoAimEnabled) {
    angle = findAutoAimAngle(world, p.angle);
  }

  const isRapid = p.rapidTimer > 0;
  const isSpread = p.spreadTimer > 0;
  p.fireCooldown = isRapid ? 0.095 : 0.17;

  const speed = 340;
  const muzzleX = p.x + Math.cos(angle) * 11;
  const muzzleY = p.y + Math.sin(angle) * 11;

  const spawnBolt = (shotAngle: number, color: string, coreColor: string, offsetSide = 0) => {
    const perpX = -Math.sin(shotAngle) * offsetSide;
    const perpY = Math.cos(shotAngle) * offsetSide;
    world.lasers.push({
      id: world.nextId++,
      x: muzzleX + perpX,
      y: muzzleY + perpY,
      vx: Math.cos(shotAngle) * speed,
      vy: Math.sin(shotAngle) * speed,
      life: 0,
      maxLife: 0.9,
      fromEnemy: false,
      color,
      coreColor,
      radius: 3.5,
      damage: 1,
    });
  };

  if (isSpread) {
    spawnBolt(angle - 0.19, "#4deeea", "#fff8e7");
    spawnBolt(angle, "#ffd166", "#fff8e7");
    spawnBolt(angle + 0.19, "#4deeea", "#fff8e7");
  } else if (isRapid) {
    spawnBolt(angle, "#ffd166", "#fff8e7", -3);
    spawnBolt(angle, "#ffd166", "#fff8e7", 3);
  } else {
    spawnBolt(angle, "#4deeea", "#fff8e7");
  }

  // Tiny crisp recoil kick + muzzle spark
  p.vx -= Math.cos(angle) * 8;
  p.vy -= Math.sin(angle) * 8;
  spawnParticleBurst(world, muzzleX, muzzleY, isRapid ? "#ffd166" : "#4deeea", 3, 25, 65, Math.random, 1);
  events.push({ type: "laser" });
}

export function damagePlayer(world: WorldState, amount: number, sourceX: number, sourceY: number, events: SimEvent[]) {
  const p = world.player;
  if (p.invulnTimer > 0 || world.phase !== "playing") return;

  p.hp = Math.max(0, p.hp - amount);
  p.invulnTimer = 1.45;
  p.shieldPulse = 1.0;

  // Knockback
  const angle = Math.atan2(p.y - sourceY, p.x - sourceX);
  p.vx += Math.cos(angle) * 145;
  p.vy += Math.sin(angle) * 145;

  world.camera.trauma = Math.min(1, world.camera.trauma + 0.65);
  world.camera.hitFlash = 0.45;
  world.camera.flashColor = "#ff5d73";
  world.hitstop = 0.065;
  world.combo = 1;
  world.comboTimer = 0;

  spawnParticleBurst(world, p.x, p.y, "#ff5d73", 16, 40, 130, Math.random, 2);
  spawnShockwave(world, p.x, p.y, 28, "#ff5d73", 0.3);
  events.push({ type: "playerHit", x: p.x, y: p.y });

  if (p.hp <= 0) {
    world.phase = "gameover";
    world.outcome = "defeat";
    world.bestScore = Math.max(world.bestScore, world.score);
    spawnParticleBurst(world, p.x, p.y, "#ffd166", 28, 30, 160, Math.random, 3);
    spawnShockwave(world, p.x, p.y, 48, "#ffd166", 0.5);
    events.push({ type: "gameover", x: p.x, y: p.y });
  }
}

function maybeDropPickup(world: WorldState, x: number, y: number, forceGem: boolean, rng: () => number) {
  let kind: PickupKind | null = null;
  const roll = rng();

  if (forceGem && roll < 0.62) {
    kind = "gem";
  } else if (roll < 0.24 && world.player.hp < world.player.maxHp) {
    kind = "repair";
  } else if (roll < 0.34) {
    kind = "spread";
  } else if (roll < 0.44) {
    kind = "rapid";
  } else if (roll < 0.72) {
    kind = "gem";
  }

  if (!kind) return;
  const angle = rng() * Math.PI * 2;
  world.pickups.push({
    id: world.nextId++,
    kind,
    x,
    y,
    vx: Math.cos(angle) * 28,
    vy: Math.sin(angle) * 28,
    life: 0,
    maxLife: 11,
    bobPhase: rng() * Math.PI * 2,
  });
}

function wrapCoords(obj: { x: number; y: number }, pad = 16) {
  if (obj.x < -pad) obj.x = WORLD_SIZE.width + pad;
  if (obj.x > WORLD_SIZE.width + pad) obj.x = -pad;
  if (obj.y < -pad) obj.y = WORLD_SIZE.height + pad;
  if (obj.y > WORLD_SIZE.height + pad) obj.y = -pad;
}

function updatePools(world: WorldState, dt: number) {
  for (let i = 0; i < world.particles.length; i++) {
    const p = world.particles[i];
    if (!p.active) continue;
    p.life += dt;
    if (p.life >= p.maxLife) {
      p.active = false;
      continue;
    }
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.vx *= Math.pow(p.drag, dt * 60);
    p.vy *= Math.pow(p.drag, dt * 60);
    p.vy += p.gravity * dt;
  }

  for (let i = 0; i < world.shockwaves.length; i++) {
    const sw = world.shockwaves[i];
    if (!sw.active) continue;
    sw.life += dt;
    if (sw.life >= sw.maxLife) {
      sw.active = false;
      continue;
    }
    const t = sw.life / sw.maxLife;
    sw.radius = 2 + (sw.maxRadius - 2) * (1 - (1 - t) * (1 - t));
  }

  for (let i = 0; i < world.floatingTexts.length; i++) {
    const ft = world.floatingTexts[i];
    if (!ft.active) continue;
    ft.life += dt;
    if (ft.life >= ft.maxLife) {
      ft.active = false;
      continue;
    }
    ft.y += ft.vy * dt;
    ft.vy *= Math.pow(0.92, dt * 60);
  }
}

export function stepWorld(
  world: WorldState,
  input: InputState,
  rawDt: number,
  rng: () => number = Math.random
): SimEvent[] {
  const events: SimEvent[] = [];
  const dt = Math.min(Math.max(rawDt, 0), 0.05);

  // Camera shake & flash tick even during hitstop so impacts feel punchy
  const cam = world.camera;
  cam.trauma = Math.max(0, cam.trauma - dt * 1.8);
  const shakeAmt = cam.trauma * cam.trauma * 8;
  cam.shakeX = (rng() * 2 - 1) * shakeAmt;
  cam.shakeY = (rng() * 2 - 1) * shakeAmt;
  cam.hitFlash = Math.max(0, cam.hitFlash - dt * 2.4);

  // Ambient shooting stars
  world.shootingStarTimer -= dt;
  if (world.shootingStarTimer <= 0) {
    world.shootingStarTimer = 3.5 + rng() * 5.0;
    world.shootingStars.push({
      x: rng() * WORLD_SIZE.width,
      y: rng() * WORLD_SIZE.height * 0.5,
      vx: 220 + rng() * 140,
      vy: 90 + rng() * 60,
      life: 0,
      maxLife: 0.75 + rng() * 0.4,
      color: rng() > 0.5 ? "#fff8e7" : "#4deeea",
    });
  }
  for (let i = world.shootingStars.length - 1; i >= 0; i--) {
    const ss = world.shootingStars[i];
    ss.x += ss.vx * dt;
    ss.y += ss.vy * dt;
    ss.life += dt;
    if (ss.life >= ss.maxLife) world.shootingStars.splice(i, 1);
  }

  // Orbiting moons always animate
  for (const node of world.nodes) {
    node.moonAngle += node.moonSpeed * dt;
    node.pulsePhase += dt * 2.4;
  }

  // In paused or gameover state, let particles fade gently and keep scene calm
  if (world.phase === "paused" || world.phase === "gameover") {
    updatePools(world, dt * 0.5);
    return events;
  }

  // Title screen live world camera tour!
  if (world.phase === "title") {
    world.elapsedTime += dt;
    const t = world.elapsedTime * 0.18;
    const cx = WORLD_SIZE.width / 2;
    const cy = WORLD_SIZE.height / 2;
    world.player.x = cx + Math.cos(t) * 190;
    world.player.y = cy + Math.sin(t * 2) * 85;
    world.player.angle = Math.atan2(Math.cos(t * 2) * 170, -Math.sin(t) * 190);
    world.player.thrusting = true;
    cam.x += (world.player.x - cam.x) * Math.min(1, dt * 2.2);
    cam.y += (world.player.y - cam.y) * Math.min(1, dt * 2.2);

    for (const a of world.asteroids) {
      a.x += a.vx * dt * 0.5;
      a.y += a.vy * dt * 0.5;
      a.rotation += a.vRot * dt * 0.5;
      wrapCoords(a, 24);
    }
    updatePools(world, dt);
    return events;
  }

  // Hitstop freeze frame for heavy impacts
  if (world.hitstop > 0) {
    world.hitstop = Math.max(0, world.hitstop - dt);
    updatePools(world, dt * 0.35);
    return events;
  }

  world.elapsedTime += dt;
  const p = world.player;

  // Cooldowns & timers
  p.invulnTimer = Math.max(0, p.invulnTimer - dt);
  p.dashCooldown = Math.max(0, p.dashCooldown - dt);
  p.dashActiveTimer = Math.max(0, p.dashActiveTimer - dt);
  p.fireCooldown = Math.max(0, p.fireCooldown - dt);
  p.rapidTimer = Math.max(0, p.rapidTimer - dt);
  p.spreadTimer = Math.max(0, p.spreadTimer - dt);
  p.shieldPulse = Math.max(0, p.shieldPulse - dt * 2.5);

  if (world.combo > 1) {
    world.comboTimer -= dt;
    if (world.comboTimer <= 0) {
      world.combo = 1;
      world.comboTimer = 0;
    }
  }

  // Combined movement vector (keyboard + mobile virtual joystick)
  let ix = input.moveX;
  let iy = input.moveY;
  if (Math.hypot(input.touchX, input.touchY) > 0.08) {
    ix = input.touchX;
    iy = input.touchY;
  }
  const mag = Math.hypot(ix, iy);
  if (mag > 1) {
    ix /= mag;
    iy /= mag;
  }

  // Dash impulse
  if (input.dashJustPressed && p.dashCooldown <= 0) {
    const dashAngle = mag > 0.15 ? Math.atan2(iy, ix) : p.angle;
    p.angle = dashAngle;
    p.vx = Math.cos(dashAngle) * 340;
    p.vy = Math.sin(dashAngle) * 340;
    p.dashActiveTimer = 0.2;
    p.dashCooldown = p.dashMaxCooldown;
    p.invulnTimer = Math.max(p.invulnTimer, 0.28);
    world.camera.trauma = Math.min(1, world.camera.trauma + 0.15);
    spawnShockwave(world, p.x, p.y, 18, "#4deeea", 0.22);
    spawnParticleBurst(world, p.x, p.y, "#4deeea", 10, 30, 90, rng, 2);
    events.push({ type: "dash" });
  }

  // Responsive arcade acceleration + damping
  const thrust = p.dashActiveTimer > 0 ? 120 : 370;
  p.thrusting = mag > 0.12 || p.dashActiveTimer > 0;
  if (mag > 0.12) {
    p.vx += ix * thrust * dt;
    p.vy += iy * thrust * dt;
    // Only auto-rotate toward movement when pointer aim isn't overriding
    if (input.aimWorldX === null || input.aimWorldY === null) {
      const targetAngle = Math.atan2(iy, ix);
      const diff = angleDiff(p.angle, targetAngle);
      p.angle += diff * Math.min(1, dt * 14);
    }
  }

  // Subtle gravity slingshot + orbital scanning around planets
  let nearestNode: GameNode | null = null;
  let nearestDist = Infinity;

  for (const node of world.nodes) {
    const dx = node.x - p.x;
    const dy = node.y - p.y;
    const dist = Math.hypot(dx, dy);

    if (dist < node.gravityRadius && dist > node.radius + 8) {
      const pull = (1 - dist / node.gravityRadius) * 42;
      p.vx += (dx / dist) * pull * dt;
      p.vy += (dy / dist) * pull * dt;
    }

    // Hard soft-bounce off planet core so ship never flies through the center
    const minDist = node.radius + 9;
    if (dist < minDist && dist > 0.001) {
      const nx = dx / dist;
      const ny = dy / dist;
      p.x = node.x - nx * minDist;
      p.y = node.y - ny * minDist;
      p.vx -= nx * 60;
      p.vy -= ny * 60;
    }

    if (dist < node.orbitRadius + 38 && dist < nearestDist) {
      nearestDist = dist;
      nearestNode = node;
    }
  }

  world.activeNodeId = nearestNode ? nearestNode.id : null;

  // Automatic diegetic planet scanning when orbiting/lingering nearby!
  if (nearestNode && !nearestNode.scanned) {
    const prevTick = Math.floor(nearestNode.scanProgress * 4);
    nearestNode.scanProgress = Math.min(1, nearestNode.scanProgress + dt * 0.62);
    const nextTick = Math.floor(nearestNode.scanProgress * 4);
    if (nextTick > prevTick && nearestNode.scanProgress < 1) {
      events.push({ type: "scanTick" });
    }
    if (nearestNode.scanProgress >= 1) {
      nearestNode.scanned = true;
      const bonus = addScoreWithCombo(world, 500, nearestNode.x, nearestNode.y - nearestNode.radius - 10, "#5ce6a0");
      spawnFloatingText(world, nearestNode.x, nearestNode.y - nearestNode.radius - 20, `SCANNED +${bonus}`, "#5ce6a0", 1.1);
      spawnShockwave(world, nearestNode.x, nearestNode.y, nearestNode.orbitRadius + 16, nearestNode.color, 0.55);
      spawnParticleBurst(world, nearestNode.x, nearestNode.y, nearestNode.color, 20, 40, 110, rng, 2);
      world.camera.trauma = Math.min(1, world.camera.trauma + 0.28);
      events.push({ type: "scanComplete", x: nearestNode.x, y: nearestNode.y });

      // Check Victory: all planets scanned!
      if (world.nodes.every((n) => n.scanned)) {
        world.phase = "gameover";
        world.outcome = "victory";
        world.bestScore = Math.max(world.bestScore, world.score);
        events.push({ type: "victory" });
      }
    }
  }

  // Aim at explicit pointer when provided
  if (input.aimWorldX !== null && input.aimWorldY !== null) {
    const targetAngle = Math.atan2(input.aimWorldY - p.y, input.aimWorldX - p.x);
    p.angle = targetAngle;
  }

  // Velocity damping & speed cap
  const drag = p.dashActiveTimer > 0 ? 0.96 : 0.94;
  p.vx *= Math.pow(drag, dt * 60);
  p.vy *= Math.pow(drag, dt * 60);
  const maxSpeed = p.dashActiveTimer > 0 ? 350 : 185;
  const speed = Math.hypot(p.vx, p.vy);
  if (speed > maxSpeed) {
    p.vx = (p.vx / speed) * maxSpeed;
    p.vy = (p.vy / speed) * maxSpeed;
  }

  p.x += p.vx * dt;
  p.y += p.vy * dt;

  // Keep player softly bounded inside sector with bounce so camera never breaks
  const margin = 18;
  if (p.x < margin) {
    p.x = margin;
    p.vx = Math.abs(p.vx) * 0.55;
  } else if (p.x > WORLD_SIZE.width - margin) {
    p.x = WORLD_SIZE.width - margin;
    p.vx = -Math.abs(p.vx) * 0.55;
  }
  if (p.y < margin) {
    p.y = margin;
    p.vy = Math.abs(p.vy) * 0.55;
  } else if (p.y > WORLD_SIZE.height - margin) {
    p.y = WORLD_SIZE.height - margin;
    p.vy = -Math.abs(p.vy) * 0.55;
  }

  // Dash afterimages
  if (p.dashActiveTimer > 0) {
    p.afterimages.push({ x: p.x, y: p.y, angle: p.angle, life: 0, maxLife: 0.22 });
  }
  for (let i = p.afterimages.length - 1; i >= 0; i--) {
    const ai = p.afterimages[i];
    ai.life += dt;
    if (ai.life >= ai.maxLife) p.afterimages.splice(i, 1);
  }

  // Continuous hold-to-fire
  if (input.fireHeld) {
    firePlayerWeapon(world, input, events);
  }

  // Smooth look-ahead camera tracking
  const lookAheadX = p.vx * 0.22;
  const lookAheadY = p.vy * 0.22;
  cam.x += (p.x + lookAheadX - cam.x) * Math.min(1, dt * 6.5);
  cam.y += (p.y + lookAheadY - cam.y) * Math.min(1, dt * 6.5);

  // Update lasers
  for (let i = world.lasers.length - 1; i >= 0; i--) {
    const l = world.lasers[i];
    l.x += l.vx * dt;
    l.y += l.vy * dt;
    l.life += dt;
    if (
      l.life >= l.maxLife ||
      l.x < -20 ||
      l.x > WORLD_SIZE.width + 20 ||
      l.y < -20 ||
      l.y > WORLD_SIZE.height + 20
    ) {
      world.lasers.splice(i, 1);
    }
  }

  // Update asteroids
  for (const a of world.asteroids) {
    a.x += a.vx * dt;
    a.y += a.vy * dt;
    a.rotation += a.vRot * dt;
    a.hitFlash = Math.max(0, a.hitFlash - dt * 6);
    wrapCoords(a, 24);
  }

  // Update enemies (3 distinct movement policies!)
  const enemyMax = Math.min(9, 2 + world.wave);
  world.spawnTimer -= dt;
  if (world.spawnTimer <= 0 && world.enemies.length < enemyMax) {
    const ramp = clamp(6.0 - world.wave * 0.65, 2.4, 6.0);
    world.spawnTimer = ramp;
    const angle = rng() * Math.PI * 2;
    const spawnDist = 230 + rng() * 90;
    const sx = clamp(p.x + Math.cos(angle) * spawnDist, 40, WORLD_SIZE.width - 40);
    const sy = clamp(p.y + Math.sin(angle) * spawnDist, 40, WORLD_SIZE.height - 40);
    const roll = rng();
    let kind: EnemyKind = "drifter";
    if (world.wave >= 2 && roll > 0.62) kind = "saucer";
    else if (roll > 0.35) kind = "wasp";
    world.enemies.push(spawnEnemy(world, kind, sx, sy, rng));
  }

  for (const e of world.enemies) {
    e.hitFlash = Math.max(0, e.hitFlash - dt * 6);
    const dx = p.x - e.x;
    const dy = p.y - e.y;
    const dist = Math.hypot(dx, dy);

    if (e.kind === "drifter") {
      // Weaves steadily toward player's broad zone with sinusoidal sway
      e.seed += dt * 2.2;
      const toPlayer = Math.atan2(dy, dx);
      const weaveAngle = toPlayer + Math.sin(e.seed) * 0.9;
      e.vx += Math.cos(weaveAngle) * 58 * dt;
      e.vy += Math.sin(weaveAngle) * 58 * dt;
      const spd = Math.hypot(e.vx, e.vy);
      if (spd > 68) {
        e.vx = (e.vx / spd) * 68;
        e.vy = (e.vy / spd) * 68;
      }
      e.angle += dt * 1.4;
    } else if (e.kind === "wasp") {
      // Patrols -> Telegraph (0.55s warning!) -> High-speed Lunge!
      e.stateTimer -= dt;
      if (e.state === "patrol") {
        const toPlayer = Math.atan2(dy, dx);
        e.angle = toPlayer;
        e.vx += Math.cos(toPlayer + 0.5) * 44 * dt;
        e.vy += Math.sin(toPlayer + 0.5) * 44 * dt;
        const spd = Math.hypot(e.vx, e.vy);
        if (spd > 56) {
          e.vx = (e.vx / spd) * 56;
          e.vy = (e.vy / spd) * 56;
        }
        if (dist < 195 && e.stateTimer <= 0) {
          e.state = "telegraph";
          e.stateTimer = 0.55;
          e.vx *= 0.2;
          e.vy *= 0.2;
        }
      } else if (e.state === "telegraph") {
        e.angle = Math.atan2(dy, dx);
        e.vx *= 0.88;
        e.vy *= 0.88;
        if (e.stateTimer <= 0) {
          e.state = "lunge";
          e.stateTimer = 0.55;
          e.vx = Math.cos(e.angle) * 205;
          e.vy = Math.sin(e.angle) * 205;
        }
      } else if (e.state === "lunge") {
        if (e.stateTimer <= 0) {
          e.state = "patrol";
          e.stateTimer = 1.6;
        }
      }
    } else if (e.kind === "saucer") {
      // Orbits a planet node and fires slow dodgeable plasma orbs
      const home = world.nodes.find((n) => n.id === e.orbitNodeId) || world.nodes[0];
      if (home) {
        e.orbitAngle += dt * 0.85;
        const targetX = home.x + Math.cos(e.orbitAngle) * (home.orbitRadius + 24);
        const targetY = home.y + Math.sin(e.orbitAngle) * (home.orbitRadius + 24);
        e.vx += (targetX - e.x) * 3.2 * dt;
        e.vy += (targetY - e.y) * 3.2 * dt;
        e.vx *= 0.92;
        e.vy *= 0.92;
      }
      e.fireCooldown -= dt;
      if (e.fireCooldown <= 0 && dist < 290) {
        e.fireCooldown = 2.15;
        const shotAngle = Math.atan2(dy, dx);
        world.lasers.push({
          id: world.nextId++,
          x: e.x,
          y: e.y,
          vx: Math.cos(shotAngle) * 115,
          vy: Math.sin(shotAngle) * 115,
          life: 0,
          maxLife: 2.2,
          fromEnemy: true,
          color: "#f065c8",
          coreColor: "#fff8e7",
          radius: 4,
          damage: 1,
        });
        events.push({ type: "enemyLaser" });
      }
    }

    e.x += e.vx * dt;
    e.y += e.vy * dt;
    wrapCoords(e, 20);
  }

  // Collisions: Lasers vs Asteroids / Enemies / Player
  for (let li = world.lasers.length - 1; li >= 0; li--) {
    const l = world.lasers[li];
    let removed = false;

    if (l.fromEnemy) {
      if (Math.hypot(l.x - p.x, l.y - p.y) < l.radius + 7) {
        damagePlayer(world, 1, l.x, l.y, events);
        world.lasers.splice(li, 1);
      }
      continue;
    }

    // Player laser vs enemy lasers (shoot down enemy orbs!)
    for (let oi = world.lasers.length - 1; oi >= 0; oi--) {
      const other = world.lasers[oi];
      if (!other.fromEnemy) continue;
      if (Math.hypot(l.x - other.x, l.y - other.y) < l.radius + other.radius + 2) {
        spawnParticleBurst(world, other.x, other.y, "#f065c8", 6, 20, 60, rng, 1);
        world.lasers.splice(oi, 1);
        if (oi < li) li--;
        removed = true;
        break;
      }
    }
    if (removed) {
      world.lasers.splice(li, 1);
      continue;
    }

    // Player laser vs Enemies
    for (let ei = world.enemies.length - 1; ei >= 0; ei--) {
      const e = world.enemies[ei];
      if (Math.hypot(l.x - e.x, l.y - e.y) < e.radius + l.radius) {
        e.hp -= l.damage;
        e.hitFlash = 1;
        spawnParticleBurst(world, l.x, l.y, "#ffd166", 4, 25, 70, rng, 1);
        removed = true;
        if (e.hp <= 0) {
          world.enemiesDefeated++;
          world.waveKills++;
          addScoreWithCombo(world, e.points, e.x, e.y, "#ffd166");
          spawnParticleBurst(world, e.x, e.y, e.kind === "saucer" ? "#f065c8" : "#ff5d73", 18, 35, 130, rng, 2);
          spawnShockwave(world, e.x, e.y, 24, "#ffd166", 0.28);
          world.camera.trauma = Math.min(1, world.camera.trauma + 0.34);
          world.hitstop = 0.04;
          maybeDropPickup(world, e.x, e.y, false, rng);
          world.enemies.splice(ei, 1);
          events.push({ type: "enemyKill", x: e.x, y: e.y });

          if (world.waveKills >= world.waveTargetKills) {
            world.wave++;
            world.waveKills = 0;
            world.waveTargetKills = 6 + world.wave * 2;
            if (p.hp < p.maxHp) {
              p.hp = Math.min(p.maxHp, p.hp + 1);
              spawnFloatingText(world, p.x, p.y - 32, "+1 SHIELD", "#5ce6a0", 1.1);
            }
            spawnFloatingText(world, p.x, p.y - 22, `WAVE ${world.wave}!`, "#4deeea", 1.25);
            events.push({ type: "waveUp" });
          }
        } else {
          events.push({ type: "enemyHit" });
        }
        break;
      }
    }
    if (removed) {
      world.lasers.splice(li, 1);
      continue;
    }

    // Player laser vs Asteroids
    for (let ai = world.asteroids.length - 1; ai >= 0; ai--) {
      const a = world.asteroids[ai];
      if (Math.hypot(l.x - a.x, l.y - a.y) < a.radius + l.radius) {
        a.hp -= l.damage;
        a.hitFlash = 1;
        spawnParticleBurst(world, l.x, l.y, a.highlightColor, 4, 20, 65, rng, 1);
        removed = true;
        if (a.hp <= 0) {
          world.asteroidsDestroyed++;
          world.waveKills++;
          addScoreWithCombo(world, a.points, a.x, a.y, "#ffd166");
          spawnParticleBurst(world, a.x, a.y, a.highlightColor, a.size === "large" ? 16 : 10, 30, 110, rng, 2);
          spawnShockwave(world, a.x, a.y, a.radius + 10, a.highlightColor, 0.24);
          world.camera.trauma = Math.min(1, world.camera.trauma + (a.size === "large" ? 0.26 : 0.14));
          if (a.size === "large") world.hitstop = 0.03;

          // Split into smaller chunks!
          if (a.size === "large") {
            world.asteroids.push(createAsteroid(world, "medium", a.x - 5, a.y - 4, rng));
            world.asteroids.push(createAsteroid(world, "medium", a.x + 5, a.y + 4, rng));
          } else if (a.size === "medium") {
            world.asteroids.push(createAsteroid(world, "small", a.x - 3, a.y + 3, rng));
            world.asteroids.push(createAsteroid(world, "small", a.x + 3, a.y - 3, rng));
          } else {
            maybeDropPickup(world, a.x, a.y, true, rng);
          }

          world.asteroids.splice(ai, 1);
          events.push({ type: "asteroidBreak", x: a.x, y: a.y, size: a.size });
        } else {
          events.push({ type: "asteroidHit" });
        }
        break;
      }
    }
    if (removed) {
      world.lasers.splice(li, 1);
    }
  }

  // Keep asteroid field populated
  if (world.asteroids.length < 12) {
    spawnInitialAsteroids(world, 4, rng);
  }

  // Collisions: Player vs Asteroids
  for (let ai = world.asteroids.length - 1; ai >= 0; ai--) {
    const a = world.asteroids[ai];
    if (Math.hypot(p.x - a.x, p.y - a.y) < a.radius + 6) {
      if (p.dashActiveTimer > 0) {
        // Dashing smashes straight through asteroids like a hero!
        addScoreWithCombo(world, a.points, a.x, a.y, "#4deeea");
        spawnParticleBurst(world, a.x, a.y, "#4deeea", 14, 40, 120, rng, 2);
        spawnShockwave(world, a.x, a.y, a.radius + 10, "#4deeea", 0.24);
        world.asteroids.splice(ai, 1);
        world.asteroidsDestroyed++;
        events.push({ type: "asteroidBreak", size: a.size });
      } else {
        damagePlayer(world, 1, a.x, a.y, events);
        // Push asteroid away
        const bump = Math.atan2(a.y - p.y, a.x - p.x);
        a.vx += Math.cos(bump) * 70;
        a.vy += Math.sin(bump) * 70;
      }
    }
  }

  // Collisions: Player vs Enemies
  for (let ei = world.enemies.length - 1; ei >= 0; ei--) {
    const e = world.enemies[ei];
    if (Math.hypot(p.x - e.x, p.y - e.y) < e.radius + 7) {
      if (p.dashActiveTimer > 0) {
        e.hp = 0;
        addScoreWithCombo(world, e.points, e.x, e.y, "#4deeea");
        spawnParticleBurst(world, e.x, e.y, "#4deeea", 16, 40, 120, rng, 2);
        world.enemies.splice(ei, 1);
        world.enemiesDefeated++;
        events.push({ type: "enemyKill" });
      } else {
        damagePlayer(world, 1, e.x, e.y, events);
      }
    }
  }

  // Pickups (gentle magnetic pull!)
  for (let i = world.pickups.length - 1; i >= 0; i--) {
    const pk = world.pickups[i];
    pk.life += dt;
    pk.bobPhase += dt * 5;
    if (pk.life >= pk.maxLife) {
      world.pickups.splice(i, 1);
      continue;
    }

    const dx = p.x - pk.x;
    const dy = p.y - pk.y;
    const dist = Math.hypot(dx, dy);
    if (dist < 76 && dist > 1) {
      const pull = 240 * (1 - dist / 76);
      pk.vx += (dx / dist) * pull * dt * 8;
      pk.vy += (dy / dist) * pull * dt * 8;
    }
    pk.vx *= 0.92;
    pk.vy *= 0.92;
    pk.x += pk.vx * dt;
    pk.y += pk.vy * dt;

    if (dist < 16) {
      if (pk.kind === "gem") {
        addScoreWithCombo(world, 150, pk.x, pk.y, "#4deeea");
        spawnParticleBurst(world, pk.x, pk.y, "#4deeea", 8, 25, 70, rng, 1);
        events.push({ type: "pickup", kind: "gem" });
      } else if (pk.kind === "spread") {
        p.spreadTimer = 8.5;
        spawnFloatingText(world, pk.x, pk.y - 6, "SPREAD!", "#4deeea", 1.15);
        spawnShockwave(world, pk.x, pk.y, 20, "#4deeea", 0.25);
        events.push({ type: "powerup", kind: "spread" });
      } else if (pk.kind === "rapid") {
        p.rapidTimer = 8.5;
        spawnFloatingText(world, pk.x, pk.y - 6, "RAPID!", "#ffd166", 1.15);
        spawnShockwave(world, pk.x, pk.y, 20, "#ffd166", 0.25);
        events.push({ type: "powerup", kind: "rapid" });
      } else if (pk.kind === "repair") {
        p.hp = Math.min(p.maxHp, p.hp + 1);
        spawnFloatingText(world, pk.x, pk.y - 6, "+1 SHIELD", "#5ce6a0", 1.15);
        spawnShockwave(world, pk.x, pk.y, 22, "#5ce6a0", 0.28);
        events.push({ type: "powerup", kind: "repair" });
      }
      world.pickups.splice(i, 1);
    }
  }

  updatePools(world, dt);
  return events;
}

export function getHudSnapshot(world: WorldState): HudSnapshot {
  const active = world.activeNodeId ? world.nodes.find((n) => n.id === world.activeNodeId) || null : null;
  const scannedCount = world.nodes.filter((n) => n.scanned).length;
  const dashReadyRatio = 1 - clamp(world.player.dashCooldown / world.player.dashMaxCooldown, 0, 1);

  return {
    phase: world.phase,
    outcome: world.outcome,
    score: world.score,
    bestScore: world.bestScore,
    hp: world.player.hp,
    maxHp: world.player.maxHp,
    combo: world.combo,
    comboRatio: clamp(world.comboTimer / world.comboMaxTimer, 0, 1),
    wave: world.wave,
    scannedCount,
    totalPlanets: world.nodes.length,
    dashReadyRatio,
    rapidTimer: world.player.rapidTimer,
    spreadTimer: world.player.spreadTimer,
    activeNode: active
      ? {
          id: active.id,
          slug: active.slug,
          title: active.title,
          category: active.category,
          desc: active.desc,
          tags: active.tags,
          color: active.color,
          biome: active.biome,
          scanProgress: active.scanProgress,
          scanned: active.scanned,
          raw: active.raw,
        }
      : null,
    asteroidsDestroyed: world.asteroidsDestroyed,
    enemiesDefeated: world.enemiesDefeated,
    elapsedTime: world.elapsedTime,
  };
}
