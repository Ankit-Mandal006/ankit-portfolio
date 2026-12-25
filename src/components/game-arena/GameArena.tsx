"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Pause, Play, RotateCcw, Volume2, VolumeX, Eye, Trophy, Zap, X } from "lucide-react";

import "./space-arena.css";

import { chiptuneAudio } from "@/lib/game-arena/audio";
import {
  createPlanetNodes,
  createWorld,
  getHudSnapshot,
  resetWorldForPlay,
  stepWorld,
} from "@/lib/game-arena/physics";
import {
  mapServerProjectsToPlanets,
  type ServerProject,
} from "@/lib/game-arena/projectMapper";
import { PixelGameRenderer } from "@/lib/game-arena/renderer";
import {
  DEFAULT_PROJECTS,
  type HudSnapshot,
  type InputState,
  type Project,
  type WorldState,
} from "@/lib/game-arena/types";
import { MobileControls } from "./MobileControls";
import {
  PixelBoltIcon,
  PixelPlanetIcon,
  PixelShieldPip,
  PixelTitleEmblem,
} from "./PixelIcons";
import { PlanetDossierModal } from "./PlanetDossierModal";

const BEST_SCORE_KEY = "space_arena_best_score_v1";

function loadBestScore(): number {
  if (typeof window === "undefined") return 0;
  try {
    const raw = localStorage.getItem(BEST_SCORE_KEY);
    return raw ? Math.max(0, parseInt(raw, 10) || 0) : 0;
  } catch {
    return 0;
  }
}

function saveBestScore(score: number) {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(BEST_SCORE_KEY, String(Math.round(score)));
  } catch {
    // Ignore storage errors in restricted iframes
  }
}

export interface GameArenaProps {
  isOpen?: boolean;
  onClose?: () => void;
  /** Optional server-loaded portfolio games passed from a Next.js Server Component */
  initialProjects?: ServerProject[];
}

interface DossierSnapshot {
  id: string;
  project: Project;
  biome: HudSnapshot["activeNode"] extends infer T
    ? T extends { biome: infer B }
      ? B
      : never
    : never;
  planetSeed: number;
  color: string;
  scanned: boolean;
  hasNextUnscanned: boolean;
}

export default function GameArena({
  isOpen = true,
  onClose,
  initialProjects,
}: GameArenaProps) {
  const initialMapped = (() => {
    if (initialProjects && initialProjects.length > 0) {
      const mapped = mapServerProjectsToPlanets(initialProjects);
      if (mapped.length > 0) return { projects: mapped, isLive: true };
    }
    return { projects: DEFAULT_PROJECTS, isLive: false };
  })();

  const projectsRef = useRef<Project[]>(initialMapped.projects);
  const isLiveProjectsRef = useRef<boolean>(initialMapped.isLive);

  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const rendererRef = useRef<PixelGameRenderer | null>(null);
  const worldRef = useRef<WorldState>(
    createWorld(initialMapped.projects, loadBestScore())
  );
  const keysRef = useRef<Set<string>>(new Set());
  const pointerDownRef = useRef(false);
  const pointerCssRef = useRef<{ x: number; y: number } | null>(null);
  const touchStickRef = useRef({ x: 0, y: 0 });
  const touchFireRef = useRef(false);
  const dashQueueRef = useRef(false);
  const lastHudEmitRef = useRef(0);
  const dossierOpenRef = useRef(false);
  const bestScoreSavedRef = useRef(0);
  const prevHudSigRef = useRef<string>("");

  const [hud, setHud] = useState<HudSnapshot>(() => ({
    phase: "title",
    outcome: null,
    score: 0,
    bestScore: loadBestScore(),
    hp: 6,
    maxHp: 6,
    combo: 1,
    comboRatio: 0,
    wave: 1,
    scannedCount: 0,
    totalPlanets: initialMapped.projects.length,
    dashReadyRatio: 1,
    rapidTimer: 0,
    spreadTimer: 0,
    activeNode: null,
    asteroidsDestroyed: 0,
    enemiesDefeated: 0,
    elapsedTime: 0,
  }));
  const [muted, setMuted] = useState(false);
  const [dossier, setDossier] = useState<DossierSnapshot | null>(null);
  const [bestScore, setBestScore] = useState(() => loadBestScore());
  const [fetchedLive, setFetchedLive] = useState(false);

  const isLiveProjects = initialMapped.isLive || fetchedLive;
  const planetCount = hud.totalPlanets;

  const syncBodyState = useCallback((phase: WorldState["phase"]) => {
    if (typeof document !== "undefined") {
      document.body.dataset.state = phase;
    }
  }, []);

  const emitHud = useCallback((force = false) => {
    const now = performance.now();
    if (!force && now - lastHudEmitRef.current < 90) return;
    lastHudEmitRef.current = now;
    const snap = getHudSnapshot(worldRef.current);
    const sig = `${snap.phase}|${snap.outcome}|${snap.score}|${snap.hp}|${snap.combo}|${Math.round(snap.comboRatio * 20)}|${snap.wave}|${snap.scannedCount}|${snap.totalPlanets}|${Math.round(snap.dashReadyRatio * 20)}|${snap.rapidTimer.toFixed(1)}|${snap.spreadTimer.toFixed(1)}|${snap.activeNode?.id ?? ""}|${snap.activeNode ? Math.round(snap.activeNode.scanProgress * 40) : 0}`;
    if (!force && sig === prevHudSigRef.current) return;
    prevHudSigRef.current = sig;
    setHud(snap);
    if (snap.bestScore > bestScoreSavedRef.current) {
      bestScoreSavedRef.current = snap.bestScore;
      setBestScore(snap.bestScore);
      saveBestScore(snap.bestScore);
    }
  }, []);

  // Keep synced if initialProjects prop changes
  useEffect(() => {
    if (!initialProjects || initialProjects.length === 0) return;
    const mapped = mapServerProjectsToPlanets(initialProjects);
    if (mapped.length === 0) return;
    projectsRef.current = mapped;
    isLiveProjectsRef.current = true;
    if (worldRef.current.phase === "title") {
      worldRef.current.nodes = createPlanetNodes(mapped);
      emitHud(true);
    }
  }, [emitHud, initialProjects]);

  // If no server projects were passed via props, read them from /api/projects
  useEffect(() => {
    if (!isOpen || isLiveProjectsRef.current) return;

    let cancelled = false;
    const loadServerGames = async () => {
      try {
        const res = await fetch("/api/projects", { cache: "no-store" });
        if (!res.ok) return;
        const data: ServerProject[] = await res.json();
        if (cancelled || !Array.isArray(data) || data.length === 0) return;

        const mapped = mapServerProjectsToPlanets(data);
        if (mapped.length === 0) return;

        projectsRef.current = mapped;
        isLiveProjectsRef.current = true;
        setFetchedLive(true);

        const w = worldRef.current;
        if (w.phase === "title") {
          w.nodes = createPlanetNodes(mapped);
          emitHud(true);
        } else if (w.phase === "playing" && w.nodes.every((n) => !n.scanned)) {
          // Seamless swap if player clicked PLAY before fetch finished & hasn't scanned yet
          w.nodes = createPlanetNodes(mapped);
          w.activeNodeId = null;
          emitHud(true);
        }
      } catch {
        // Keep built-in showcase planets gracefully if API is unreachable
      }
    };

    loadServerGames();
    return () => {
      cancelled = true;
    };
  }, [emitHud, isOpen]);

  const startGame = useCallback(() => {
    chiptuneAudio.unlock();
    if (document.activeElement instanceof HTMLElement) {
      document.activeElement.blur();
    }
    keysRef.current.clear();
    pointerDownRef.current = false;
    touchFireRef.current = false;
    touchStickRef.current = { x: 0, y: 0 };
    dashQueueRef.current = false;
    setDossier(null);
    dossierOpenRef.current = false;

    resetWorldForPlay(worldRef.current, projectsRef.current);
    syncBodyState("playing");
    emitHud(true);
    canvasRef.current?.focus();
  }, [emitHud, syncBodyState]);

  const togglePause = useCallback(() => {
    const w = worldRef.current;
    if (w.phase === "playing") {
      w.phase = "paused";
      keysRef.current.clear();
      pointerDownRef.current = false;
      touchFireRef.current = false;
      syncBodyState("paused");
      emitHud(true);
    } else if (w.phase === "paused") {
      w.phase = "playing";
      if (document.activeElement instanceof HTMLElement) {
        document.activeElement.blur();
      }
      syncBodyState("playing");
      emitHud(true);
      canvasRef.current?.focus();
    }
  }, [emitHud, syncBodyState]);

  const returnToTitle = useCallback(() => {
    const best = Math.max(worldRef.current.bestScore, worldRef.current.score);
    worldRef.current = createWorld(projectsRef.current, best);
    setDossier(null);
    dossierOpenRef.current = false;
    syncBodyState("title");
    emitHud(true);
  }, [emitHud, syncBodyState]);

  const toggleMute = useCallback(() => {
    setMuted((prev) => {
      const next = !prev;
      chiptuneAudio.muted = next;
      return next;
    });
  }, []);

  const openDossier = useCallback(
    (nodeId?: string) => {
      const w = worldRef.current;
      const targetId = nodeId ?? w.activeNodeId;
      if (!targetId) return;
      const node = w.nodes.find((n) => n.id === targetId);
      if (!node) return;
      if (w.phase === "playing") {
        w.phase = "paused";
        syncBodyState("paused");
      }
      keysRef.current.clear();
      pointerDownRef.current = false;
      touchFireRef.current = false;
      setDossier({
        id: node.id,
        project: node.raw,
        biome: node.biome,
        planetSeed: node.planetSeed,
        color: node.color,
        scanned: node.scanned,
        hasNextUnscanned: w.nodes.some((n) => !n.scanned && n.id !== node.id),
      });
      dossierOpenRef.current = true;
      emitHud(true);
    },
    [emitHud, syncBodyState]
  );

  const closeDossier = useCallback(() => {
    setDossier(null);
    dossierOpenRef.current = false;
    if (worldRef.current.phase === "paused") {
      worldRef.current.phase = "playing";
      syncBodyState("playing");
      emitHud(true);
      canvasRef.current?.focus();
    }
  }, [emitHud, syncBodyState]);

  const warpToNextPlanet = useCallback(() => {
    const w = worldRef.current;
    const currentId = dossier?.id ?? null;
    const nextNode =
      w.nodes.find((n) => !n.scanned && n.id !== currentId) ||
      w.nodes.find((n) => n.id !== currentId);
    if (!nextNode) {
      closeDossier();
      return;
    }
    w.player.x = nextNode.x + nextNode.orbitRadius + 10;
    w.player.y = nextNode.y;
    w.player.vx = 0;
    w.player.vy = 0;
    w.player.angle = Math.PI;
    w.player.invulnTimer = 1.5;
    w.camera.x = nextNode.x;
    w.camera.y = nextNode.y;
    w.activeNodeId = nextNode.id;
    closeDossier();
  }, [closeDossier, dossier?.id]);

  // Mount simulation loop once so React HUD updates never tear down the canvas
  useEffect(() => {
    if (!isOpen) return;

    bestScoreSavedRef.current = worldRef.current.bestScore;

    const params = new URLSearchParams(window.location.search);
    if (params.get("autostart") === "1") {
      resetWorldForPlay(worldRef.current, projectsRef.current);
      syncBodyState("playing");
      emitHud(true);
    } else {
      syncBodyState("title");
    }

    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;

    const renderer = new PixelGameRenderer(canvas);
    rendererRef.current = renderer;

    const handleResize = () => {
      const rect = container.getBoundingClientRect();
      renderer.resize(rect.width, rect.height);
    };

    handleResize();
    const observer = new ResizeObserver(handleResize);
    observer.observe(container);

    const onKeyDown = (e: KeyboardEvent) => {
      const code = e.code;
      const key = e.key.toLowerCase();

      if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "Space"].includes(code)) {
        e.preventDefault();
      }

      if (dossierOpenRef.current) return;

      const w = worldRef.current;
      if (w.phase === "title" && (code === "Enter" || code === "Space")) {
        startGame();
        return;
      }

      if (key === "m") {
        toggleMute();
        return;
      }

      if (key === "p" || code === "Escape") {
        if (w.phase === "playing" || w.phase === "paused") {
          togglePause();
        } else if (code === "Escape" && onClose) {
          onClose();
        }
        return;
      }

      if (key === "r" && (w.phase === "playing" || w.phase === "paused" || w.phase === "gameover")) {
        startGame();
        return;
      }

      if (key === "e" && w.phase === "playing" && w.activeNodeId) {
        openDossier(w.activeNodeId);
        return;
      }

      if (code === "ShiftLeft" || code === "ShiftRight" || key === "k") {
        dashQueueRef.current = true;
      }

      keysRef.current.add(code);
    };

    const onKeyUp = (e: KeyboardEvent) => {
      keysRef.current.delete(e.code);
    };

    const clearInputs = () => {
      keysRef.current.clear();
      pointerDownRef.current = false;
      touchFireRef.current = false;
    };

    const onVisibilityChange = () => {
      if (document.hidden) clearInputs();
    };

    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("keyup", onKeyUp);
    window.addEventListener("blur", clearInputs);
    document.addEventListener("visibilitychange", onVisibilityChange);

    let lastTime = performance.now();
    let frameId = 0;

    const loop = (now: number) => {
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;

      const w = worldRef.current;
      const keys = keysRef.current;

      let moveX = 0;
      let moveY = 0;
      if (keys.has("KeyA") || keys.has("ArrowLeft")) moveX -= 1;
      if (keys.has("KeyD") || keys.has("ArrowRight")) moveX += 1;
      if (keys.has("KeyW") || keys.has("ArrowUp")) moveY -= 1;
      if (keys.has("KeyS") || keys.has("ArrowDown")) moveY += 1;

      let aimWorldX: number | null = null;
      let aimWorldY: number | null = null;
      if (pointerDownRef.current && pointerCssRef.current) {
        const rect = canvas.getBoundingClientRect();
        const worldPt = renderer.screenToWorld(
          pointerCssRef.current.x,
          pointerCssRef.current.y,
          rect.width,
          rect.height,
          w
        );
        aimWorldX = worldPt.x;
        aimWorldY = worldPt.y;
      }

      const input: InputState = {
        moveX,
        moveY,
        touchX: touchStickRef.current.x,
        touchY: touchStickRef.current.y,
        fireHeld:
          keys.has("Space") ||
          keys.has("KeyJ") ||
          pointerDownRef.current ||
          touchFireRef.current,
        dashJustPressed: dashQueueRef.current,
        aimWorldX,
        aimWorldY,
        autoAimEnabled: !pointerDownRef.current,
      };
      dashQueueRef.current = false;

      const prevPhase = w.phase;
      const events = stepWorld(w, input, dt);
      chiptuneAudio.playEvents(events);
      renderer.render(w, dt);

      if (w.phase !== prevPhase) {
        syncBodyState(w.phase);
        emitHud(true);
      } else if (w.phase === "playing") {
        emitHud(false);
      }

      frameId = requestAnimationFrame(loop);
    };

    frameId = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(frameId);
      observer.disconnect();
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("keyup", onKeyUp);
      window.removeEventListener("blur", clearInputs);
      document.removeEventListener("visibilitychange", onVisibilityChange);
      if (typeof document !== "undefined") {
        delete document.body.dataset.state;
      }
    };
  }, [emitHud, isOpen, onClose, openDossier, startGame, syncBodyState, toggleMute, togglePause]);

  if (!isOpen) return null;

  const handleCanvasPointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (worldRef.current.phase !== "playing" || e.pointerType === "touch") return;
    chiptuneAudio.unlock();
    const rect = e.currentTarget.getBoundingClientRect();
    pointerCssRef.current = { x: e.clientX - rect.left, y: e.clientY - rect.top };
    pointerDownRef.current = true;
  };

  const handleCanvasPointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!pointerDownRef.current || e.pointerType === "touch") return;
    const rect = e.currentTarget.getBoundingClientRect();
    pointerCssRef.current = { x: e.clientX - rect.left, y: e.clientY - rect.top };
  };

  const handleCanvasPointerUp = () => {
    pointerDownRef.current = false;
  };

  return (
    <div
      ref={containerRef}
      className="space-arena-scope fixed inset-0 z-50 w-full h-[100dvh] overflow-hidden bg-[#0d0a1a] select-none touch-none"
      data-testid="game-arena-root"
    >
      {/* Isolated Full-Bleed Pixel Canvas */}
      <canvas
        ref={canvasRef}
        tabIndex={0}
        data-testid="game-canvas"
        onPointerDown={handleCanvasPointerDown}
        onPointerMove={handleCanvasPointerMove}
        onPointerUp={handleCanvasPointerUp}
        onPointerLeave={handleCanvasPointerUp}
        onPointerCancel={handleCanvasPointerUp}
        className="pixelated block w-full h-full cursor-crosshair focus:outline-none"
      />

      {/* Crisp subtle CRT scanlines (pointer pass-through) */}
      <div
        aria-hidden="true"
        className="crt-scanlines pointer-events-none fixed inset-0 z-10 opacity-45"
      />

      {/* TITLE SCREEN OVERLAY (Live World Parallax Showcase behind!) */}
      {hud.phase === "title" && (
        <div className="fixed inset-0 z-20 flex flex-col items-center justify-between px-4 py-8 sm:py-12 pointer-events-none">
          {onClose && (
            <button
              type="button"
              onClick={onClose}
              aria-label="Exit Space Arena"
              className="pointer-events-auto pixel-btn fixed top-3 right-3 sm:top-4 sm:right-4 p-2 bg-[#d93654] border-2 border-[#fff8e7] text-[#fff8e7] cursor-pointer"
            >
              <X className="w-4 h-4 stroke-[3]" />
            </button>
          )}

          <div className="flex flex-col items-center gap-3 mt-4 sm:mt-8">
            <div className="animate-pixel-bob">
              <PixelTitleEmblem />
            </div>
            <p className="text-xs sm:text-sm text-[#e8e3f5] tracking-widest pixel-text-shadow text-center">
              Explore · Blast · Survive
            </p>
            {isLiveProjects && (
              <div className="inline-flex items-center gap-2 px-3 py-1 bg-[#161028]/85 border-2 border-[#5ce6a0] text-[10px] sm:text-xs text-[#5ce6a0] tracking-wider pixel-text-shadow">
                <PixelPlanetIcon color="#5ce6a0" />
                <span>{planetCount} Game Worlds Online</span>
              </div>
            )}
          </div>

          <div className="pointer-events-auto flex flex-col items-center gap-4 mb-2">
            <button
              type="button"
              data-start="true"
              onClick={startGame}
              className="pixel-btn px-10 py-4 bg-[#ffd166] border-4 border-[#fff8e7] text-[#070411] text-base sm:text-lg font-bold tracking-widest cursor-pointer"
              style={{ fontFamily: "var(--font-pixel-display)" }}
            >
              PLAY
            </button>

            <div className="flex items-center gap-4 text-xs text-[#b4b2cc] pixel-text-shadow">
              {bestScore > 0 && (
                <span className="inline-flex items-center gap-1.5 text-[#ffd166] tabular-nums">
                  <Trophy className="w-3.5 h-3.5" /> Best {String(bestScore).padStart(5, "0")}
                </span>
              )}
              <button
                type="button"
                onClick={toggleMute}
                aria-label={muted ? "Unmute sound" : "Mute sound"}
                className="sa-plain-btn inline-flex items-center gap-1.5 text-[#e8e3f5] hover:text-[#ffd166] cursor-pointer px-2 py-1"
              >
                {muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
                <span>{muted ? "Sound Off" : "Sound On"}</span>
              </button>
            </div>
          </div>

          <div className="text-[10px] sm:text-xs text-[#b4b2cc] tracking-wide pixel-text-shadow text-center">
            <span className="hidden sm:inline">
              WASD / Arrows Move · Space / Click Fire · Shift Dash · E Scan · P Pause
            </span>
            <span className="sm:hidden">Drag Joystick · Hold Fire · Tap Dash</span>
          </div>
        </div>
      )}

      {/* ACTIVE PLAYING HUD */}
      {(hud.phase === "playing" || hud.phase === "paused") && (
        <div className="pointer-events-none fixed inset-0 z-20 flex flex-col justify-between p-2.5 sm:p-4 pt-[max(0.625rem,env(safe-area-inset-top))]">
          {/* Top Perimeter Row */}
          <div className="flex items-start justify-between gap-2">
            {/* Top-Left: Vitality Shields + Score + Combo */}
            <div className="flex flex-col gap-1.5">
              <div className="flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-3">
                <div
                  className="flex items-center gap-0.5 sm:gap-1"
                  aria-label={`Shields ${hud.hp} of ${hud.maxHp}`}
                >
                  {Array.from({ length: hud.maxHp }).map((_, i) => (
                    <PixelShieldPip key={i} filled={i < hud.hp} />
                  ))}
                </div>
                <div className="flex items-baseline gap-1.5">
                  <span
                    className="text-sm sm:text-xl font-bold text-[#ffd166] pixel-text-shadow tabular-nums leading-none"
                    data-testid="hud-score"
                  >
                    {String(hud.score).padStart(5, "0")}
                  </span>
                </div>
              </div>

              {hud.combo > 1 && (
                <div className="flex items-center gap-2">
                  <span className="text-[10px] sm:text-xs font-bold text-[#4deeea] pixel-text-shadow tabular-nums">
                    x{hud.combo}
                  </span>
                  <div className="w-20 sm:w-28 h-2 bg-[#070411] border border-[#4deeea]">
                    <div
                      className="h-full bg-[#ffd166]"
                      style={{ width: `${Math.round(hud.comboRatio * 100)}%` }}
                    />
                  </div>
                </div>
              )}

              {(hud.spreadTimer > 0 || hud.rapidTimer > 0) && (
                <div className="flex items-center gap-2 text-[10px] font-bold pixel-text-shadow">
                  {hud.spreadTimer > 0 && (
                    <span className="text-[#4deeea] tabular-nums">
                      SPREAD {hud.spreadTimer.toFixed(1)}s
                    </span>
                  )}
                  {hud.rapidTimer > 0 && (
                    <span className="text-[#ffd166] tabular-nums">
                      RAPID {hud.rapidTimer.toFixed(1)}s
                    </span>
                  )}
                </div>
              )}
            </div>

            {/* Top-Right: Planets Progress + Wave + Utility Icon Buttons */}
            <div className="flex flex-wrap items-center justify-end gap-1.5 sm:gap-3">
              <div className="flex items-center gap-2.5 text-[10px] sm:text-xs font-bold pixel-text-shadow tabular-nums">
                <span
                  className="inline-flex items-center gap-1 text-[#5ce6a0]"
                  data-testid="hud-planets"
                >
                  <PixelPlanetIcon color="#5ce6a0" />
                  {hud.scannedCount}/{hud.totalPlanets}
                </span>
                <span className="hidden sm:inline text-[#e8e3f5]">W{hud.wave}</span>
                <span className="hidden lg:inline-flex items-center gap-1 text-[#b4b2cc]">
                  <PixelBoltIcon className="w-3.5 h-3.5" />
                  <span className="w-10 h-2 bg-[#070411] border border-[#6f698a] inline-block">
                    <span
                      className="block h-full bg-[#5ce6a0]"
                      style={{ width: `${Math.round(hud.dashReadyRatio * 100)}%` }}
                    />
                  </span>
                </span>
              </div>

              <div className="pointer-events-auto flex items-center gap-1.5">
                <button
                  type="button"
                  tabIndex={-1}
                  onClick={(e) => {
                    e.currentTarget.blur();
                    toggleMute();
                  }}
                  aria-label={muted ? "Unmute sound" : "Mute sound"}
                  className="pixel-btn p-1.5 sm:p-2 bg-[#1e1535] border-2 border-[#b4b2cc] text-[#fff8e7] cursor-pointer"
                >
                  {muted ? (
                    <VolumeX className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                  ) : (
                    <Volume2 className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                  )}
                </button>
                <button
                  type="button"
                  tabIndex={-1}
                  onClick={(e) => {
                    e.currentTarget.blur();
                    togglePause();
                  }}
                  aria-label={hud.phase === "paused" ? "Resume game" : "Pause game"}
                  className="pixel-btn p-1.5 sm:p-2 bg-[#1e1535] border-2 border-[#4deeea] text-[#4deeea] cursor-pointer"
                >
                  {hud.phase === "paused" ? (
                    <Play className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                  ) : (
                    <Pause className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                  )}
                </button>
                <button
                  type="button"
                  tabIndex={-1}
                  onClick={(e) => {
                    e.currentTarget.blur();
                    startGame();
                  }}
                  aria-label="Restart game"
                  className="pixel-btn p-1.5 sm:p-2 bg-[#1e1535] border-2 border-[#ffd166] text-[#ffd166] cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                </button>
                {onClose && (
                  <button
                    type="button"
                    tabIndex={-1}
                    onClick={(e) => {
                      e.currentTarget.blur();
                      onClose();
                    }}
                    aria-label="Exit Space Arena"
                    className="pixel-btn p-1.5 sm:p-2 bg-[#d93654] border-2 border-[#fff8e7] text-[#fff8e7] cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5 sm:w-4 sm:h-4 stroke-[3]" />
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Mobile compact planet scan indicator */}
          {hud.activeNode && hud.phase === "playing" && !dossier && (
            <div className="lg:hidden pointer-events-auto self-start mt-2 mb-auto pixel-panel animate-pixel-pop w-[200px] px-2.5 py-2">
              <div className="flex items-center justify-between gap-2 text-[9px] font-bold">
                <span className="truncate" style={{ color: hud.activeNode.color }}>
                  {hud.activeNode.title}
                </span>
                <span className="text-[#ffd166] tabular-nums shrink-0">
                  {hud.activeNode.scanned
                    ? "OK"
                    : `${Math.round(hud.activeNode.scanProgress * 100)}%`}
                </span>
              </div>
              <div className="mt-1 h-1.5 w-full bg-[#070411] border border-[#383052]">
                <div
                  className="h-full transition-[width] duration-75"
                  style={{
                    width: `${Math.round(hud.activeNode.scanProgress * 100)}%`,
                    backgroundColor: hud.activeNode.scanned ? "#5ce6a0" : "#ffd166",
                  }}
                />
              </div>
            </div>
          )}

          {/* Desktop Contextual Planet Lock Banner (bottom-left) */}
          {hud.activeNode && hud.phase === "playing" && !dossier && (
            <div className="hidden lg:block pointer-events-auto self-start mb-1 pixel-panel animate-pixel-pop w-[320px] p-3">
              <div className="flex items-center justify-between gap-2 mb-1">
                <span className="text-[10px] font-bold text-[#ffd166] truncate">
                  {hud.activeNode.scanned ? "Planet Scanned" : "Scanning Planet"}
                </span>
                <span className="text-[10px] text-[#b4b2cc] tabular-nums shrink-0">
                  {Math.round(hud.activeNode.scanProgress * 100)}%
                </span>
              </div>

              <div className="h-2 w-full bg-[#070411] border border-[#383052] mb-2">
                <div
                  className="h-full transition-[width] duration-75"
                  style={{
                    width: `${Math.round(hud.activeNode.scanProgress * 100)}%`,
                    backgroundColor: hud.activeNode.scanned ? "#5ce6a0" : "#ffd166",
                  }}
                />
              </div>

              <div className="flex items-center justify-between gap-2">
                <div className="min-w-0">
                  <h3
                    className="text-sm font-bold truncate pixel-text-shadow"
                    style={{ color: hud.activeNode.color }}
                  >
                    {hud.activeNode.title}
                  </h3>
                  <p className="text-[10px] text-[#b4b2cc] truncate">
                    {hud.activeNode.category}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => openDossier(hud.activeNode?.id)}
                  className="pixel-btn inline-flex items-center gap-1.5 px-2.5 py-1.5 bg-[#4deeea] border-2 border-[#fff8e7] text-[#070411] text-[10px] font-bold shrink-0 cursor-pointer whitespace-nowrap"
                >
                  <Eye className="w-3 h-3 stroke-[2.5]" />
                  <span>Inspect</span>
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Mobile Touch Controls */}
      {hud.phase === "playing" && !dossier && (
        <MobileControls
          onJoystickChange={(x, y) => {
            touchStickRef.current.x = x;
            touchStickRef.current.y = y;
          }}
          onFireChange={(held) => {
            chiptuneAudio.unlock();
            touchFireRef.current = held;
          }}
          onDashPress={() => {
            chiptuneAudio.unlock();
            dashQueueRef.current = true;
          }}
          dashReadyRatio={hud.dashReadyRatio}
          canInspect={Boolean(hud.activeNode)}
          onInspect={() => openDossier(hud.activeNode?.id)}
        />
      )}

      {/* PAUSE MODAL */}
      {hud.phase === "paused" && !dossier && (
        <div
          className="fixed inset-0 z-40 flex items-center justify-center p-4 bg-[#070411]/72"
          role="dialog"
          aria-modal="true"
          aria-label="Game paused"
        >
          <div className="pixel-panel animate-pixel-pop w-full max-w-xs p-6 text-center">
            <h2 className="sa-display-heading font-bold text-[#ffd166] pixel-text-shadow mb-5">
              PAUSED
            </h2>
            <div className="flex flex-col gap-3">
              <button
                type="button"
                onClick={togglePause}
                className="pixel-btn w-full py-3 bg-[#5ce6a0] border-2 border-[#fff8e7] text-[#070411] text-xs font-bold cursor-pointer"
              >
                Resume
              </button>
              <button
                type="button"
                onClick={startGame}
                className="pixel-btn w-full py-3 bg-[#4deeea] border-2 border-[#fff8e7] text-[#070411] text-xs font-bold cursor-pointer"
              >
                Restart
              </button>
              <button
                type="button"
                onClick={returnToTitle}
                className="pixel-btn w-full py-3 bg-[#383052] border-2 border-[#b4b2cc] text-[#fff8e7] text-xs font-bold cursor-pointer"
              >
                Title Screen
              </button>
            </div>
          </div>
        </div>
      )}

      {/* VICTORY / GAME OVER MODAL */}
      {hud.phase === "gameover" && (
        <div
          className="fixed inset-0 z-40 flex items-center justify-center p-4 bg-[#070411]/78"
          role="dialog"
          aria-modal="true"
          aria-label={hud.outcome === "victory" ? "Sector Clear" : "Game Over"}
        >
          <div
            className={`${
              hud.outcome === "victory" ? "pixel-panel-gold" : "pixel-panel"
            } animate-pixel-pop w-full max-w-sm p-6 text-center`}
          >
            <div className="flex justify-center mb-3">
              {hud.outcome === "victory" ? (
                <Trophy className="w-10 h-10 text-[#ffd166]" />
              ) : (
                <Zap className="w-10 h-10 text-[#ff5d73]" />
              )}
            </div>
            <h2
              className={`sa-display-heading font-bold pixel-text-shadow mb-2 ${
                hud.outcome === "victory" ? "text-[#ffd166]" : "text-[#ff5d73]"
              }`}
            >
              {hud.outcome === "victory" ? "SECTOR CLEAR" : "GAME OVER"}
            </h2>
            <p className="text-xs text-[#b4b2cc] mb-5">
              {hud.outcome === "victory"
                ? "All game worlds mapped and scanned."
                : `Reached Wave ${hud.wave} with ${hud.scannedCount}/${hud.totalPlanets} planets scanned.`}
            </p>

            <div className="grid grid-cols-3 gap-2 mb-5 pt-3 pb-3 border-y-2 border-dashed border-[#383052] tabular-nums">
              <div>
                <div className="text-[10px] text-[#b4b2cc]">Score</div>
                <div className="text-sm sm:text-base font-bold text-[#ffd166]">{hud.score}</div>
              </div>
              <div>
                <div className="text-[10px] text-[#b4b2cc]">Best</div>
                <div className="text-sm sm:text-base font-bold text-[#5ce6a0]">{hud.bestScore}</div>
              </div>
              <div>
                <div className="text-[10px] text-[#b4b2cc]">Cleared</div>
                <div className="text-sm sm:text-base font-bold text-[#4deeea]">
                  {hud.asteroidsDestroyed + hud.enemiesDefeated}
                </div>
              </div>
            </div>

            <div className="flex flex-col gap-2.5">
              <button
                type="button"
                data-start="true"
                onClick={startGame}
                className="pixel-btn w-full py-3 bg-[#ffd166] border-2 border-[#fff8e7] text-[#070411] text-xs font-bold cursor-pointer"
              >
                {hud.outcome === "victory" ? "Play Again" : "Try Again"}
              </button>
              <button
                type="button"
                onClick={returnToTitle}
                className="pixel-btn w-full py-2.5 bg-[#383052] border-2 border-[#b4b2cc] text-[#fff8e7] text-xs font-bold cursor-pointer"
              >
                Title Screen
              </button>
            </div>
          </div>
        </div>
      )}

      {/* PLANET DOSSIER MODAL */}
      {dossier && (
        <PlanetDossierModal
          project={dossier.project}
          biome={dossier.biome}
          planetSeed={dossier.planetSeed}
          color={dossier.color}
          scanned={dossier.scanned}
          isLiveProject={isLiveProjects}
          onClose={closeDossier}
          onNextPlanet={warpToNextPlanet}
          hasNextUnscanned={dossier.hasNextUnscanned}
        />
      )}
    </div>
  );
}
