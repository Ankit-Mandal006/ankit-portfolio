"use client";

import { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Gamepad2,
  X,
  ExternalLink,
  Zap,
  Trophy,
  Crosshair,
  ArrowUp,
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  Activity,
} from "lucide-react";

import { GameRenderer } from "@/lib/game-arena/renderer";
import { GamePhysics } from "@/lib/game-arena/physics";
import {
  type Project,
  type GameNode,
  type PlayerPosition,
  type CameraPosition,
  type Particle,
  type Asteroid,
  type Laser,
  type Star,
  MAP_SIZE,
  ASTEROID_COLORS,
  NODE_COLORS,
} from "@/lib/game-arena/types";

interface GameArenaProps {
  isOpen: boolean;
  onClose: () => void;
}

// Stepped pixel-cut clip-paths for authentic 8-bit UI
const PIXEL_BOX_LG = {
  clipPath:
    "polygon(0 8px, 4px 8px, 4px 4px, 8px 4px, 8px 0, calc(100% - 8px) 0, calc(100% - 8px) 4px, calc(100% - 4px) 4px, calc(100% - 4px) 8px, 100% 8px, 100% calc(100% - 8px), calc(100% - 4px) calc(100% - 8px), calc(100% - 4px) calc(100% - 4px), calc(100% - 8px) calc(100% - 4px), calc(100% - 8px) 100%, 8px 100%, 8px calc(100% - 4px), 4px calc(100% - 4px), 4px calc(100% - 8px), 0 calc(100% - 8px))",
};

const PIXEL_BTN = {
  clipPath:
    "polygon(0 4px, 4px 4px, 4px 0, calc(100% - 4px) 0, calc(100% - 4px) 4px, 100% 4px, 100% calc(100% - 4px), calc(100% - 4px) calc(100% - 4px), calc(100% - 4px) 100%, 4px 100%, 4px calc(100% - 4px), 0 calc(100% - 4px))",
};

export default function GameArena({ isOpen, onClose }: GameArenaProps) {
  const [loading, setLoading] = useState(true);
  const [activeNode, setActiveNode] = useState<GameNode | null>(null);
  const [score, setScore] = useState(0);

  const scoreRef = useRef(0);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const rendererRef = useRef<GameRenderer | null>(null);
  const physicsRef = useRef(new GamePhysics());

  const nodesRef = useRef<GameNode[]>([]);
  const starsRef = useRef<Star[]>([]);
  const particlesRef = useRef<Particle[]>([]);
  const asteroidsRef = useRef<Asteroid[]>([]);
  const lasersRef = useRef<Laser[]>([]);

  const playerPosRef = useRef<PlayerPosition>({
    x: MAP_SIZE.width / 2,
    y: MAP_SIZE.height / 2,
    vx: 0,
    vy: 0,
    angle: -Math.PI / 2,
    isOrbiting: false,
    orbitNodeId: null,
    orbitAngle: 0,
    orbitRadius: 180,
    orbitSpeed: 0.02,
  });

  const cameraPosRef = useRef<CameraPosition>({
    x: MAP_SIZE.width / 2,
    y: MAP_SIZE.height / 2,
    shake: 0,
    glitchIntensity: 0,
  });

  const activeNodeIdRef = useRef<string | null>(null);
  const lastShotTimeRef = useRef<number>(0);

  const addScore = (pts: number) => {
    scoreRef.current += pts;
    setScore(scoreRef.current);
  };

  const generateStars = (count = 280) => {
    const stars: Star[] = [];
    for (let i = 0; i < count; i++) {
      stars.push({
        x: Math.random() * MAP_SIZE.width,
        y: Math.random() * MAP_SIZE.height,
        size: Math.random() * 2 + 1,
        alpha: Math.random(),
        pulseSpeed: Math.random() * 2 + 1,
      });
    }
    starsRef.current = stars;
  };

  const spawnAsteroids = (count: number) => {
    const list: Asteroid[] = [];
    for (let i = 0; i < count; i++) {
      const radius = Math.random() * 24 + 18;
      const vertexCount = Math.floor(Math.random() * 4) + 7;
      const vertices: { x: number; y: number }[] = [];

      for (let j = 0; j < vertexCount; j++) {
        const angle = (j / vertexCount) * Math.PI * 2;
        const r = radius * (0.75 + Math.random() * 0.45);
        vertices.push({ x: Math.cos(angle) * r, y: Math.sin(angle) * r });
      }

      list.push({
        id: Math.random().toString(36).substring(2, 9),
        x: Math.random() * MAP_SIZE.width,
        y: Math.random() * MAP_SIZE.height,
        radius,
        vx: (Math.random() - 0.5) * 2.2,
        vy: (Math.random() - 0.5) * 2.2,
        points: Math.round(radius * 10),
        color: ASTEROID_COLORS[Math.floor(Math.random() * ASTEROID_COLORS.length)],
        vertices,
        rotation: Math.random() * Math.PI * 2,
        vRot: (Math.random() - 0.5) * 0.025,
      });
    }
    asteroidsRef.current = [...asteroidsRef.current, ...list];
  };

  const createMeshExplosion = (x: number, y: number, color: string, count = 24) => {
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = Math.random() * 8 + 2;

      const shardVertices = [
        { x: -1, y: -1 },
        { x: 1, y: -1 },
        { x: 1, y: 1 },
        { x: -1, y: 1 },
      ];

      particlesRef.current.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        size: Math.random() * 4 + 3,
        life: 0,
        maxLife: Math.random() * 25 + 15,
        color,
        alpha: 1,
        rotation: Math.random() * Math.PI * 2,
        vRot: (Math.random() - 0.5) * 0.2,
        vertices: shardVertices,
      });
    }
  };

  const fireLaser = (targetWorldX?: number, targetWorldY?: number) => {
    const now = Date.now();
    if (now - lastShotTimeRef.current < 120) return;
    lastShotTimeRef.current = now;

    const p = playerPosRef.current;
    let angle = p.angle;

    if (targetWorldX !== undefined && targetWorldY !== undefined) {
      angle = Math.atan2(targetWorldY - p.y, targetWorldX - p.x);
      p.angle = angle;
    }

    lasersRef.current.push({
      id: Math.random().toString(),
      x: p.x + Math.cos(angle) * 24,
      y: p.y + Math.sin(angle) * 24,
      vx: Math.cos(angle) * 22,
      vy: Math.sin(angle) * 22,
      life: 0,
      maxLife: 55,
    });
  };

  useEffect(() => {
    if (!isOpen) return;

    scoreRef.current = 0;
    setScore(0);
    generateStars();

    let isMounted = true;
    const loadProjects = async () => {
      try {
        const res = await fetch("/api/projects");
        const data: Project[] = res.ok ? await res.json() : [];

        if (isMounted) {
          const padding = 400;
          nodesRef.current = data.map((proj, idx) => {
            const radius = Math.random() * 18 + 32;
            return {
              id: proj.slug,
              slug: proj.slug,
              title: proj.title,
              category: proj.engine || "System",
              x: Math.random() * (MAP_SIZE.width - padding * 2) + padding,
              y: Math.random() * (MAP_SIZE.height - padding * 2) + padding,
              color: NODE_COLORS[idx % NODE_COLORS.length],
              desc: proj.tagline || proj.description || "",
              tags: proj.technologies || [],
              raw: proj,
              radius,
              gravityRadius: radius * 8.5,
              orbitRadius: radius * 3.2,
              mass: 1.2,
              hasRing: Math.random() > 0.4,
              ringAngle: (Math.random() - 0.5) * 0.8,
              ringColor: NODE_COLORS[(idx + 2) % NODE_COLORS.length],
              glitchTimer: 0,
            };
          });

          spawnAsteroids(26);
          setLoading(false);
        }
      } catch {
        if (isMounted) setLoading(false);
      }
    };

    loadProjects();
    return () => {
      isMounted = false;
    };
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;

    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;

    // Disable anti-aliasing on canvas for crisp pixel rendering
    const ctx = canvas.getContext("2d");
    if (ctx) {
      ctx.imageSmoothingEnabled = false;
    }

    rendererRef.current = new GameRenderer(canvas);

    const handleResize = () => {
      const rect = container.getBoundingClientRect();
      const dpr = window.devicePixelRatio || 1;
      canvas.width = rect.width * dpr;
      canvas.height = rect.height * dpr;
      if (ctx) ctx.imageSmoothingEnabled = false;
      rendererRef.current?.resize(canvas.width, canvas.height, dpr);
    };

    handleResize();
    const observer = new ResizeObserver(handleResize);
    observer.observe(container);

    let frameId: number;

    const handleKeyDown = (e: KeyboardEvent) => {
      physicsRef.current.setKeyPressed(e.key, true);
      if (e.code === "Space") {
        e.preventDefault();
        fireLaser();
      }
      if (e.key === "Escape") onClose();
      if (e.key.toLowerCase() === "e" && activeNodeIdRef.current) {
        window.open(`/projects/${activeNodeIdRef.current}`, "_blank");
      }
    };

    const handleKeyUp = (e: KeyboardEvent) => {
      physicsRef.current.setKeyPressed(e.key, false);
    };

    const handlePointerDown = (e: MouseEvent) => {
      if ((e.target as HTMLElement).tagName !== "CANVAS") return;

      const rect = canvas.getBoundingClientRect();
      const mouseCanvasX = e.clientX - rect.left;
      const mouseCanvasY = e.clientY - rect.top;

      const renderer = rendererRef.current;
      if (!renderer) return;

      const { w: viewW, h: viewH } = renderer.getViewBounds();
      const camera = cameraPosRef.current;

      const worldX = camera.x + (mouseCanvasX - viewW / 2);
      const worldY = camera.y + (mouseCanvasY - viewH / 2);

      fireLaser(worldX, worldY);
    };

    window.addEventListener("keydown", handleKeyDown);
    window.addEventListener("keyup", handleKeyUp);
    window.addEventListener("mousedown", handlePointerDown);

    const loop = () => {
      const renderer = rendererRef.current;
      const physics = physicsRef.current;
      const player = playerPosRef.current;
      const camera = cameraPosRef.current;

      if (renderer) {
        const { w: viewW, h: viewH } = renderer.getViewBounds();

        physics.updatePlayerPhysics(player, nodesRef.current);
        physics.updateCamera(player, camera, viewW, viewH);

        lasersRef.current.forEach((l) => {
          l.x += l.vx;
          l.y += l.vy;
          l.life++;
        });
        lasersRef.current = lasersRef.current.filter((l) => l.life < l.maxLife);

        asteroidsRef.current.forEach((a) => {
          a.x += a.vx;
          a.y += a.vy;
          a.rotation += a.vRot;

          if (a.x < 0) a.x = MAP_SIZE.width;
          if (a.x > MAP_SIZE.width) a.x = 0;
          if (a.y < 0) a.y = MAP_SIZE.height;
          if (a.y > MAP_SIZE.height) a.y = 0;
        });

        particlesRef.current.forEach((p) => {
          p.x += p.vx;
          p.y += p.vy;
          p.rotation += p.vRot;
          p.life++;
          p.alpha = Math.max(0, 1 - p.life / p.maxLife);
        });
        particlesRef.current = particlesRef.current.filter((p) => p.life < p.maxLife);

        // Collisions
        lasersRef.current.forEach((laser) => {
          asteroidsRef.current.forEach((ast, index) => {
            const dist = Math.hypot(laser.x - ast.x, laser.y - ast.y);
            if (dist < ast.radius) {
              laser.life = laser.maxLife;
              createMeshExplosion(ast.x, ast.y, ast.color, 24);
              camera.shake = Math.min(22, camera.shake + 8);
              addScore(ast.points);
              asteroidsRef.current.splice(index, 1);
            }
          });
        });

        const playerRadius = 18;
        asteroidsRef.current.forEach((ast, index) => {
          const dist = Math.hypot(player.x - ast.x, player.y - ast.y);
          if (dist < ast.radius + playerRadius) {
            camera.shake = 24;
            createMeshExplosion(ast.x, ast.y, ast.color, 28);

            const bumpAngle = Math.atan2(player.y - ast.y, player.x - ast.x);
            player.vx += Math.cos(bumpAngle) * 12;
            player.vy += Math.sin(bumpAngle) * 12;

            addScore(Math.round(ast.points / 2));
            asteroidsRef.current.splice(index, 1);
          }
        });

        if (asteroidsRef.current.length < 10) {
          spawnAsteroids(6);
        }

        let nearestId: string | null = null;
        let nearestNode: GameNode | null = null;

        nodesRef.current.forEach((n) => {
          const dist = Math.hypot(player.x - n.x, player.y - n.y);
          if (dist < n.orbitRadius + 40) {
            nearestId = n.id;
            nearestNode = n;
          }
        });

        if (activeNodeIdRef.current !== nearestId) {
          activeNodeIdRef.current = nearestId;
          setActiveNode(nearestNode);
        }

        renderer.clear();
        renderer.beginCameraTransform(camera);
        renderer.drawSciFiBackground(starsRef.current, nodesRef.current);
        renderer.drawGrid();
        renderer.drawGravityFields(nodesRef.current, player);
        renderer.drawParticles(particlesRef.current);
        renderer.drawLasers(lasersRef.current);
        renderer.drawAsteroids(asteroidsRef.current);
        renderer.drawNodes(nodesRef.current, activeNodeIdRef.current);
        renderer.drawPlayer(player);
        renderer.endCameraTransform();

        renderer.drawUIOverlay(nodesRef.current, player);
      }

      frameId = requestAnimationFrame(loop);
    };

    loop();

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("keyup", handleKeyUp);
      window.removeEventListener("mousedown", handlePointerDown);
      observer.disconnect();
      cancelAnimationFrame(frameId);
    };
  }, [isOpen, loading, onClose]);

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 bg-[#05030a] flex flex-col p-2 sm:p-4 select-none font-mono"
        >
          {/* Main Pixel-Cut Cabinet Frame */}
          <div
            style={PIXEL_BOX_LG}
            className="relative flex-1 w-full h-full bg-[#090612] border-4 border-cyan-400 flex flex-col shadow-[6px_6px_0px_#083344]"
          >
            {/* Top Arcade HUD */}
            <div className="flex justify-between items-center px-3 sm:px-5 py-2.5 bg-[#110b22] border-b-4 border-cyan-400 text-xs z-10 shrink-0">
              <div className="flex items-center gap-2.5 text-cyan-300">
                <div
                  style={PIXEL_BTN}
                  className="bg-cyan-400 p-1.5 text-[#090612] shadow-[2px_2px_0px_#083344]"
                >
                  <Gamepad2 className="w-4 h-4 stroke-[2.5]" />
                </div>
                <span className="tracking-widest font-black hidden sm:inline text-sm drop-shadow-[2px_2px_0px_#083344]">
                  SPACE ARENA
                </span>
                <span className="sm:hidden font-black text-xs">ARENA</span>
              </div>

              <div className="flex items-center gap-2 sm:gap-3">
                <div
                  style={PIXEL_BTN}
                  className="flex items-center gap-1.5 text-emerald-300 bg-[#06241b] border-2 border-emerald-400 px-2.5 py-1 text-[10px] sm:text-[11px] font-black tracking-wider shadow-[3px_3px_0px_#02120d]"
                >
                  <Activity className="w-3.5 h-3.5 animate-pulse text-emerald-400" />
                  <span className="hidden xs:inline">ONLINE</span>
                </div>

                <div
                  style={PIXEL_BTN}
                  className="flex items-center gap-1.5 text-yellow-300 bg-[#2b2004] border-2 border-yellow-400 px-2.5 py-1 text-[10px] sm:text-[11px] font-black tracking-wider shadow-[3px_3px_0px_#140f01]"
                >
                  <Trophy className="w-3.5 h-3.5 text-yellow-400" />
                  <span>{String(score).padStart(5, "0")}</span>
                </div>
              </div>

              <button
                onClick={onClose}
                style={PIXEL_BTN}
                aria-label="Close Arena"
                className="p-1.5 bg-rose-500 border-2 border-rose-200 text-white hover:bg-rose-400 active:translate-y-[2px] active:shadow-none shadow-[3px_3px_0px_#4c0519] transition-all cursor-pointer"
              >
                <X className="w-4 h-4 stroke-[3]" />
              </button>
            </div>

            {/* Viewport with CRT Scanline Overlay */}
            <div ref={containerRef} className="relative flex-1 w-full h-full overflow-hidden bg-[#05030a]">
              {loading ? (
                <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 text-cyan-300 tracking-widest bg-[#05030a]">
                  <div
                    style={PIXEL_BTN}
                    className="bg-cyan-400 p-3 text-[#05030a] animate-bounce shadow-[4px_4px_0px_#083344]"
                  >
                    <Zap className="w-6 h-6 stroke-[2.5]" />
                  </div>
                  <span className="font-black text-sm animate-pulse drop-shadow-[2px_2px_0px_#083344]">
                    INSERT COIN // LOADING...
                  </span>
                </div>
              ) : (
                <canvas
                  ref={canvasRef}
                  style={{ imageRendering: "pixelated" }}
                  className="block w-full h-full cursor-crosshair"
                />
              )}

              {/* Subtle Retro CRT Scanlines */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 z-10 opacity-20"
                style={{
                  background:
                    "repeating-linear-gradient(0deg, transparent, transparent 2px, #000 2px, #000 4px)",
                }}
              />

              {/* Pixel-Cut Target Node Card */}
              {activeNode && (
                <motion.div
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  style={PIXEL_BOX_LG}
                  className="absolute bottom-4 left-4 right-4 sm:right-auto sm:w-[400px] bg-[#120b24]/95 border-4 border-cyan-400 p-4 sm:p-5 text-white z-20 shadow-[6px_6px_0px_#000000]"
                >
                  {/* Header Strip */}
                  <div className="flex items-center justify-between mb-2 border-b-2 border-cyan-500/40 pb-1.5">
                    <span className="text-[10px] text-yellow-300 font-black tracking-widest flex items-center gap-1.5">
                      <span className="inline-block w-2 h-2 bg-yellow-300 animate-ping" />
                      TARGET_LOCKED
                    </span>
                    <span className="text-[10px] text-cyan-300 font-bold">[E] OPEN</span>
                  </div>

                  <h3 className="text-lg sm:text-xl font-black text-cyan-300 uppercase tracking-wide mb-2 drop-shadow-[2px_2px_0px_#083344]">
                    {activeNode.title}
                  </h3>

                  <p className="text-xs text-zinc-200 leading-relaxed mb-3 line-clamp-3">
                    {activeNode.desc ||
                      "High-priority orbital system node mapped to target architecture database."}
                  </p>

                  {activeNode.tags.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 mb-4 pt-2 border-t-2 border-dashed border-cyan-800">
                      {activeNode.tags.map((tag) => (
                        <span
                          key={tag}
                          style={PIXEL_BTN}
                          className="text-[9px] font-black text-cyan-200 bg-[#082230] border border-cyan-400 px-2 py-0.5 tracking-wider uppercase"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                  )}

                  <a
                    href={`/projects/${activeNode.slug}`}
                    target="_blank"
                    rel="noreferrer"
                    style={PIXEL_BTN}
                    className="flex items-center justify-center gap-2 py-2.5 bg-cyan-400 border-2 border-cyan-100 text-[#05030a] font-black hover:bg-yellow-300 hover:border-white active:translate-y-[2px] active:shadow-none transition-all text-xs tracking-widest shadow-[4px_4px_0px_#083344]"
                  >
                    INSPECT PLANET <ExternalLink className="w-3.5 h-3.5 stroke-[2.5]" />
                  </a>
                </motion.div>
              )}
            </div>

            {/* Retro Pixel Mobile D-Pad & Fire Button */}
            <div className="lg:hidden p-3 bg-[#110b22] border-t-4 border-cyan-400 flex justify-between items-center z-10 shrink-0">
              <div className="grid grid-cols-3 gap-1.5">
                <div />
                <button
                  style={PIXEL_BTN}
                  onPointerDown={() => physicsRef.current.setTouchDirection(0, -1)}
                  onPointerUp={() => physicsRef.current.setTouchDirection(0, 0)}
                  onPointerCancel={() => physicsRef.current.setTouchDirection(0, 0)}
                  className="w-11 h-11 bg-cyan-950 border-2 border-cyan-400 flex items-center justify-center text-cyan-300 active:bg-cyan-400 active:text-[#05030a] active:translate-y-[2px] shadow-[3px_3px_0px_#000]"
                >
                  <ArrowUp className="w-5 h-5 stroke-[3]" />
                </button>
                <div />
                <button
                  style={PIXEL_BTN}
                  onPointerDown={() => physicsRef.current.setTouchDirection(-1, 0)}
                  onPointerUp={() => physicsRef.current.setTouchDirection(0, 0)}
                  onPointerCancel={() => physicsRef.current.setTouchDirection(0, 0)}
                  className="w-11 h-11 bg-cyan-950 border-2 border-cyan-400 flex items-center justify-center text-cyan-300 active:bg-cyan-400 active:text-[#05030a] active:translate-y-[2px] shadow-[3px_3px_0px_#000]"
                >
                  <ArrowLeft className="w-5 h-5 stroke-[3]" />
                </button>
                <button
                  style={PIXEL_BTN}
                  onPointerDown={() => physicsRef.current.setTouchDirection(0, 1)}
                  onPointerUp={() => physicsRef.current.setTouchDirection(0, 0)}
                  onPointerCancel={() => physicsRef.current.setTouchDirection(0, 0)}
                  className="w-11 h-11 bg-cyan-950 border-2 border-cyan-400 flex items-center justify-center text-cyan-300 active:bg-cyan-400 active:text-[#05030a] active:translate-y-[2px] shadow-[3px_3px_0px_#000]"
                >
                  <ArrowDown className="w-5 h-5 stroke-[3]" />
                </button>
                <button
                  style={PIXEL_BTN}
                  onPointerDown={() => physicsRef.current.setTouchDirection(1, 0)}
                  onPointerUp={() => physicsRef.current.setTouchDirection(0, 0)}
                  onPointerCancel={() => physicsRef.current.setTouchDirection(0, 0)}
                  className="w-11 h-11 bg-cyan-950 border-2 border-cyan-400 flex items-center justify-center text-cyan-300 active:bg-cyan-400 active:text-[#05030a] active:translate-y-[2px] shadow-[3px_3px_0px_#000]"
                >
                  <ArrowRight className="w-5 h-5 stroke-[3]" />
                </button>
              </div>

              <button
                style={PIXEL_BTN}
                onClick={() => fireLaser()}
                className="px-6 h-12 bg-rose-500 border-2 border-rose-200 flex items-center justify-center text-white font-black tracking-widest active:bg-rose-400 active:translate-y-[2px] active:shadow-none shadow-[4px_4px_0px_#4c0519] transition-all"
              >
                <Crosshair className="w-5 h-5 mr-1.5 stroke-[2.5]" /> FIRE
              </button>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
