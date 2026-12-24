import test from "node:test";
import assert from "node:assert/strict";
import {
  addScoreWithCombo,
  createAsteroid,
  createWorld,
  damagePlayer,
  firePlayerWeapon,
  getHudSnapshot,
  resetWorldForPlay,
  spawnEnemy,
  stepWorld,
} from "./physics";
import type { InputState, SimEvent } from "./types";

const idleInput = (): InputState => ({
  moveX: 0,
  moveY: 0,
  touchX: 0,
  touchY: 0,
  fireHeld: false,
  dashJustPressed: false,
  aimWorldX: null,
  aimWorldY: null,
  autoAimEnabled: true,
});

const fixedRng = () => 0.42;

test("world initializes with clear launch zone and 6 showcase planets", () => {
  const world = createWorld(undefined, 0, fixedRng);
  assert.equal(world.phase, "title");
  assert.equal(world.nodes.length, 6);
  assert.equal(world.player.hp, 6);
  assert.equal(world.player.maxHp, 6);
  for (const ast of world.asteroids) {
    assert.ok(Math.hypot(ast.x - world.player.x, ast.y - world.player.y) >= 120);
  }
});

test("resetWorldForPlay starts playing and preserves bestScore", () => {
  const world = createWorld(undefined, 1200, fixedRng);
  world.score = 2500;
  resetWorldForPlay(world, undefined, fixedRng);
  assert.equal(world.phase, "playing");
  assert.equal(world.score, 0);
  assert.equal(world.bestScore, 2500);
  assert.equal(world.player.hp, 6);
});

test("combo multiplier scales score and caps at x8", () => {
  const world = createWorld(undefined, 0, fixedRng);
  const g1 = addScoreWithCombo(world, 100);
  assert.equal(g1, 100);
  assert.equal(world.combo, 2);
  const g2 = addScoreWithCombo(world, 100);
  assert.equal(g2, 200);
  for (let i = 0; i < 12; i++) addScoreWithCombo(world, 10);
  assert.equal(world.combo, 8);
});

test("firePlayerWeapon spawns spread bolts when spread power-up is active", () => {
  const world = createWorld(undefined, 0, fixedRng);
  world.phase = "playing";
  world.player.spreadTimer = 5;
  const events: SimEvent[] = [];
  firePlayerWeapon(world, idleInput(), events);
  assert.equal(world.lasers.length, 3);
  assert.equal(events[0]?.type, "laser");
});

test("destroying a large asteroid splits it into two medium chunks", () => {
  const world = createWorld(undefined, 0, fixedRng);
  world.phase = "playing";
  world.asteroids = [createAsteroid(world, "large", world.player.x + 30, world.player.y, fixedRng)];
  world.asteroids[0].hp = 1;
  world.lasers = [
    {
      id: 999,
      x: world.player.x + 30,
      y: world.player.y,
      vx: 0,
      vy: 0,
      life: 0,
      maxLife: 1,
      fromEnemy: false,
      color: "#4deeea",
      coreColor: "#fff",
      radius: 4,
      damage: 1,
    },
  ];
  const events = stepWorld(world, idleInput(), 0.016, fixedRng);
  assert.ok(events.some((e) => e.type === "asteroidBreak"));
  assert.equal(world.asteroids.length, 2);
  assert.equal(world.asteroids[0].size, "medium");
  assert.equal(world.asteroids[1].size, "medium");
  assert.ok(world.score > 0);
});

test("wasp enemy telegraphs before lunging at nearby player", () => {
  const world = createWorld(undefined, 0, fixedRng);
  world.phase = "playing";
  const wasp = spawnEnemy(world, "wasp", world.player.x + 120, world.player.y, fixedRng);
  wasp.stateTimer = 0;
  world.enemies = [wasp];

  stepWorld(world, idleInput(), 0.02, fixedRng);
  assert.equal(wasp.state, "telegraph");

  for (let i = 0; i < 35; i++) {
    stepWorld(world, idleInput(), 0.02, fixedRng);
  }
  assert.equal(wasp.state, "lunge");
});

test("orbital scanning completes planet and triggers victory when all scanned", () => {
  const world = createWorld(undefined, 0, fixedRng);
  world.phase = "playing";
  world.player.invulnTimer = 10;
  for (let i = 1; i < world.nodes.length; i++) {
    world.nodes[i].scanned = true;
    world.nodes[i].scanProgress = 1;
  }
  const target = world.nodes[0];
  world.player.x = target.x + target.orbitRadius;
  world.player.y = target.y;

  let victory = false;
  for (let i = 0; i < 60; i++) {
    const events = stepWorld(world, idleInput(), 0.04, fixedRng);
    if (events.some((e) => e.type === "victory")) victory = true;
  }
  assert.equal(target.scanned, true);
  assert.equal(victory, true);
  assert.equal(world.phase, "gameover");
  assert.equal(world.outcome, "victory");
});

test("damagePlayer respects invulnerability and triggers defeat at 0 hp", () => {
  const world = createWorld(undefined, 0, fixedRng);
  world.phase = "playing";
  world.player.invulnTimer = 0;
  world.player.hp = 1;
  const events: SimEvent[] = [];
  damagePlayer(world, 1, 0, 0, events);
  assert.equal(world.player.hp, 0);
  assert.equal(world.phase, "gameover");
  assert.equal(world.outcome, "defeat");
  assert.equal(getHudSnapshot(world).hp, 0);
});

test("dash grants burst speed, cooldown, and invulnerability", () => {
  const world = createWorld(undefined, 0, fixedRng);
  world.phase = "playing";
  world.player.invulnTimer = 0;
  const input = idleInput();
  input.moveX = 1;
  input.dashJustPressed = true;
  const events = stepWorld(world, input, 0.016, fixedRng);
  assert.ok(events.some((e) => e.type === "dash"));
  assert.ok(world.player.dashCooldown > 1.0);
  assert.ok(world.player.invulnTimer > 0.15);
  assert.ok(world.player.vx > 200);
});
