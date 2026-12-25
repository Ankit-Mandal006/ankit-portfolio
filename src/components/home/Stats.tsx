"use client";

import { useState, useEffect, useRef } from "react";
import { motion } from "framer-motion";
import { Press_Start_2P } from "next/font/google";

const pixelFont = Press_Start_2P({
  subsets: ["latin"],
  weight: "400",
});

interface StatItem {
  id: string;
  slot: string;
  title: string;
  value: string;
  status: string;
  level: number;
  color: string;
  perks: string[];
}

const STATS: StatItem[] = [
  {
    id: "STAT-01",
    slot: "01",
    title: "Engine",
    value: "Unity & C#",
    status: "ACTIVE",
    level: 95,
    color: "#ffd166",
    perks: ["Modular Architecture", "DOTS / ECS", "Shader Graph & VFX"],
  },
  {
    id: "STAT-02",
    slot: "02",
    title: "Gameplay",
    value: "Stealth AI",
    status: "OPTIMIZED",
    level: 90,
    color: "#ff7a6b",
    perks: ["FSM State Machines", "Line-of-Sight", "Noise Distraction"],
  },
  {
    id: "STAT-03",
    slot: "03",
    title: "Role",
    value: "Systems Dev",
    status: "ONLINE",
    level: 100,
    color: "#f6efe2",
    perks: ["Rapid Prototypes", "Multiplatform", "Clean Architecture"],
  },
  {
    id: "STAT-04",
    slot: "04",
    title: "Records",
    value: "5+ Shipped",
    status: "DEPLOYED",
    level: 85,
    color: "#ff9f68",
    perks: ["WebGL Tuning", "Itch & Steam", "GC Profiling"],
  },
];

// Stepped 8-bit border using stacked solid pixel shadows
const PIXEL_FRAME_STYLE: React.CSSProperties = {
  boxShadow:
    "0 -4px 0 0 #3a3456, 0 4px 0 0 #3a3456, -4px 0 0 0 #3a3456, 4px 0 0 0 #3a3456, 8px 8px 0 0 #090811",
};

function PixelBlocks({ level, color, animate }: { level: number; color: string; animate: boolean }) {
  const total = 10;
  const filled = Math.round((level / 100) * total);

  return (
    <div className="grid grid-cols-10 gap-[3px]" aria-hidden="true">
      {Array.from({ length: total }).map((_, i) => {
        const lit = animate && i < filled;
        return (
          <span
            key={i}
            className="h-3 border border-[#090811]"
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

function PixelTicker({ target, trigger }: { target: number; trigger: boolean }) {
  const [count, setCount] = useState(0);

  useEffect(() => {
    if (!trigger) return;
    let raf = 0;
    const start = performance.now();
    const duration = 600;

    const tick = (now: number) => {
      const p = Math.min(1, (now - start) / duration);
      const stepped = Math.floor(p * 10) / 10;
      setCount(Math.round(stepped * target));
      if (p < 1) {
        raf = requestAnimationFrame(tick);
      } else {
        setCount(target);
      }
    };

    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [target, trigger]);

  return <span>{String(count).padStart(2, "0")}%</span>;
}

export default function Stats() {
  const [inView, setInView] = useState(false);
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setInView(true);
          obs.disconnect();
        }
      },
      { threshold: 0.15 }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  return (
    <section
      ref={sectionRef}
      className="relative max-w-screen-2xl mx-auto px-0 md:px-8 xl:px-12 py-10 md:py-20 text-[#f6efe2] font-mono"
      style={{ imageRendering: "pixelated" }}
    >
      {/* Pixel Header */}
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4 border-b-4 border-[#3a3456] pb-4">
        <div>
          <p className="text-[11px] uppercase tracking-[0.28em] text-[#ffd166]">
            // DIAGNOSTICS_REPORT //
          </p>
          <h2 className={`${pixelFont.className} text-xl sm:text-3xl uppercase tracking-[0.06em] text-[#f6efe2] mt-2`}>
            Core Attributes
          </h2>
        </div>
        <div className="text-[11px] uppercase tracking-[0.22em] text-[#b8b0cc]">
          1UP · <span className="text-[#ff7a6b] font-black">GRID 1X4</span>
        </div>
      </div>

      {/* 1x4 Horizontal Row on Desktop */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5 md:gap-7 pt-2">
        {STATS.map((stat, idx) => (
          <motion.div
            key={stat.id}
            initial={{ opacity: 0, y: 12 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.15 }}
            transition={{ duration: 0.25, delay: idx * 0.05 }}
            style={PIXEL_FRAME_STYLE}
            className="group relative bg-[#151324] p-4 flex flex-col justify-between min-h-0 md:min-h-[290px] transition-transform duration-150 hover:-translate-y-1"
          >
            {/* Solid Pixel Top Strip */}
            <div
              className="h-2 w-full mb-3 border-b-2 border-[#090811]"
              style={{ backgroundColor: stat.color }}
            />

            <div>
              {/* ID + Status */}
              <div className="flex items-center justify-between text-[10px] uppercase tracking-[0.2em] border-b-2 border-[#2a2640] pb-2 mb-3">
                <span className="font-black" style={{ color: stat.color }}>
                  [{stat.slot}] {stat.id}
                </span>
                <span className="px-1.5 py-0.5 bg-[#0e0c19] border border-[#3a3456] text-[#d8d1e6]">
                  {stat.status}
                </span>
              </div>

              {/* Label + Pixel Font Value */}
              <div className="text-[10px] uppercase tracking-[0.22em] text-[#9b92b5]">
                {stat.title}
              </div>
              <h3
                className={`${pixelFont.className} text-sm sm:text-[15px] uppercase tracking-[0.04em] mt-2 leading-snug`}
                style={{ color: stat.color }}
              >
                {stat.value}
              </h3>

              {/* Pixel Bullet List */}
              <ul className="mt-4 space-y-2 text-[11px] text-[#e7e1f2]">
                {stat.perks.map((perk) => (
                  <li key={perk} className="flex items-center gap-2">
                    <span
                      className="inline-block w-2 h-2 shrink-0"
                      style={{ backgroundColor: stat.color }}
                    />
                    <span className="break-words md:truncate">{perk}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Bottom Pixel Gauge */}
            <div className="mt-5 pt-3 border-t-2 border-[#2a2640]">
              <div className="flex items-center justify-between text-[10px] uppercase tracking-[0.2em] mb-1.5 text-[#9b92b5]">
                <span>PWR</span>
                <span className="font-black tabular-nums" style={{ color: stat.color }}>
                  <PixelTicker target={stat.level} trigger={inView} />
                </span>
              </div>
              <PixelBlocks level={stat.level} color={stat.color} animate={inView} />
            </div>
          </motion.div>
        ))}
      </div>
    </section>
  );
}