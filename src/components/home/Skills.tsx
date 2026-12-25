import React from "react";
import { Press_Start_2P } from "next/font/google";
import { Wrench, ShieldAlert, Code2, Cpu } from "lucide-react";

const pixelFont = Press_Start_2P({
  subsets: ["latin"],
  weight: "400",
});

const PIXEL_FRAME_STYLE: React.CSSProperties = {
  boxShadow:
    "0 -4px 0 0 #3a3456, 0 4px 0 0 #3a3456, -4px 0 0 0 #3a3456, 4px 0 0 0 #3a3456, 8px 8px 0 0 #090811",
};

// 1-corner stepped pixel cut (bottom-right notch)
const PIXEL_BTN_ONE_CUT: React.CSSProperties = {
  clipPath:
    "polygon(0% 0%, 100% 0%, 100% calc(100% - 10px), calc(100% - 6px) calc(100% - 10px), calc(100% - 6px) calc(100% - 4px), calc(100% - 12px) calc(100% - 4px), calc(100% - 12px) 100%, 0% 100%)",
};

// 2-corner stepped pixel cut (top-left upside notch & bottom-right downside notch)
const PIXEL_BTN_TWO_CUT: React.CSSProperties = {
  clipPath:
    "polygon(12px 0%, 100% 0%, 100% calc(100% - 10px), calc(100% - 6px) calc(100% - 10px), calc(100% - 6px) calc(100% - 4px), calc(100% - 12px) calc(100% - 4px), calc(100% - 12px) 100%, 0% 100%, 0% 10px, 6px 10px, 6px 4px, 12px 4px)",
};

function PixelMeter({
  filled,
  color,
  segments = 5,
}: {
  filled: number;
  color: string;
  segments?: number;
}) {
  return (
    <div className="flex items-center gap-2.5" aria-hidden="true">
      <div className="flex-1 grid grid-cols-5 gap-1">
        {Array.from({ length: segments }).map((_, idx) => {
          const lit = idx < filled;
          return (
            <span
              key={idx}
              className="h-2 border border-[#090811]"
              style={{
                backgroundColor: lit ? color : "#121020",
                boxShadow: lit ? "inset -2px -2px 0 rgba(9,8,17,0.45)" : "none",
              }}
            />
          );
        })}
      </div>
      <span className="text-[9px] font-bold tracking-widest text-[#d8d1e6] tabular-nums">
        {String(filled).padStart(2, "0")}/{String(segments).padStart(2, "0")}
      </span>
    </div>
  );
}

export default function Skills() {
  const statsStrip = [
    { label: "ENGINE_MASTERY", value: "98%", color: "#ffd166" },
    { label: "SYSTEMS_ARCH", value: "94%", color: "#ff7a6b" },
    { label: "COMPILE_DEPTH", value: "88%", color: "#ff9f68" },
    { label: "PIPELINE_SYNC", value: "92%", color: "#f6efe2" },
  ];

  const primarySpecs = [
    { tag: "URP_SHADERS", note: "HLSL & Graph" },
    { tag: "NETCODE", note: "Photon Fusion" },
    { tag: "AI_NAV", note: "NavMesh & FSM" },
    { tag: "MOBILE_QA", note: "ADB Profiling" },
  ];

  const languages = [
    {
      lang: "C#",
      role: "GAME_CORE",
      details: "OOP architecture, state machines, GC hygiene",
      lv: 5,
    },
    {
      lang: "Java",
      role: "SYSTEMS",
      details: "Object architectures, concurrent services",
      lv: 5,
    },
    {
      lang: "C++",
      role: "LOW_LEVEL",
      details: "Memory optimization, deterministic routines",
      lv: 4,
    },
    {
      lang: "C",
      role: "MEMORY",
      details: "Manual allocation & pointer discipline",
      lv: 4,
    },
    {
      lang: "Python",
      role: "SCRIPTING",
      details: "Build scripts & workflow automation",
      lv: 3,
    },
  ];

  const tools = [
    {
      name: "Git",
      tag: "[VCS]",
      details: "Branching trees, rebasing, release tags",
      meta: "LOCKS: ENABLED",
      skill: 5,
      cut: PIXEL_BTN_ONE_CUT,
    },
    {
      name: "GitHub",
      tag: "[REMOTE]",
      details: "PR reviews, CI checks, repo hygiene",
      meta: "ACTIONS: READY",
      skill: 5,
      cut: PIXEL_BTN_TWO_CUT,
    },
    {
      name: "Blender",
      tag: "[3D_PIPE]",
      details: "Low-poly meshes, UVs, baking exports",
      meta: "FORMAT: FBX/GLB",
      skill: 3,
      cut: PIXEL_BTN_TWO_CUT,
    },
    {
      name: "Unity Profiler",
      tag: "[PERF]",
      details: "Frame pacing, draw calls, heap snapshots",
      meta: "TARGET: 60+ FPS",
      skill: 4,
      cut: PIXEL_BTN_ONE_CUT,
    },
  ];

  return (
    <section
      className="relative max-w-screen-2xl mx-auto px-0 md:px-8 xl:px-12 py-10 md:py-20 text-[#f6efe2] font-mono"
      style={{ imageRendering: "pixelated" }}
    >
      {/* Header */}
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4 border-b-4 border-[#3a3456] pb-4">
        <div>
          <p className="text-[11px] uppercase tracking-[0.28em] text-[#ffd166]">
            // WEAPONS_LOADOUT //
          </p>
          <h2
            className={`${pixelFont.className} text-xl sm:text-3xl uppercase tracking-[0.06em] text-[#f6efe2] mt-2`}
          >
            Skills
          </h2>
          <p className="text-xs sm:text-sm text-[#b8b0cc] mt-3 max-w-xl leading-relaxed">
            Equipped engines, core languages, gameplay systems, and profiling utilities.
          </p>
        </div>

        <div className="text-[10px] uppercase tracking-[0.2em] text-[#b8b0cc] border-2 border-[#3a3456] bg-[#151324] px-3 py-1.5 shadow-[4px_4px_0_0_#090811]">
          <span>BAY: 04 SLOTS</span>
          <span className="mx-2 text-[#3a3456]">|</span>
          <span className="text-[#ffd166]">ONLINE</span>
        </div>
      </div>

      {/* Compact Telemetry Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 md:gap-4 mb-7 md:mb-9">
        {statsStrip.map((item, i) => (
          <div
            key={item.label}
            style={i % 2 === 0 ? PIXEL_BTN_ONE_CUT : PIXEL_BTN_TWO_CUT}
            className="bg-[#151324] border-2 border-[#3a3456] px-3 py-2.5 md:px-4 md:py-3 shadow-[4px_4px_0_0_#090811] flex flex-col items-start gap-1 md:flex-row md:items-center md:justify-between"
          >
            <span className="text-[9px] uppercase tracking-[0.14em] md:tracking-[0.2em] text-[#9b92b5] break-words">
              {item.label}
            </span>
            <span
              className={`${pixelFont.className} text-xs shrink-0`}
              style={{ color: item.color }}
            >
              {item.value}
            </span>
          </div>
        ))}
      </div>

      {/* Loadout Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 md:gap-7">
        {/* SLOT 01: Primary Weapons */}
        <article
          style={PIXEL_FRAME_STYLE}
          className="lg:col-span-7 relative bg-[#151324] p-4 md:p-7 transition-transform duration-150 hover:-translate-y-1 flex flex-col justify-between"
        >
          <div>
            <div className="h-2 mb-5 border-b-2 border-[#090811] bg-[#ffd166]" />

            <div className="flex flex-wrap items-center justify-between gap-3 mb-6 pb-3 border-b-2 border-[#2a2640]">
              <h3 className="text-xs font-bold uppercase tracking-widest text-[#ffd166] flex items-center gap-2">
                <Cpu className="w-4 h-4" />
                SLOT_01 // PRIMARY_WEAPONS
              </h3>
              <span className="inline-block filter drop-shadow-[2px_2px_0_#090811]">
                <span
                  style={PIXEL_BTN_ONE_CUT}
                  className="block text-[9px] font-bold uppercase tracking-wider text-[#090811] bg-[#ffd166] px-3 py-1"
                >
                  MAX_TIER
                </span>
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div
                style={PIXEL_BTN_ONE_CUT}
                className="bg-[#0e0c19] border-2 border-[#3a3456] hover:border-[#ffd166] transition-colors p-5 flex flex-col justify-between gap-4"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold uppercase tracking-wider text-[#f6efe2]">
                      Unity Engine
                    </span>
                    <span className="text-[9px] px-1.5 py-0.5 bg-[#151324] border border-[#3a3456] text-[#ffd166]">
                      +35% GFX
                    </span>
                  </div>
                  <p className="text-xs text-[#b8b0cc] mt-2.5 leading-relaxed">
                    Mobile optimization, WebGL builds, asset profiling, and custom URP/shader graphs.
                  </p>
                </div>
                <PixelMeter filled={5} color="#ffd166" />
              </div>

              <div
                style={PIXEL_BTN_TWO_CUT}
                className="bg-[#0e0c19] border-2 border-[#3a3456] hover:border-[#ffd166] transition-colors p-5 flex flex-col justify-between gap-4"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold uppercase tracking-wider text-[#f6efe2]">
                      C# Architecture
                    </span>
                    <span className="text-[9px] px-1.5 py-0.5 bg-[#151324] border border-[#3a3456] text-[#ffd166]">
                      +40% MEM
                    </span>
                  </div>
                  <p className="text-xs text-[#b8b0cc] mt-2.5 leading-relaxed">
                    Modular gameplay systems, clean FSM patterns, and zero-alloc hot-path habits.
                  </p>
                </div>
                <PixelMeter filled={5} color="#ffd166" />
              </div>
            </div>

            {/* Sub-specs row to balance height with SLOT_02 */}
            <div className="mt-5 grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              {primarySpecs.map((spec) => (
                <div
                  key={spec.tag}
                  className="bg-[#0e0c19] border border-[#2a2640] px-3 py-2"
                >
                  <span className="block text-[9px] font-bold text-[#ffd166] tracking-wider">
                    {spec.tag}
                  </span>
                  <span className="block text-[10px] text-[#9b92b5] mt-0.5">
                    {spec.note}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-6 pt-3 border-t-2 border-[#2a2640] flex items-center justify-between text-[9px] uppercase tracking-widest text-[#9b92b5]">
            <span>RUNTIME_STATUS: NOMINAL</span>
            <span className="text-[#ffd166]">CORE_LOCKED</span>
          </div>
        </article>

        {/* SLOT 02: AI & Systems Modules */}
        <article
          style={PIXEL_FRAME_STYLE}
          className="lg:col-span-5 relative bg-[#151324] p-4 md:p-7 transition-transform duration-150 hover:-translate-y-1 flex flex-col justify-between"
        >
          <div>
            <div className="h-2 mb-5 border-b-2 border-[#090811] bg-[#ff7a6b]" />

            <div className="flex items-center justify-between gap-3 mb-6 pb-3 border-b-2 border-[#2a2640]">
              <h3 className="text-xs font-bold uppercase tracking-widest text-[#ff7a6b] flex items-center gap-2">
                <ShieldAlert className="w-4 h-4" />
                SLOT_02 // AI_MODULES
              </h3>
              <span className="text-[9px] text-[#d8d1e6] border border-[#3a3456] bg-[#0e0c19] px-2 py-0.5">
                [ACTIVE]
              </span>
            </div>

            <div className="space-y-3">
              {[
                {
                  code: "MOD_A",
                  name: "AI Architectures",
                  lv: "LVL 4",
                  desc: "NavMesh routing, vision cones, FSM state transitions",
                  cut: PIXEL_BTN_ONE_CUT,
                },
                {
                  code: "MOD_B",
                  name: "Game Design Loops",
                  lv: "LVL 5",
                  desc: "Risk-reward pacing, economy curves, feedback loops",
                  cut: PIXEL_BTN_TWO_CUT,
                },
                {
                  code: "MOD_C",
                  name: "Level Mechanics",
                  lv: "LVL 4",
                  desc: "Spatial affordances, puzzle gating, encounter flow",
                  cut: PIXEL_BTN_ONE_CUT,
                },
              ].map((perk) => (
                <div
                  key={perk.code}
                  style={perk.cut}
                  className="bg-[#0e0c19] border border-[#3a3456] hover:border-[#ff7a6b] transition-colors p-3.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="text-[9px] font-bold px-1.5 py-0.5 bg-[#151324] text-[#ff7a6b] border border-[#3a3456]">
                        {perk.code}
                      </span>
                      <span className="text-xs font-bold text-[#f6efe2]">
                        {perk.name}
                      </span>
                    </div>
                    <span className="text-[9px] font-bold text-[#ffd166]">
                      {perk.lv}
                    </span>
                  </div>
                  <p className="text-[10px] text-[#9b92b5] mt-1.5 leading-relaxed">
                    {perk.desc}
                  </p>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-6 pt-3 border-t-2 border-[#2a2640] flex items-center justify-between text-[9px] uppercase tracking-widest text-[#9b92b5]">
            <span>BEHAVIOR_TREE</span>
            <span className="text-[#ff7a6b]">SYNCED</span>
          </div>
        </article>

        {/* SLOT 03: Languages */}
        <article
          style={PIXEL_FRAME_STYLE}
          className="lg:col-span-5 relative bg-[#151324] p-4 md:p-7 transition-transform duration-150 hover:-translate-y-1 flex flex-col justify-between"
        >
          <div>
            <div className="h-2 mb-5 border-b-2 border-[#090811] bg-[#ff9f68]" />

            <div className="flex items-center justify-between gap-3 mb-6 pb-3 border-b-2 border-[#2a2640]">
              <h3 className="text-xs font-bold uppercase tracking-widest text-[#ff9f68] flex items-center gap-2">
                <Code2 className="w-4 h-4" />
                SLOT_03 // LANGUAGES
              </h3>
              <span className="text-[9px] text-[#d8d1e6] border border-[#3a3456] bg-[#0e0c19] px-2 py-0.5">
                [COMPILE]
              </span>
            </div>

            <div className="divide-y divide-[#2a2640] border border-[#3a3456] bg-[#0e0c19]">
              {languages.map((item) => (
                <div
                  key={item.lang}
                  className="p-3.5 hover:bg-[#18152b] transition-colors"
                >
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <div className="flex flex-wrap items-center gap-2 min-w-0">
                      <span className="text-[#ff9f68] text-xs font-bold">&gt;</span>
                      <span className="text-xs font-bold text-[#f6efe2]">
                        {item.lang}
                      </span>
                      <span className="text-[8px] text-[#9b92b5] uppercase tracking-wider break-words md:truncate">
                        // {item.role}
                      </span>
                    </div>
                  </div>
                  <p className="text-[10px] text-[#9b92b5] mb-2.5 break-words md:truncate">
                    {item.details}
                  </p>
                  <PixelMeter filled={item.lv} color="#ff9f68" />
                </div>
              ))}
            </div>
          </div>

          <div className="mt-6 pt-3 border-t-2 border-[#2a2640] flex items-center justify-between text-[9px] uppercase tracking-widest text-[#9b92b5]">
            <span>TARGET_ISA: MULTI</span>
            <span className="text-[#ff9f68]">05 STACKS</span>
          </div>
        </article>

        {/* SLOT 04: Engineering Utilities */}
        <article
          style={PIXEL_FRAME_STYLE}
          className="lg:col-span-7 relative bg-[#151324] p-4 md:p-7 transition-transform duration-150 hover:-translate-y-1 flex flex-col justify-between"
        >
          <div>
            <div className="h-2 mb-5 border-b-2 border-[#090811] bg-[#f6efe2]" />

            <div className="flex flex-wrap items-center justify-between gap-3 mb-6 pb-3 border-b-2 border-[#2a2640]">
              <h3 className="text-xs font-bold uppercase tracking-widest text-[#f6efe2] flex items-center gap-2">
                <Wrench className="w-4 h-4 text-[#ffd166]" />
                SLOT_04 // ENGINEERING_UTILITIES
              </h3>
              <span className="text-[9px] text-[#d8d1e6] border border-[#3a3456] bg-[#0e0c19] px-2 py-0.5">
                [INTEGRATED]
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {tools.map((tool) => (
                <div
                  key={tool.name}
                  style={tool.cut}
                  className="bg-[#0e0c19] border-2 border-[#3a3456] hover:border-[#ffd166] transition-colors p-4 flex flex-col justify-between gap-3"
                >
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <span className="text-xs font-bold text-[#f6efe2]">
                        {tool.name}
                      </span>
                      <span className="text-[9px] text-[#ffd166] bg-[#151324] px-2 py-0.5 border border-[#3a3456] shrink-0">
                        {tool.tag}
                      </span>
                    </div>
                    <p className="text-[10px] text-[#9b92b5] mt-1.5 leading-relaxed">
                      {tool.details}
                    </p>
                  </div>
                  <div className="pt-2 border-t border-[#2a2640] space-y-2">
                    <div className="flex items-center justify-between text-[8px] tracking-widest text-[#9b92b5]">
                      <span>STATUS</span>
                      <span className="text-[#ffd166]">{tool.meta}</span>
                    </div>
                    <PixelMeter filled={tool.skill} color="#ffd166" />
                  </div>
                </div>
              ))}
            </div>

            {/* Compact workflow strip to balance height with SLOT_03 */}
            <div className="mt-5 bg-[#0e0c19] border border-[#2a2640] px-4 py-3 flex flex-wrap items-center justify-between gap-3 text-[9px] uppercase tracking-widest">
              <span className="text-[#9b92b5]">WORKFLOW_CHAIN</span>
              <div className="flex flex-wrap items-center gap-2 text-[#f6efe2]">
                <span className="text-[#ffd166]">BLENDER</span>
                <span className="text-[#3a3456]">→</span>
                <span className="text-[#ff9f68]">UNITY</span>
                <span className="text-[#3a3456]">→</span>
                <span className="text-[#ff7a6b]">PROFILER</span>
                <span className="text-[#3a3456]">→</span>
                <span>GIT_RELEASE</span>
              </div>
            </div>
          </div>

          <div className="mt-6 pt-3 border-t-2 border-[#2a2640] flex items-center justify-between text-[9px] uppercase tracking-widest text-[#9b92b5]">
            <span>PIPELINE_HOOKS: READY</span>
            <span className="text-[#f6efe2]">04 TOOLS MOUNTED</span>
          </div>
        </article>
      </div>
    </section>
  );
}