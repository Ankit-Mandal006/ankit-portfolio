import React from "react";
import Link from "next/link";
import Image from "next/image";
import { Press_Start_2P } from "next/font/google";
import { getProjects } from "@/lib/projects";

const pixelFont = Press_Start_2P({
  subsets: ["latin"],
  weight: "400",
});

const PIXEL_FRAME_STYLE: React.CSSProperties = {
  boxShadow:
    "0 -4px 0 0 #3a3456, 0 4px 0 0 #3a3456, -4px 0 0 0 #3a3456, 4px 0 0 0 #3a3456, 8px 8px 0 0 #090811",
};

// Stepped 8-bit single-corner-cut clip (bottom-right notch)
const PIXEL_BTN_CLIP: React.CSSProperties = {
  clipPath:
    "polygon(0% 0%, 100% 0%, 100% calc(100% - 10px), calc(100% - 6px) calc(100% - 10px), calc(100% - 6px) calc(100% - 4px), calc(100% - 12px) calc(100% - 4px), calc(100% - 12px) 100%, 0% 100%)",
};

// Stepped 8-bit two-corner cut: top-left notch (upside) & bottom-right notch (downside)
const PIXEL_VIEW_ALL_CLIP: React.CSSProperties = {
  clipPath:
    "polygon(12px 0%, 100% 0%, 100% calc(100% - 10px), calc(100% - 6px) calc(100% - 10px), calc(100% - 6px) calc(100% - 4px), calc(100% - 12px) calc(100% - 4px), calc(100% - 12px) 100%, 0% 100%, 0% 10px, 6px 10px, 6px 4px, 12px 4px)",
};

const ACCENTS = ["#ffd166", "#ff7a6b", "#ff9f68", "#f6efe2"];

export default async function FeaturedProject() {
  const projects = await getProjects();

  const featuredProjects = projects.filter((project) => project.featured);

  if (!featuredProjects.length) {
    return null;
  }

  return (
    <section
      className="relative max-w-screen-2xl mx-auto px-0 md:px-8 xl:px-12 py-10 md:py-24 text-[#f6efe2] font-mono"
      style={{ imageRendering: "pixelated" }}
    >
      {/* ========================= */}
      {/* PIXEL HEADER              */}
      {/* ========================= */}
      <div className="mb-8 md:mb-10 flex flex-wrap items-end justify-between gap-3 md:gap-4 border-b-4 border-[#3a3456] pb-4">
        <div>
          <p className="text-[11px] uppercase tracking-[0.28em] text-[#ffd166]">
            // FEATURED_OPERATIONS //
          </p>
          <h2
            className={`${pixelFont.className} text-xl sm:text-3xl uppercase tracking-[0.06em] text-[#f6efe2] mt-2`}
          >
            Featured Projects
          </h2>
        </div>

        <div className="text-[10px] uppercase tracking-[0.2em] text-[#b8b0cc] border-2 border-[#3a3456] bg-[#151324] px-3 py-1.5 shadow-[4px_4px_0_0_#090811]">
          <span>STAGE: SELECT</span>
          <span className="mx-2 text-[#3a3456]">|</span>
          <span className="text-[#ffd166]">
            {String(featuredProjects.length).padStart(2, "0")} ACTIVE
          </span>
        </div>
      </div>

      {/* ========================= */}
      {/* PROJECT GRID              */}
      {/* ========================= */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8 pt-1">
        {featuredProjects.map((project, index) => {
          const cover = project.cover || "/defaults/project-cover.png";
          const sysId = `PRJ-${String(index + 1).padStart(2, "0")}`;
          const accent = ACCENTS[index % ACCENTS.length];

          return (
            <article
              key={project.slug}
              style={PIXEL_FRAME_STYLE}
              className="group relative bg-[#151324] p-4 flex flex-col transition-transform duration-150 hover:-translate-y-1"
            >
              {/* Solid Pixel Top Strip */}
              <div
                className="h-2 w-full mb-3 border-b-2 border-[#090811]"
                style={{ backgroundColor: accent }}
              />

              {/* IMAGE CONTAINER WITH PIXEL CRT TV HOVER */}
              <div className="relative aspect-video overflow-hidden border-2 border-[#2a2640] bg-[#0e0c19]">
                <Image
                  src={cover}
                  alt={project.title}
                  fill
                  sizes="
                    (max-width: 768px) 100vw,
                    (max-width: 1024px) 50vw,
                    33vw
                  "
                  className="
                    object-cover
                    transition-all
                    duration-200
                    group-hover:scale-105
                    group-hover:contrast-150
                    group-hover:brightness-75
                  "
                />

                {/* CRT RGB Subpixel Shift + Scanlines (on hover) */}
                <div
                  aria-hidden="true"
                  className="
                    pointer-events-none
                    absolute
                    inset-0
                    z-10
                    opacity-0
                    transition-opacity
                    duration-150
                    group-hover:opacity-100
                  "
                  style={{
                    backgroundImage:
                      "repeating-linear-gradient(0deg, rgba(9,8,17,0.55) 0px, rgba(9,8,17,0.55) 2px, transparent 2px, transparent 4px), repeating-linear-gradient(90deg, rgba(255,122,107,0.14) 0px, rgba(255,209,102,0.10) 2px, rgba(58,52,86,0.14) 4px, transparent 6px)",
                  }}
                />

                {/* CRT Corner Brackets & Flicker Tint */}
                <div
                  aria-hidden="true"
                  className="
                    pointer-events-none
                    absolute
                    inset-0
                    z-10
                    bg-[#090811]/55
                    opacity-0
                    transition-opacity
                    duration-150
                    group-hover:opacity-100
                  "
                >
                  <span className="absolute top-1.5 left-1.5 text-[9px] text-[#ffd166]">┌</span>
                  <span className="absolute top-1.5 right-1.5 text-[9px] text-[#ffd166]">┐</span>
                  <span className="absolute bottom-1.5 left-1.5 text-[9px] text-[#ff7a6b]">└</span>
                  <span className="absolute bottom-1.5 right-1.5 text-[9px] text-[#ff7a6b]">┘</span>
                  <span className="absolute top-2 right-5 px-1 py-0.5 bg-[#090811]/90 border border-[#3a3456] text-[7px] tracking-widest text-[#ff9f68]">
                    CRT_SYNC
                  </span>
                </div>

                {/* MISSION BADGE */}
                <div className="absolute top-2.5 left-2.5 z-10">
                  <span
                    className="
                      inline-flex
                      items-center
                      gap-1.5
                      border
                      border-[#3a3456]
                      bg-[#151324]/95
                      px-2
                      py-1
                      text-[8px]
                      uppercase
                      tracking-widest
                      group-hover:opacity-0
                      transition-opacity
                      duration-150
                    "
                    style={{ color: accent }}
                  >
                    <span
                      className="w-1.5 h-1.5"
                      style={{ backgroundColor: accent }}
                    />
                    [{sysId}]
                  </span>
                </div>

                {/* HOVER ACTIONS — PIXEL ONE-CORNER-CUT BUTTONS (desktop >= 768px) */}
                <div
                  className="
                    hidden
                    md:flex
                    absolute
                    inset-0
                    z-20
                    flex-wrap
                    flex-col
                    sm:flex-row
                    items-center
                    justify-center
                    gap-3
                    p-4
                    opacity-0
                    transition-opacity
                    duration-150
                    group-hover:opacity-100
                  "
                >
                  {project.itch && (
                    <span className="inline-block filter drop-shadow-[4px_4px_0_#090811] transition-transform duration-150 hover:-translate-y-0.5">
                      <a
                        href={project.itch}
                        target="_blank"
                        rel="noopener noreferrer"
                        style={{ ...PIXEL_BTN_CLIP, backgroundColor: accent }}
                        className="
                          flex
                          max-w-full
                          items-center
                          justify-center
                          gap-2
                          px-4
                          py-2.5
                          text-[10px]
                          font-bold
                          uppercase
                          tracking-wider
                          text-[#090811]
                        "
                      >
                        <span>▶</span>
                        PLAY_NOW
                      </a>
                    </span>
                  )}

                  {project.github && (
                    <span className="inline-block filter drop-shadow-[4px_4px_0_#090811] transition-transform duration-150 hover:-translate-y-0.5">
                      <a
                        href={project.github}
                        target="_blank"
                        rel="noopener noreferrer"
                        style={PIXEL_BTN_CLIP}
                        className="
                          flex
                          max-w-full
                          items-center
                          justify-center
                          gap-2
                          border-t-2
                          border-l-2
                          border-[#3a3456]
                          bg-[#151324]
                          px-4
                          py-2.5
                          text-[10px]
                          font-bold
                          uppercase
                          tracking-wider
                          text-[#f6efe2]
                        "
                      >
                        <span>&lt;/&gt;</span>
                        SOURCE
                      </a>
                    </span>
                  )}
                </div>
              </div>

              {/* PROJECT INFORMATION */}
              <Link
                href={`/projects/${project.slug}`}
                className="flex-1 flex flex-col justify-between pt-4"
              >
                <div>
                  <div className="flex items-center justify-between text-[10px] uppercase tracking-[0.2em] border-b-2 border-[#2a2640] pb-2 mb-3">
                    <span style={{ color: accent }}>[SYS_REF: {sysId}]</span>
                    <span className="px-1.5 py-0.5 bg-[#0e0c19] border border-[#3a3456] text-[#d8d1e6]">
                      ONLINE
                    </span>
                  </div>

                  <h3
                    className={`${pixelFont.className} text-sm sm:text-[15px] uppercase tracking-[0.04em] leading-snug`}
                    style={{ color: accent }}
                  >
                    {project.title}
                  </h3>

                  <p className="mt-3 text-xs text-[#e7e1f2] leading-relaxed line-clamp-2">
                    {project.tagline}
                  </p>
                </div>

                <div
                  className="
                    mt-5
                    pt-3
                    border-t-2
                    border-[#2a2640]
                    flex
                    items-center
                    justify-between
                    text-[10px]
                    uppercase
                    tracking-[0.2em]
                  "
                  style={{ color: accent }}
                >
                  <span className="flex items-center gap-2 transition-transform duration-150 group-hover:translate-x-1">
                    <span>&gt;</span> EXECUTE_VIEW
                  </span>
                  <span className="transition-transform duration-150 group-hover:translate-x-1.5">
                    →
                  </span>
                </div>
              </Link>

              {/* MOBILE-ONLY ACTION ROW (< 768px, since touch devices have no hover) */}
              {(project.itch || project.github) && (
                <div className="mt-3 flex md:hidden flex-wrap gap-2.5 pt-3 border-t border-dashed border-[#2a2640]">
                  {project.itch && (
                    <a
                      href={project.itch}
                      target="_blank"
                      rel="noopener noreferrer"
                      style={{ ...PIXEL_BTN_CLIP, backgroundColor: accent }}
                      className="flex min-h-[44px] flex-1 items-center justify-center gap-1.5 px-3 py-2 text-[10px] font-bold uppercase tracking-wider text-[#090811]"
                    >
                      <span>▶</span>
                      PLAY_NOW
                    </a>
                  )}
                  {project.github && (
                    <a
                      href={project.github}
                      target="_blank"
                      rel="noopener noreferrer"
                      style={PIXEL_BTN_CLIP}
                      className="flex min-h-[44px] flex-1 items-center justify-center gap-1.5 border border-[#3a3456] bg-[#0e0c19] px-3 py-2 text-[10px] font-bold uppercase tracking-wider text-[#f6efe2]"
                    >
                      <span>&lt;/&gt;</span>
                      SOURCE
                    </a>
                  )}
                </div>
              )}
            </article>
          );
        })}
      </div>

      {/* ========================= */}
      {/* VIEW ALL PROJECTS BUTTON  */}
      {/* ========================= */}
      <div className="mt-14 flex justify-center">
        <span className="inline-block filter drop-shadow-[6px_6px_0_#090811] transition-transform duration-150 hover:-translate-y-1">
          <Link
            href="/projects"
            style={PIXEL_VIEW_ALL_CLIP}
            className="
              group
              inline-flex
              min-h-[44px]
              items-center
              gap-3
              border-2
              border-[#3a3456]
              bg-[#151324]
              px-7
              py-3.5
              text-[10px]
              font-bold
              uppercase
              tracking-[0.2em]
              text-[#ffd166]
              hover:border-[#ffd166]
            "
          >
            <span>VIEW_ALL_PROJECTS</span>
            <span className="transition-transform duration-150 group-hover:translate-x-1">
              →
            </span>
          </Link>
        </span>
      </div>
    </section>
  );
}