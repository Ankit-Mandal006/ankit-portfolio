import { createSpriteBank, type SpriteBank } from "./sprites";
import { BIOME_COLORS, PALETTE, WORLD_SIZE, type GameNode, type WorldState } from "./types";

// Authentic low-resolution pixel-art virtual canvas renderer
export class PixelGameRenderer {
  private displayCanvas: HTMLCanvasElement;
  private displayCtx: CanvasRenderingContext2D;
  private bufferCanvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private sprites: SpriteBank;

  private displayW = 800;
  private displayH = 600;
  private virtualW = 320;
  private virtualH = 240;
  private pixelScale = 3;
  private isCompact = false;
  private animTime = 0;

  constructor(canvas: HTMLCanvasElement) {
    this.displayCanvas = canvas;
    this.displayCtx = canvas.getContext("2d", { alpha: false })!;
    this.displayCtx.imageSmoothingEnabled = false;

    this.bufferCanvas = document.createElement("canvas");
    this.ctx = this.bufferCanvas.getContext("2d", { alpha: false })!;
    this.ctx.imageSmoothingEnabled = false;

    this.sprites = createSpriteBank();
  }

  public resize(cssW: number, cssH: number) {
    this.isCompact = cssW < 768;
    // Strict integer pixel scale guarantees razor-sharp uniform pixels with zero shimmer/flicker
    this.pixelScale = cssW < 640 ? 2 : 3;
    this.virtualW = Math.max(200, Math.floor(cssW / this.pixelScale));
    this.virtualH = Math.max(160, Math.floor(cssH / this.pixelScale));

    // Display canvas matches exact integer multiple of virtual buffer (zero fractional resampling, 4x faster on high-DPI mobile!)
    this.displayW = this.virtualW * this.pixelScale;
    this.displayH = this.virtualH * this.pixelScale;
    this.displayCanvas.width = this.displayW;
    this.displayCanvas.height = this.displayH;
    this.displayCtx.imageSmoothingEnabled = false;

    this.bufferCanvas.width = this.virtualW;
    this.bufferCanvas.height = this.virtualH;
    this.ctx.imageSmoothingEnabled = false;
  }

  public screenToWorld(offsetCssX: number, offsetCssY: number, cssW: number, cssH: number, world: WorldState) {
    const vx = (offsetCssX / Math.max(1, cssW)) * this.virtualW;
    const vy = (offsetCssY / Math.max(1, cssH)) * this.virtualH;
    const camX = world.camera.x + world.camera.shakeX;
    const camY = world.camera.y + world.camera.shakeY;
    return {
      x: camX + (vx - this.virtualW / 2),
      y: camY + (vy - this.virtualH / 2),
    };
  }

  private drawPixelCircle(cx: number, cy: number, r: number, color: string, step = 1, dotted = false) {
    const ctx = this.ctx;
    ctx.fillStyle = color;
    const ri = Math.round(r);
    const segments = Math.max(16, Math.round(ri * 3.4));
    for (let i = 0; i < segments; i += step) {
      if (dotted && i % 2 === 1) continue;
      const a = (i / segments) * Math.PI * 2;
      ctx.fillRect(Math.round(cx + Math.cos(a) * ri), Math.round(cy + Math.sin(a) * ri), 1, 1);
    }
  }

  private drawPixelArc(
    cx: number,
    cy: number,
    r: number,
    progress: number,
    color: string,
    thickness = 2
  ) {
    const ctx = this.ctx;
    ctx.fillStyle = color;
    const total = Math.max(24, Math.round(r * 5));
    const count = Math.floor(total * Math.max(0, Math.min(1, progress)));
    for (let i = 0; i <= count; i++) {
      const a = -Math.PI / 2 + (i / total) * Math.PI * 2;
      for (let t = 0; t < thickness; t++) {
        ctx.fillRect(Math.round(cx + Math.cos(a) * (r + t)), Math.round(cy + Math.sin(a) * (r + t)), 1, 1);
      }
    }
  }

  private drawPixelLine(x0: number, y0: number, x1: number, y1: number, color: string, dashGap = 0) {
    const ctx = this.ctx;
    ctx.fillStyle = color;
    const ix0 = Math.round(x0);
    const iy0 = Math.round(y0);
    const ix1 = Math.round(x1);
    const iy1 = Math.round(y1);
    const dx = Math.abs(ix1 - ix0);
    const dy = Math.abs(iy1 - iy0);
    const steps = Math.max(dx, dy, 1);
    for (let i = 0; i <= steps; i++) {
      if (dashGap > 0 && Math.floor(i / dashGap) % 2 === 1) continue;
      const px = Math.round(ix0 + ((ix1 - ix0) * i) / steps);
      const py = Math.round(iy0 + ((iy1 - iy0) * i) / steps);
      ctx.fillRect(px, py, 1, 1);
    }
  }

  private drawPlanetRing(cx: number, cy: number, node: GameNode, half: "back" | "front") {
    const ctx = this.ctx;
    const rx = node.radius * 1.65;
    const ry = node.radius * 0.48;
    const cosR = Math.cos(node.ringAngle);
    const sinR = Math.sin(node.ringAngle);
    const start = half === "back" ? Math.PI : 0;
    const end = half === "back" ? Math.PI * 2 : Math.PI;
    const segs = 44;

    for (let layer = 0; layer < 2; layer++) {
      ctx.fillStyle = layer === 0 ? node.ringColor : PALETTE.cream;
      ctx.globalAlpha = layer === 0 ? 0.92 : 0.42;
      for (let i = 0; i < segs; i++) {
        const a = start + (i / segs) * (end - start);
        const lx = Math.cos(a) * (rx + layer * 2);
        const ly = Math.sin(a) * (ry + layer * 0.7);
        const px = cx + lx * cosR - ly * sinR;
        const py = cy + lx * sinR + ly * cosR;
        ctx.fillRect(Math.round(px), Math.round(py), 2, 1);
      }
    }
    ctx.globalAlpha = 1;
  }

  public render(world: WorldState, dt: number) {
    this.animTime += dt;
    const ctx = this.ctx;
    const vw = this.virtualW;
    const vh = this.virtualH;
    const camX = Math.round(world.camera.x + world.camera.shakeX);
    const camY = Math.round(world.camera.y + world.camera.shakeY);
    const originX = camX - Math.floor(vw / 2);
    const originY = camY - Math.floor(vh / 2);

    // 1. Tiled Bayer-dithered cosmic nebula backdrop (parallax 0.14x)
    const tile = this.sprites.nebulaTile;
    const tw = tile.width;
    const th = tile.height;
    const offX = -(((camX * 0.14) % tw) + tw) % tw;
    const offY = -(((camY * 0.14) % th) + th) % th;
    for (let y = Math.floor(offY); y < vh; y += th) {
      for (let x = Math.floor(offX); x < vw; x += tw) {
        ctx.drawImage(tile, x, y);
      }
    }

    // 2. Multi-plane gentle twinkling pixel starfield (never pops on/off)
    for (const s of world.stars) {
      const sx = (((s.x - camX * s.depth) % vw) + vw) % vw;
      const sy = (((s.y - camY * s.depth) % vh) + vh) % vh;
      const twinkle = 0.52 + 0.48 * Math.sin(this.animTime * s.twinkleSpeed * 0.65 + s.twinklePhase);
      ctx.globalAlpha = twinkle;
      ctx.fillStyle = s.color;
      const px = Math.floor(sx);
      const py = Math.floor(sy);
      if (s.isCross) {
        ctx.fillRect(px, py - 1, 1, 3);
        ctx.fillRect(px - 1, py, 3, 1);
        ctx.fillStyle = "#fff8e7";
        ctx.fillRect(px, py, 1, 1);
      } else {
        ctx.fillRect(px, py, s.size, s.size);
      }
    }
    ctx.globalAlpha = 1;

    // 3. Ambient shooting stars
    for (const ss of world.shootingStars) {
      const sx = ss.x - originX;
      const sy = ss.y - originY;
      const alpha = 1 - ss.life / ss.maxLife;
      ctx.globalAlpha = alpha;
      this.drawPixelLine(sx, sy, sx - ss.vx * 0.06, sy - ss.vy * 0.06, ss.color);
      ctx.fillStyle = PALETTE.cream;
      ctx.fillRect(Math.round(sx), Math.round(sy), 2, 2);
    }
    ctx.globalAlpha = 1;

    // 4. Subtle pixel sector grid dots + world boundary wall
    ctx.fillStyle = "rgba(155, 114, 255, 0.17)";
    const gridSize = 48;
    const gxStart = Math.floor(originX / gridSize) * gridSize;
    const gyStart = Math.floor(originY / gridSize) * gridSize;
    for (let gx = gxStart; gx <= originX + vw + gridSize; gx += gridSize) {
      for (let gy = gyStart; gy <= originY + vh + gridSize; gy += gridSize) {
        if (gx < 0 || gy < 0 || gx > WORLD_SIZE.width || gy > WORLD_SIZE.height) continue;
        ctx.fillRect(Math.round(gx - originX), Math.round(gy - originY), 1, 1);
      }
    }

    // World boundary glowing dashed frame
    const bx0 = -originX;
    const by0 = -originY;
    const bx1 = WORLD_SIZE.width - originX;
    const by1 = WORLD_SIZE.height - originY;
    if (bx0 > 0) this.drawPixelLine(bx0, Math.max(0, by0), bx0, Math.min(vh, by1), PALETTE.coral, 4);
    if (bx1 < vw) this.drawPixelLine(bx1, Math.max(0, by0), bx1, Math.min(vh, by1), PALETTE.coral, 4);
    if (by0 > 0) this.drawPixelLine(Math.max(0, bx0), by0, Math.min(vw, bx1), by0, PALETTE.coral, 4);
    if (by1 < vh) this.drawPixelLine(Math.max(0, bx0), by1, Math.min(vw, bx1), by1, PALETTE.coral, 4);

    // 5. Planet gravity wells, orbital rings, pixel planets, moons & scan arcs
    for (const node of world.nodes) {
      const nx = Math.round(node.x - originX);
      const ny = Math.round(node.y - originY);
      if (nx < -120 || nx > vw + 120 || ny < -120 || ny > vh + 120) continue;

      const isActive = world.activeNodeId === node.id;
      const biome = BIOME_COLORS[node.biome];

      // Dotted orbital scan track
      ctx.globalAlpha = isActive ? 0.72 : node.scanned ? 0.35 : 0.22;
      this.drawPixelCircle(
        nx,
        ny,
        node.orbitRadius,
        node.scanned ? PALETTE.mint : isActive ? PALETTE.gold : biome.accent,
        1,
        true
      );
      ctx.globalAlpha = 1;

      // Active target corner brackets (steady pixel-crisp frame)
      if (isActive) {
        const b = node.radius + 14;
        ctx.fillStyle = PALETTE.gold;
        ctx.fillRect(nx - b, ny - b, 5, 1);
        ctx.fillRect(nx - b, ny - b, 1, 5);
        ctx.fillRect(nx + b - 4, ny - b, 5, 1);
        ctx.fillRect(nx + b, ny - b, 1, 5);
        ctx.fillRect(nx - b, ny + b, 5, 1);
        ctx.fillRect(nx - b, ny + b - 4, 1, 5);
        ctx.fillRect(nx + b - 4, ny + b, 5, 1);
        ctx.fillRect(nx + b, ny + b - 4, 1, 5);
      }

      // Moon behind planet check
      const mx = Math.round(nx + Math.cos(node.moonAngle) * node.moonDistance);
      const my = Math.round(ny + Math.sin(node.moonAngle) * node.moonDistance * 0.6);
      const moonBehind = Math.sin(node.moonAngle) < 0;
      const drawMoon = () => {
        ctx.fillStyle = PALETTE.outline;
        ctx.fillRect(mx - node.moonSize, my - node.moonSize + 1, node.moonSize * 2, node.moonSize * 2 - 2);
        ctx.fillRect(mx - node.moonSize + 1, my - node.moonSize, node.moonSize * 2 - 2, node.moonSize * 2);
        ctx.fillStyle = PALETTE.slateLight;
        ctx.fillRect(mx - node.moonSize + 1, my - node.moonSize + 1, node.moonSize * 2 - 2, node.moonSize * 2 - 2);
        ctx.fillStyle = PALETTE.cream;
        ctx.fillRect(mx - node.moonSize + 1, my - node.moonSize + 1, 2, 2);
      };

      if (moonBehind) drawMoon();
      if (node.hasRing) this.drawPlanetRing(nx, ny, node, "back");

      // Planet sprite (uniquely seeded from real game slug)
      const planetImg = this.sprites.getPlanet(node.biome, node.radius, node.planetSeed);
      ctx.drawImage(planetImg, Math.round(nx - planetImg.width / 2), Math.round(ny - planetImg.height / 2));

      if (node.hasRing) this.drawPlanetRing(nx, ny, node, "front");
      if (!moonBehind) drawMoon();

      // Diegetic scan progress ring right around planet
      if (node.scanProgress > 0 && !node.scanned) {
        this.drawPixelArc(nx, ny, node.radius + 7, 1, "rgba(13,10,26,0.65)", 2);
        this.drawPixelArc(nx, ny, node.radius + 7, node.scanProgress, PALETTE.gold, 2);
      } else if (node.scanned) {
        // Crisp green check flag orbiting top edge
        const fx = nx;
        const fy = ny - node.radius - 10;
        ctx.fillStyle = PALETTE.outline;
        ctx.fillRect(fx - 4, fy - 4, 9, 8);
        ctx.fillStyle = PALETTE.mint;
        ctx.fillRect(fx - 3, fy - 3, 7, 6);
        ctx.fillStyle = PALETTE.outline;
        ctx.fillRect(fx - 1, fy, 1, 2);
        ctx.fillRect(fx, fy + 1, 1, 1);
        ctx.fillRect(fx + 1, fy - 1, 1, 2);
      }

      // Crisp small planet name tag underneath (shifted clear of scan arc)
      ctx.font = "bold 6px monospace";
      ctx.textAlign = "center";
      const labelY = ny + node.radius + 16;
      const upperTitle = node.title.toUpperCase();
      const labelText = upperTitle.length > 18 ? `${upperTitle.slice(0, 17)}…` : upperTitle;
      ctx.fillStyle = PALETTE.outline;
      ctx.fillText(labelText, nx + 1, labelY + 1);
      ctx.fillText(labelText, nx - 1, labelY);
      ctx.fillStyle = isActive ? PALETTE.gold : node.scanned ? PALETTE.mint : PALETTE.cream;
      ctx.fillText(labelText, nx, labelY);
    }

    // 6. Pickups (smooth bobbing gems & power-ups, gentle fade instead of strobe blink)
    for (const pk of world.pickups) {
      const px = Math.round(pk.x - originX);
      const py = Math.round(pk.y - originY + Math.sin(pk.bobPhase) * 2);
      const remaining = pk.maxLife - pk.life;
      if (remaining < 2.2) {
        ctx.globalAlpha = Math.max(0.25, remaining / 2.2);
      }
      const sprite = this.sprites.pickups[pk.kind];
      ctx.drawImage(sprite, Math.round(px - sprite.width / 2), Math.round(py - sprite.height / 2));
      ctx.globalAlpha = 1;
    }

    // 7. Asteroids (smooth rotation, clean visual hit pulse)
    for (const a of world.asteroids) {
      const ax = Math.round(a.x - originX);
      const ay = Math.round(a.y - originY);
      if (ax < -40 || ax > vw + 40 || ay < -40 || ay > vh + 40) continue;

      const paletteIdx = a.variant;
      const img = this.sprites.getAsteroid(a.size, a.radius, a.variant, paletteIdx);
      ctx.save();
      ctx.translate(ax, ay);
      ctx.rotate(a.rotation);
      ctx.drawImage(img, Math.round(-img.width / 2), Math.round(-img.height / 2));
      ctx.restore();
      if (a.hitFlash > 0.2) {
        ctx.globalAlpha = Math.min(0.65, a.hitFlash * 0.65);
        this.drawPixelCircle(ax, ay, a.radius, PALETTE.cream);
        ctx.globalAlpha = 1;
      }
    }

    // 8. Enemies + Wasp lunge telegraph sightline
    for (const e of world.enemies) {
      const ex = Math.round(e.x - originX);
      const ey = Math.round(e.y - originY);
      if (ex < -40 || ex > vw + 40 || ey < -40 || ey > vh + 40) continue;

      if (e.kind === "wasp" && e.state === "telegraph") {
        const endX = ex + Math.cos(e.angle) * 140;
        const endY = ey + Math.sin(e.angle) * 140;
        const blink = Math.floor(this.animTime * 20) % 2 === 0;
        this.drawPixelLine(ex, ey, endX, endY, blink ? PALETTE.coral : PALETTE.gold, 3);
        this.drawPixelCircle(ex, ey, e.radius + 5 + (blink ? 2 : 0), PALETTE.coral);
      }

      const sprite = this.sprites.enemies[e.kind];
      ctx.save();
      ctx.translate(ex, ey);
      if (e.kind === "wasp") {
        ctx.rotate(Math.round((e.angle / (Math.PI * 2)) * 16) * ((Math.PI * 2) / 16));
      } else if (e.kind === "saucer") {
        ctx.translate(0, Math.round(Math.sin(this.animTime * 6 + e.id) * 1.5));
      }
      ctx.drawImage(sprite, Math.round(-sprite.width / 2), Math.round(-sprite.height / 2));
      if (e.hitFlash > 0.2) {
        ctx.fillStyle = "rgba(255, 248, 231, 0.78)";
        ctx.fillRect(-5, -5, 10, 10);
      }
      ctx.restore();
    }

    // 9. Lasers & enemy plasma orbs
    for (const l of world.lasers) {
      const lx = Math.round(l.x - originX);
      const ly = Math.round(l.y - originY);
      if (l.fromEnemy) {
        const pulse = Math.floor(this.animTime * 14) % 2 === 0 ? 1 : 0;
        ctx.fillStyle = PALETTE.outline;
        ctx.fillRect(lx - 4, ly - 4, 8, 8);
        ctx.fillStyle = l.color;
        ctx.fillRect(lx - 3 - pulse, ly - 3, 6 + pulse * 2, 6);
        ctx.fillRect(lx - 3, ly - 3 - pulse, 6, 6 + pulse * 2);
        ctx.fillStyle = l.coreColor;
        ctx.fillRect(lx - 1, ly - 1, 2, 2);
      } else {
        const tx = Math.round(lx - l.vx * 0.025);
        const ty = Math.round(ly - l.vy * 0.025);
        this.drawPixelLine(tx, ty, lx, ly, l.color);
        ctx.fillStyle = l.color;
        ctx.fillRect(lx - 1, ly - 1, 3, 3);
        ctx.fillStyle = l.coreColor;
        ctx.fillRect(lx, ly, 1, 1);
      }
    }

    // 10. Shockwaves
    for (const sw of world.shockwaves) {
      if (!sw.active) continue;
      ctx.globalAlpha = Math.max(0, 1 - sw.life / sw.maxLife);
      this.drawPixelCircle(sw.x - originX, sw.y - originY, sw.radius, sw.color);
    }
    ctx.globalAlpha = 1;

    // 11. Player afterimages + thruster flame + SOLID flicker-free pixel starship
    const p = world.player;
    for (const ai of p.afterimages) {
      ctx.globalAlpha = (1 - ai.life / ai.maxLife) * 0.4;
      ctx.save();
      ctx.translate(Math.round(ai.x - originX), Math.round(ai.y - originY));
      ctx.rotate(ai.angle);
      ctx.fillStyle = PALETTE.cyan;
      ctx.fillRect(-5, -3, 10, 6);
      ctx.restore();
    }
    ctx.globalAlpha = 1;

    const px = Math.round(p.x - originX);
    const py = Math.round(p.y - originY);

    if (world.phase !== "gameover") {
      ctx.save();
      ctx.translate(px, py);
      ctx.rotate(p.angle);

      // Smooth warm pixel thruster flame (gentle pulse, no harsh strobing)
      if (p.thrusting) {
        const pulse = Math.round(Math.sin(this.animTime * 18) * 1.2 + 1.2);
        const len = p.dashActiveTimer > 0 ? 11 + pulse : 5 + pulse;
        ctx.fillStyle = p.dashActiveTimer > 0 ? PALETTE.cyan : PALETTE.coral;
        ctx.fillRect(-7 - len, -2, len, 4);
        ctx.fillStyle = p.dashActiveTimer > 0 ? PALETTE.cream : PALETTE.gold;
        ctx.fillRect(-6 - Math.round(len * 0.65), -1, Math.round(len * 0.65), 2);
      }

      const ship = this.sprites.playerShip;
      ctx.drawImage(ship, Math.round(-ship.width / 2), Math.round(-ship.height / 2));
      ctx.restore();

      // Steady glowing energy shield bubble during invulnerability
      if (p.invulnTimer > 0 || p.shieldPulse > 0) {
        const shieldAlpha = Math.max(
          p.shieldPulse * 0.9,
          p.invulnTimer > 0 ? 0.35 + 0.28 * Math.sin(this.animTime * 10) : 0
        );
        ctx.globalAlpha = shieldAlpha;
        this.drawPixelCircle(px, py, 12, p.shieldPulse > 0.3 ? PALETTE.gold : PALETTE.cyan, 1, false);
        ctx.globalAlpha = 1;
      }
    }

    // 12. Pooled pixel debris particles
    for (const pt of world.particles) {
      if (!pt.active) continue;
      const alpha = Math.max(0, 1 - pt.life / pt.maxLife);
      ctx.globalAlpha = alpha;
      ctx.fillStyle = pt.color;
      const s = pt.size;
      ctx.fillRect(Math.round(pt.x - originX - s / 2), Math.round(pt.y - originY - s / 2), s, s);
    }
    ctx.globalAlpha = 1;

    // 13. Floating pixel score & wave popups
    ctx.font = "bold 7px monospace";
    ctx.textAlign = "center";
    for (const ft of world.floatingTexts) {
      if (!ft.active) continue;
      const alpha = Math.min(1, (1 - ft.life / ft.maxLife) * 1.6);
      ctx.globalAlpha = alpha;
      const fx = Math.round(ft.x - originX);
      const fy = Math.round(ft.y - originY);
      ctx.fillStyle = PALETTE.outline;
      ctx.fillText(ft.text, fx + 1, fy + 1);
      ctx.fillStyle = ft.color;
      ctx.fillText(ft.text, fx, fy);
    }
    ctx.globalAlpha = 1;

    // 14. Off-screen arrows pointing to nearest unscanned planets (during gameplay)
    if (world.phase === "playing") {
      this.drawOffscreenBeacons(world, originX, originY, vw, vh);
      this.drawMinimap(world, vw, vh);
    }

    // 15. Hit screen flash
    if (world.camera.hitFlash > 0.02) {
      ctx.fillStyle = world.camera.flashColor;
      ctx.globalAlpha = world.camera.hitFlash * 0.28;
      ctx.fillRect(0, 0, vw, vh);
      ctx.globalAlpha = 1;
    }

    // Blit opaque virtual pixel canvas directly to display canvas
    this.displayCtx.drawImage(
      this.bufferCanvas,
      0,
      0,
      this.virtualW,
      this.virtualH,
      0,
      0,
      this.displayW,
      this.displayH
    );
  }

  private drawOffscreenBeacons(world: WorldState, originX: number, originY: number, vw: number, vh: number) {
    const ctx = this.ctx;
    const pad = this.isCompact ? 14 : 18;

    for (const node of world.nodes) {
      if (node.scanned) continue;
      const nx = node.x - originX;
      const ny = node.y - originY;
      if (nx >= 6 && nx <= vw - 6 && ny >= 6 && ny <= vh - 6) continue;

      const angle = Math.atan2(ny - vh / 2, nx - vw / 2);
      const ex = Math.max(pad, Math.min(vw - pad, vw / 2 + Math.cos(angle) * (vw / 2 - pad)));
      const ey = Math.max(
        pad + 20,
        Math.min(vh - pad - (this.isCompact ? 34 : 10), vh / 2 + Math.sin(angle) * (vh / 2 - pad))
      );

      ctx.save();
      ctx.translate(Math.round(ex), Math.round(ey));
      ctx.rotate(angle);
      ctx.fillStyle = PALETTE.outline;
      ctx.fillRect(-4, -4, 9, 8);
      ctx.fillStyle = node.color;
      ctx.fillRect(-3, -2, 4, 4);
      ctx.fillRect(1, -1, 3, 2);
      ctx.restore();
    }
  }

  private drawMinimap(world: WorldState, vw: number, vh: number) {
    const ctx = this.ctx;
    const mw = this.isCompact ? 42 : 62;
    const mh = this.isCompact ? 32 : 46;
    const mx = vw - mw - 6;
    // On mobile, tuck neatly in upper-right below top HUD so touch buttons stay clear
    const my = this.isCompact ? 32 : vh - mh - 8;

    ctx.fillStyle = "rgba(13, 10, 26, 0.82)";
    ctx.fillRect(mx - 1, my - 1, mw + 2, mh + 2);
    ctx.fillStyle = "#4deeea";
    ctx.fillRect(mx - 1, my - 1, mw + 2, 1);
    ctx.fillRect(mx - 1, my + mh, mw + 2, 1);
    ctx.fillRect(mx - 1, my - 1, 1, mh + 2);
    ctx.fillRect(mx + mw, my - 1, 1, mh + 2);

    // Planets on radar
    for (const node of world.nodes) {
      const rx = mx + Math.round((node.x / WORLD_SIZE.width) * (mw - 4)) + 2;
      const ry = my + Math.round((node.y / WORLD_SIZE.height) * (mh - 4)) + 2;
      ctx.fillStyle = node.scanned ? PALETTE.mint : node.id === world.activeNodeId ? PALETTE.gold : node.color;
      ctx.fillRect(rx - 1, ry - 1, 3, 3);
    }

    // Enemies on radar
    ctx.fillStyle = PALETTE.coral;
    for (const e of world.enemies) {
      const rx = mx + Math.round((e.x / WORLD_SIZE.width) * (mw - 4)) + 2;
      const ry = my + Math.round((e.y / WORLD_SIZE.height) * (mh - 4)) + 2;
      ctx.fillRect(rx, ry, 2, 2);
    }

    // Steady bright player blip
    const px = mx + Math.round((world.player.x / WORLD_SIZE.width) * (mw - 4)) + 2;
    const py = my + Math.round((world.player.y / WORLD_SIZE.height) * (mh - 4)) + 2;
    ctx.fillStyle = PALETTE.gold;
    ctx.fillRect(px - 1, py - 1, 2, 2);
  }
}
