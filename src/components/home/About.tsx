import React from "react";
import Image from "next/image";
import { Press_Start_2P } from "next/font/google";

const pixelFont = Press_Start_2P({
  subsets: ["latin"],
  weight: "400",
});

const PIXEL_FRAME_STYLE: React.CSSProperties = {
  boxShadow:
    "0 -4px 0 0 #3a3456, 0 4px 0 0 #3a3456, -4px 0 0 0 #3a3456, 4px 0 0 0 #3a3456, 8px 8px 0 0 #090811",
};

function pseudoRand(seed: number) {
  const x = Math.sin(seed * 12.9898 + 78.233) * 43758.5453;
  return x - Math.floor(x);
}

const BAND_COLORS = [
  { base: "#2b2640", next: "#221e35", accent: "#ffd166", accentRate: 0.03 },
  { base: "#221e35", next: "#1b182b", accent: "#ff9f68", accentRate: 0.02 },
  { base: "#1b182b", next: "#171625", accent: "#ff7a6b", accentRate: 0.015 },
  { base: "#171625", next: "#1c192e", accent: "#ffd166", accentRate: 0.015 },
  { base: "#1c192e", next: "#242038", accent: "#ff9f68", accentRate: 0.02 },
  { base: "#242038", next: "#2b2640", accent: "#ff7a6b", accentRate: 0.025 },
];

function PixelDitherBackground({ pixelSize = 10 }: { pixelSize?: number }) {
  const cell = pixelSize;
  const cols = 32;
  const rowsPerBand = 4;
  const bandHeight = cell * rowsPerBand;
  const tileHeight = bandHeight * BAND_COLORS.length;
  const rects: React.ReactNode[] = [];

  BAND_COLORS.forEach((band, bIdx) => {
    const bandY = bIdx * bandHeight;
    for (let r = 0; r < rowsPerBand; r++) {
      const edgeRatio = (r + 1) / rowsPerBand;
      const swapThreshold = edgeRatio * edgeRatio * 0.85;

      for (let c = 0; c < cols; c++) {
        const n = pseudoRand(bIdx * 1000 + r * 64 + c);
        const x = c * cell;
        const y = bandY + r * cell;

        let fill = band.base;
        let opacity = 0.7;

        if (n < band.accentRate) {
          fill = band.accent;
          opacity = 0.22;
        } else if (n < swapThreshold) {
          fill = band.next;
          opacity = 0.75;
        }

        rects.push(
          <rect
            key={`${bIdx}-${r}-${c}`}
            x={x}
            y={y}
            width={cell}
            height={cell}
            fill={fill}
            fillOpacity={opacity}
          />
        );
      }
    }
  });

  const seamPath = BAND_COLORS.slice(0, -1)
    .map((_, idx) => `M 0 ${(idx + 1) * bandHeight} H ${cols * cell}`)
    .join(" ");

  return (
    <svg
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 h-full w-full"
      preserveAspectRatio="none"
    >
      <defs>
        <pattern
          id="pixel-dissolve-bands"
          width={cols * cell}
          height={tileHeight}
          patternUnits="userSpaceOnUse"
        >
          <rect width={cols * cell} height={tileHeight} fill="#171625" />
          <g shapeRendering="crispEdges">{rects}</g>
          <path
            d={seamPath}
            stroke="#3a3456"
            strokeOpacity="0.22"
            strokeWidth="1"
            shapeRendering="crispEdges"
          />
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill="url(#pixel-dissolve-bands)" />
    </svg>
  );
}

function PixelBar({ percent, color }: { percent: number; color: string }) {
  const total = 10;
  const filled = Math.round((percent / 100) * total);

  return (
    <div className="grid grid-cols-10 gap-[3px]" aria-hidden="true">
      {Array.from({ length: total }).map((_, i) => {
        const lit = i < filled;
        return (
          <span
            key={i}
            className="h-2.5 border border-[#090811]"
            style={{
              backgroundColor: lit ? color : "#12101d",
              boxShadow: lit ? "inset -2px -2px 0 rgba(0,0,0,0.35)" : "none",
            }}
          />
        );
      })}
    </div>
  );
}

export default function About() {
  const highlights = [
    {
      code: "STAT-01",
      slot: "01",
      ref: "SYS_MOD_01",
      title: "Systems & AI",
      color: "#ffd166",
      description:
        "Modular system design, finite state machines, custom NPC behavior, and clean C# code.",
      tags: ["C#", "FSM", "Unity AI", "Patterns"],
    },
    {
      code: "STAT-02",
      slot: "02",
      ref: "SYS_MOD_02",
      title: "CS & Math",
      color: "#ff7a6b",
      description:
        "Data structures, algorithm optimization, vector mathematics, and real-time tuning.",
      tags: ["Linear Algebra", "Data Structures", "Optimization"],
    },
    {
      code: "STAT-03",
      slot: "03",
      ref: "SYS_MOD_03",
      title: "Performance",
      color: "#ff9f68",
      description:
        "Cross-functional collaboration, rapid prototyping, and cross-platform build optimization.",
      tags: ["Profiling", "Cross-Platform", "Prototyping"],
    },
  ];

  const stats = [
    { label: "C# / UNITY ARCHITECTURE", val: "95%", num: 95, color: "#ffd166" },
    { label: "AI & NPC STATE MACHINES", val: "90%", num: 90, color: "#ff7a6b" },
    { label: "VECTOR MATH & PHYSICS", val: "88%", num: 88, color: "#f6efe2" },
    { label: "MEMORY & FRAME OPTIMIZATION", val: "92%", num: 92, color: "#ff9f68" },
  ];

  return (
    <section
      className="relative w-screen left-1/2 right-1/2 -ml-[50vw] -mr-[50vw] overflow-hidden border-y-4 border-[#3a3456] bg-[#171625] text-[#f6efe2] font-mono"
      style={{ imageRendering: "pixelated" }}
    >
      {/* ========================= */}
      {/* PIXEL DISSOLVE BANDS BG    */}
      {/* ========================= */}
      <PixelDitherBackground pixelSize={10} />

      {/* ========================= */}
      {/* SECTION CONTENT           */}
      {/* ========================= */}
      <div className="relative z-10 max-w-screen-2xl mx-auto px-4 md:px-8 xl:px-12 py-12 md:py-20">
        {/* PIXEL HEADER */}
        <div className="mb-8 md:mb-10 flex flex-wrap items-end justify-between gap-3 md:gap-4 border-b-4 border-[#3a3456] pb-4">
          <div>
            <p className="text-[11px] uppercase tracking-[0.28em] text-[#ffd166]">
              // OPERATOR_DOSSIER //
            </p>
            <h2
              className={`${pixelFont.className} text-xl sm:text-3xl uppercase tracking-[0.06em] text-[#f6efe2] mt-2`}
            >
              About Me
            </h2>
          </div>

          <div className="text-[10px] uppercase tracking-[0.2em] text-[#b8b0cc] border-2 border-[#3a3456] bg-[#151324] px-3 py-1.5 shadow-[4px_4px_0_0_#090811]">
            <span>LOC: SRM KTR</span>
            <span className="mx-2 text-[#3a3456]">|</span>
            <span className="text-[#ffd166]">ONLINE</span>
          </div>
        </div>

        {/* DOSSIER HEADER STRIP */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 md:gap-8 items-start mb-10 md:mb-14">
          {/* PIXEL PORTRAIT FRAME */}
          <div className="lg:col-span-4 flex flex-col items-center lg:items-start">
            <div
              className="group relative w-full max-w-[240px] md:max-w-[300px] bg-[#151324] p-3 transition-transform duration-150 hover:-translate-y-1"
              style={PIXEL_FRAME_STYLE}
            >
              <div className="h-2 w-full mb-3 border-b-2 border-[#090811] bg-[#ffd166]" />

              <div className="relative aspect-[3/4] overflow-hidden border-2 border-[#2a2640] bg-[#0e0c19]">
                <Image
                  src="/ankit-mandal.jpg"
                  alt="Ankit Mandal"
                  fill
                  sizes="(max-width: 768px) 300px, 300px"
                  className="object-cover transition-all duration-300 filter grayscale contrast-125 brightness-90 group-hover:grayscale-0 group-hover:brightness-100"
                  priority
                />
                <div className="absolute bottom-2 left-2 z-10">
                  <span className="border border-[#3a3456] bg-[#151324]/95 px-2 py-0.5 text-[8px] uppercase tracking-wider text-[#ffd166]">
                    SYS_ENGINEER
                  </span>
                </div>
              </div>

              <div className="mt-2.5 pt-2 border-t-2 border-[#2a2640] flex justify-between text-[9px] uppercase tracking-wider text-[#9b92b5]">
                <span>ID: AM-74839</span>
                <span className="text-[#ff7a6b]">120_FPS</span>
              </div>
            </div>
          </div>

          {/* NARRATIVE & DIAGNOSTIC BARS */}
          <div className="lg:col-span-8 space-y-7">
            <div
              className="bg-[#151324] p-4 md:p-6 space-y-4"
              style={PIXEL_FRAME_STYLE}
            >
              <div className="h-2 w-full border-b-2 border-[#090811] bg-[#ff7a6b]" />

              <div className="flex flex-wrap items-center gap-2 text-[10px] uppercase tracking-[0.2em] text-[#9b92b5]">
                <span className="text-[#ffd166]">[CORE_DIRECTIVE]</span>
                <span>//</span>
                <span>SYSTEM ARCHITECTURE &amp; GAMEPLAY</span>
              </div>

              <h3
                className={`${pixelFont.className} text-sm sm:text-base uppercase tracking-[0.04em] text-[#f6efe2] leading-relaxed`}
              >
                Gaming Tech Engineer
              </h3>

              <p className="text-sm sm:text-base text-[#e7e1f2] leading-relaxed">
                Computer Science Engineer specializing in{" "}
                <span className="text-[#ffd166]">Gaming Technology</span>, bridging
                low-level system design with responsive gameplay mechanics.
              </p>

              <p className="text-xs sm:text-sm text-[#b8b0cc] leading-relaxed border-l-4 border-[#3a3456] pl-4">
                Focused on intelligent AI behaviors, scalable Unity C#
                architecture, memory optimization, and steady frame rates across
                platforms.
              </p>
            </div>

            <div className="pt-2">
              <div className="flex items-center justify-between mb-4 text-[10px] uppercase tracking-[0.2em] border-b-2 border-[#2a2640] pb-2">
                <span className="text-[#ffd166]">[&gt;] SYSTEM_DIAGNOSTICS</span>
                <span className="text-[#9b92b5]">REALTIME_PROFILING</span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-4">
                {stats.map((stat) => (
                  <div key={stat.label} className="space-y-1.5">
                    <div className="flex flex-wrap justify-between gap-1 text-[10px] uppercase tracking-[0.12em] md:tracking-[0.16em] text-[#d8d1e6]">
                      <span className="min-w-0 break-words">{stat.label}</span>
                      <span className="tabular-nums shrink-0" style={{ color: stat.color }}>
                        {stat.val}
                      </span>
                    </div>
                    <PixelBar percent={stat.num} color={stat.color} />
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* 1X3 HIGHLIGHT PIXEL CARDS */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5 md:gap-7 pt-1">
          {highlights.map((item) => (
            <article
              key={item.code}
              style={PIXEL_FRAME_STYLE}
              className="group relative bg-[#151324] p-4 flex flex-col justify-between min-h-0 md:min-h-[260px] transition-transform duration-150 hover:-translate-y-1"
            >
              <div
                className="h-2 w-full mb-3 border-b-2 border-[#090811]"
                style={{ backgroundColor: item.color }}
              />

              <div>
                <div className="flex items-center justify-between text-[10px] uppercase tracking-[0.2em] border-b-2 border-[#2a2640] pb-2 mb-3">
                  <span style={{ color: item.color }}>
                    [{item.slot}] {item.code}
                  </span>
                  <span className="px-1.5 py-0.5 bg-[#0e0c19] border border-[#3a3456] text-[#d8d1e6]">
                    {item.ref}
                  </span>
                </div>

                <h3
                  className={`${pixelFont.className} text-sm sm:text-[15px] uppercase tracking-[0.04em] mt-1 mb-3 leading-snug`}
                  style={{ color: item.color }}
                >
                  {item.title}
                </h3>

                <p className="text-xs text-[#e7e1f2] leading-relaxed">
                  {item.description}
                </p>
              </div>

              <div className="mt-5 pt-3 border-t-2 border-[#2a2640] flex flex-wrap gap-1.5">
                {item.tags.map((tag) => (
                  <span
                    key={tag}
                    className="border border-[#3a3456] bg-[#0e0c19] px-2 py-0.5 text-[9px] uppercase tracking-wider text-[#d8d1e6]"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}