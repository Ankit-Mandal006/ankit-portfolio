import React from "react";
import Link from "next/link";
import Image from "next/image";
import { Press_Start_2P } from "next/font/google";
import { getProject, getProjects } from "@/lib/projects";
import AssetStoreGallery from "@/components/projects/AssetStoreGallery";
import ProjectTopicViewer from "@/components/projects/ProjectTopicViewer";
import ReadingProgress from "@/components/projects/ReadingProgress";
import BackToTop from "@/components/projects/BackToTop";
import Reveal from "@/components/ui/Reveal";

import type { Metadata } from "next";

const pixelFont = Press_Start_2P({ subsets: ["latin"], weight: "400" });

const PIXEL_FRAME_STYLE: React.CSSProperties = {
  boxShadow:
    "0 -4px 0 0 #3a3456, 0 4px 0 0 #3a3456, -4px 0 0 0 #3a3456, 4px 0 0 0 #3a3456, 8px 8px 0 0 #090811",
};

const PIXEL_BTN_ONE_CUT: React.CSSProperties = {
  clipPath:
    "polygon(0% 0%, 100% 0%, 100% calc(100% - 10px), calc(100% - 6px) calc(100% - 10px), calc(100% - 6px) calc(100% - 4px), calc(100% - 12px) calc(100% - 4px), calc(100% - 12px) 100%, 0% 100%)",
};

const PIXEL_BTN_TWO_CUT: React.CSSProperties = {
  clipPath:
    "polygon(12px 0%, 100% 0%, 100% calc(100% - 10px), calc(100% - 6px) calc(100% - 10px), calc(100% - 6px) calc(100% - 4px), calc(100% - 12px) calc(100% - 4px), calc(100% - 12px) 100%, 0% 100%, 0% 10px, 6px 10px, 6px 4px, 12px 4px)",
};

const SCANLINES: React.CSSProperties = {
  backgroundImage:
    "repeating-linear-gradient(0deg, rgba(0,0,0,0.35) 0 1px, transparent 1px 3px), linear-gradient(90deg, rgba(255,0,0,0.04), rgba(0,255,0,0.02), rgba(0,0,255,0.04))",
};

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const project = await getProject(slug);
  if (!project) return { title: "Project Not Found" };

  return {
    title: `${project.title} | Projects`,
    description:
      project.tagline || `Detailed devlog and specifications for ${project.title}.`,
    openGraph: {
      title: project.title,
      description: project.tagline,
      images: [
        {
          url: project.cover || "/defaults/project-cover.png",
          width: 1200,
          height: 675,
          alt: project.title,
        },
      ],
    },
  };
}

function SegmentBar({ value, max, color = "bg-[#ffd166]" }: { value: number; max: number; color?: string }) {
  const filled = Math.min(value, max);
  return (
    <div className="flex gap-[3px]" aria-hidden>
      {Array.from({ length: max }).map((_, i) => (
        <span
          key={i}
          className={`h-2 flex-1 ${i < filled ? color : "bg-[#0e0c19] border border-[#2a2640]"}`}
        />
      ))}
    </div>
  );
}

export default async function ProjectPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [project, allProjects] = await Promise.all([getProject(slug), getProjects()]);

  if (!project) {
    return (
      <main
        className="max-w-screen-2xl mx-auto px-4 md:px-8 xl:px-12 pt-28 md:pt-40 pb-16 md:pb-24 text-[#f6efe2] font-mono"
        style={{ imageRendering: "pixelated" }}
      >
        <div style={PIXEL_FRAME_STYLE} className="relative bg-[#151324] p-6 md:p-12 text-center">
          <div className="h-2 w-full mb-6 border-b-2 border-[#090811] bg-[#ff7a6b]" />
          <p className="text-[#ff7a6b] text-xs uppercase tracking-[0.3em] mb-3">
            // ERROR_404: STAGE_NOT_FOUND //
          </p>
          <h1 className={`${pixelFont.className} text-xl sm:text-3xl uppercase text-[#f6efe2]`}>
            Game Over
          </h1>
          <p className="mt-4 text-xs text-[#b8b0cc] animate-pulse uppercase tracking-widest">
            &gt; Insert coin to continue
          </p>
          <span className="mt-8 inline-block filter drop-shadow-[5px_5px_0_#090811]">
            <Link
              href="/projects"
              style={PIXEL_BTN_ONE_CUT}
              className={`${pixelFont.className} inline-block text-[9px] uppercase text-[#090811] bg-[#ffd166] px-6 py-4 hover:bg-[#ff9f68] transition-colors`}
            >
              ← Return to Index
            </Link>
          </span>
        </div>
      </main>
    );
  }

  const cover = project.cover || "/defaults/project-cover.png";
  const idx = allProjects.findIndex((p) => p.slug === project.slug);
  const stageNo = String(idx >= 0 ? idx + 1 : 1).padStart(2, "0");
  const prev = idx > 0 ? allProjects[idx - 1] : null;
  const next = idx >= 0 && idx < allProjects.length - 1 ? allProjects[idx + 1] : null;

  const chapters = project.topics?.length ?? 0;
  const shots = project.screenshots?.length ?? 0;
  const techCount = project.technologies?.length ?? 0;

  const stats = [
    { label: "CHAPTERS", value: String(chapters).padStart(2, "0"), color: "text-[#ffd166]" },
    { label: "SCREENSHOTS", value: String(shots).padStart(2, "0"), color: "text-[#ff9f68]" },
    { label: "TECH_STACK", value: String(techCount).padStart(2, "0"), color: "text-[#ff7a6b]" },
    { label: "ENGINE", value: (project.engine || "Unity").toUpperCase(), color: "text-[#f6efe2]" },
  ];

  return (
    <>
      <ReadingProgress />
      <BackToTop />

      <main
        className="max-w-screen-2xl mx-auto px-4 md:px-8 xl:px-12 pt-24 md:pt-40 pb-16 md:pb-32 text-[#f6efe2] font-mono"
        style={{ imageRendering: "pixelated" }}
      >
        {/* Breadcrumbs */}
        <div className="mb-6 md:mb-8 flex flex-wrap items-center gap-2 text-[11px] md:text-xs uppercase tracking-widest text-[#9b92b5] border-b-4 border-[#3a3456] pb-3 md:pb-4">
          <Link href="/" className="hover:text-[#ffd166] transition-colors">HOME</Link>
          <span className="text-[#3a3456]">/</span>
          <Link href="/projects" className="hover:text-[#ffd166] transition-colors">PROJECTS</Link>
          <span className="text-[#3a3456]">/</span>
          <span className="text-[#ffd166] break-words md:truncate">{project.title}</span>
        </div>

        {/* HERO */}
        <Reveal>
          <section style={PIXEL_FRAME_STYLE} className="relative bg-[#151324] p-3 md:p-5">
            <div className="h-2 w-full mb-4 border-b-2 border-[#090811] bg-[#ffd166]" />

            {/* HUD bar */}
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2 border-2 border-[#2a2640] bg-[#0e0c19] px-3 py-2 text-[10px] uppercase tracking-widest">
              <span className="text-[#ffd166]">1UP</span>
              <span className="text-[#b8b0cc]">STAGE {stageNo} // SELECTED</span>
              <span className="text-[#ff7a6b] animate-pulse">● REC</span>
            </div>

            <div className="relative overflow-hidden border-2 border-[#3a3456] bg-black">
              <Image
                src={cover}
                alt={project.title}
                fill
                priority
                sizes="100vw"
                style={{ objectPosition: project.coverPosition || "center" }}
                className="object-cover opacity-45"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#090811] via-[#090811]/60 to-transparent" />
              <div className="pointer-events-none absolute inset-0" style={SCANLINES} />

              <div className="relative flex min-h-[260px] md:min-h-[400px] flex-col justify-end gap-4 md:gap-5 p-4 md:p-8 lg:p-10">
                <p className="flex items-center gap-2 text-[10px] md:text-[11px] uppercase tracking-[0.18em] md:tracking-[0.28em] text-[#ffd166]">
                  <span className="inline-block h-2 w-2 shrink-0 bg-[#ffd166] animate-pulse" />
                  // NOW_PLAYING: PRJ-{stageNo} //
                </p>

                <h1
                  className={`${pixelFont.className} break-words text-xl uppercase leading-[1.4] text-[#ffd166] md:text-4xl lg:text-5xl`}
                  style={{ textShadow: "4px 4px 0 #090811" }}
                >
                  {project.title}
                </h1>

                {project.tagline && (
                  <p className="max-w-2xl text-xs leading-relaxed text-[#f6efe2]/90 md:text-base">
                    {project.tagline}
                  </p>
                )}

                <div className="flex w-full md:w-auto flex-col md:flex-row flex-wrap items-stretch md:items-center gap-3 md:gap-5 pt-1">
                  {project.itch && (
                    <span className="inline-block w-full md:w-auto filter drop-shadow-[5px_5px_0_#090811] transition-transform duration-150 hover:-translate-y-0.5">
                      <a
                        href={project.itch}
                        target="_blank"
                        rel="noopener noreferrer"
                        style={PIXEL_BTN_ONE_CUT}
                        className={`${pixelFont.className} flex min-h-[44px] items-center justify-center bg-[#ffd166] px-6 py-3.5 md:py-4 text-[9px] uppercase text-[#090811] transition-colors hover:bg-[#ff9f68]`}
                      >
                        ▶ PLAY_NOW
                      </a>
                    </span>
                  )}
                  {project.github && (
                    <span className="inline-block w-full md:w-auto filter drop-shadow-[5px_5px_0_#090811] transition-transform duration-150 hover:-translate-y-0.5">
                      <a
                        href={project.github}
                        target="_blank"
                        rel="noopener noreferrer"
                        style={PIXEL_BTN_TWO_CUT}
                        className={`${pixelFont.className} flex min-h-[44px] items-center justify-center border-2 border-[#3a3456] bg-[#151324] px-6 py-3.5 md:py-4 text-[9px] uppercase text-[#f6efe2] transition-colors hover:border-[#ffd166] hover:text-[#ffd166]`}
                      >
                        &lt;/&gt; SOURCE
                      </a>
                    </span>
                  )}
                  <span className="inline-block w-full md:w-auto filter drop-shadow-[5px_5px_0_#090811] transition-transform duration-150 hover:-translate-y-0.5">
                    <a
                      href="#devlog"
                      style={PIXEL_BTN_TWO_CUT}
                      className={`${pixelFont.className} flex min-h-[44px] items-center justify-center border-2 border-[#3a3456] bg-[#0e0c19] px-6 py-3.5 md:py-4 text-[9px] uppercase text-[#ff9f68] transition-colors hover:border-[#ff9f68]`}
                    >
                      ▼ READ_LOG
                    </a>
                  </span>
                </div>
              </div>
            </div>

            {/* STATS */}
            <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
              {stats.map((s) => (
                <div key={s.label} className="border-2 border-[#2a2640] bg-[#0e0c19] p-3">
                  <p className="text-[9px] uppercase tracking-widest text-[#9b92b5]">{s.label}</p>
                  <p className={`${pixelFont.className} mt-2 truncate text-sm ${s.color}`}>{s.value}</p>
                </div>
              ))}
            </div>
          </section>
        </Reveal>

        {/* LAYOUT */}
        <div className="mt-8 md:mt-12 grid grid-cols-1 items-start gap-7 md:gap-10 lg:grid-cols-12">
          {/* LEFT */}
          <div className="min-w-0 space-y-8 md:space-y-12 lg:col-span-8">
            <Reveal>
              <section style={PIXEL_FRAME_STYLE} className="bg-[#151324] p-3 md:p-5">
                <div className="h-2 w-full mb-4 border-b-2 border-[#090811] bg-[#ff9f68]" />
                <p className="mb-4 text-[10px] uppercase tracking-[0.25em] text-[#ff9f68]">
                  // MEDIA_BAY
                </p>
                <AssetStoreGallery
                  cover={cover}
                  screenshots={project.screenshots || []}
                  trailer={project.trailer}
                  title={project.title}
                />
              </section>
            </Reveal>

            <div id="devlog" className="scroll-mt-28 min-w-0">
              <Reveal>
                <ProjectTopicViewer
                  topics={project.topics || []}
                  fallbackDescription={project.description}
                />
              </Reveal>
            </div>
          </div>

          {/* RIGHT */}
          <aside className="min-w-0 space-y-7 lg:sticky lg:top-28 lg:col-span-4">
            <Reveal>
              <div style={PIXEL_FRAME_STYLE} className="space-y-4 bg-[#151324] p-4 md:p-6">
                <div className="h-2 w-full mb-1 border-b-2 border-[#090811] bg-[#ffd166]" />
                <div className="flex items-center gap-2 border-b-2 border-[#2a2640] pb-3 text-xs font-bold uppercase tracking-widest text-[#ffd166]">
                  <span className="inline-block h-2 w-2 bg-[#ffd166] animate-pulse" />
                  // DEPLOYMENT_STATUS: {project.itch ? "ONLINE" : "OFFLINE"}
                </div>

                <div className="space-y-4 pt-1">
                  {project.itch ? (
                    <span className="block filter drop-shadow-[4px_4px_0_#090811] transition-transform duration-150 hover:-translate-y-0.5">
                      <a
                        href={project.itch}
                        target="_blank"
                        rel="noopener noreferrer"
                        style={PIXEL_BTN_ONE_CUT}
                        className={`${pixelFont.className} block w-full bg-[#ffd166] py-4 text-center text-[9px] uppercase text-[#090811] transition-colors hover:bg-[#ff9f68]`}
                      >
                        ▶ PLAY_DEMO
                      </a>
                    </span>
                  ) : (
                    <span
                      style={PIXEL_BTN_ONE_CUT}
                      className={`${pixelFont.className} block w-full cursor-not-allowed border-2 border-[#3a3456] bg-[#0e0c19] py-4 text-center text-[8px] uppercase text-[#9b92b5]`}
                    >
                      [ NO_BUILD ]
                    </span>
                  )}

                  {project.github && (
                    <span className="block filter drop-shadow-[4px_4px_0_#090811] transition-transform duration-150 hover:-translate-y-0.5">
                      <a
                        href={project.github}
                        target="_blank"
                        rel="noopener noreferrer"
                        style={PIXEL_BTN_TWO_CUT}
                        className={`${pixelFont.className} block w-full border-2 border-[#3a3456] bg-[#0e0c19] py-4 text-center text-[8px] uppercase text-[#f6efe2] transition-colors hover:border-[#ffd166] hover:text-[#ffd166]`}
                      >
                        &lt;/&gt; SOURCE_REPO
                      </a>
                    </span>
                  )}
                </div>
              </div>
            </Reveal>

            <Reveal>
              <div style={PIXEL_FRAME_STYLE} className="space-y-4 bg-[#151324] p-4 md:p-6 text-xs">
                <div className="h-2 w-full border-b-2 border-[#090811] bg-[#ff7a6b]" />
                <div className="border-b-2 border-[#2a2640] pb-2.5">
                  <h3 className="text-[10px] font-bold uppercase tracking-wider text-[#ff7a6b]">
                    01 // PLAYER_STATS
                  </h3>
                </div>

                {[
                  ["Role", project.role || "Developer", "text-[#f6efe2]"],
                  ["Engine", project.engine || "Unity", "text-[#ffd166]"],
                  ["Duration", project.duration || "—", "text-[#f6efe2]"],
                  ["License", "MIT / Open Source", "text-[#f6efe2]"],
                  ["Access", "Free Access", "text-[#f6efe2]"],
                ].map(([k, v, c]) => (
                  <div
                    key={k}
                    className="flex items-center justify-between gap-3 border-b border-dashed border-[#2a2640] pb-2.5 last:border-0 last:pb-0"
                  >
                    <span className="text-[10px] uppercase tracking-wider text-[#9b92b5]">{k}</span>
                    <span className={`text-right font-bold ${c}`}>{v}</span>
                  </div>
                ))}

                <div className="space-y-2 pt-2">
                  <div className="flex justify-between text-[9px] uppercase tracking-widest text-[#9b92b5]">
                    <span>DEVLOG_COMPLETE</span>
                    <span className="text-[#ffd166]">{chapters}/10</span>
                  </div>
                  <SegmentBar value={chapters} max={10} />
                </div>
              </div>
            </Reveal>

            {project.technologies?.length ? (
              <Reveal>
                <div style={PIXEL_FRAME_STYLE} className="space-y-4 bg-[#151324] p-4 md:p-6">
                  <div className="h-2 w-full border-b-2 border-[#090811] bg-[#ff9f68]" />
                  <div className="border-b-2 border-[#2a2640] pb-2.5">
                    <h3 className="text-[10px] font-bold uppercase tracking-wider text-[#ff9f68]">
                      02 // INVENTORY
                    </h3>
                  </div>
                  <div className="flex flex-wrap gap-3">
                    {project.technologies.map((tech, i) => (
                      <span
                        key={tech}
                        className="inline-block filter drop-shadow-[3px_3px_0_#090811]"
                      >
                        <span
                          style={i % 2 === 0 ? PIXEL_BTN_ONE_CUT : PIXEL_BTN_TWO_CUT}
                          className="block border-2 border-[#3a3456] bg-[#0e0c19] px-3 py-1.5 text-xs text-[#f6efe2] transition-colors hover:border-[#ffd166]"
                        >
                          {tech}
                        </span>
                      </span>
                    ))}
                  </div>
                </div>
              </Reveal>
            ) : null}
          </aside>
        </div>

        {/* STAGE NAV */}
        {(prev || next) && (
          <nav className="mt-16 flex flex-col gap-4 sm:flex-row sm:items-stretch sm:justify-between">
            {prev ? (
              <div className="min-w-0 flex-1 transition-transform duration-150 hover:-translate-y-0.5">
                <Link
                  href={`/projects/${prev.slug}`}
                  style={PIXEL_BTN_TWO_CUT}
                  className="flex h-full items-center justify-between gap-3 border-2 border-[#3a3456] bg-transparent px-5 py-4 hover:border-[#f6efe2]"
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <span className={`${pixelFont.className} shrink-0 text-[9px] text-[#f6efe2]`}>
                      ◀
                    </span>
                    <div className="min-w-0">
                      <p className={`${pixelFont.className} text-[7px] uppercase tracking-wider text-[#9b92b5]`}>
                        PREV // STG-{String(idx).padStart(2, "0")}
                      </p>
                      <p className="mt-1 truncate text-xs font-bold uppercase text-[#f6efe2]">
                        {prev.title}
                      </p>
                    </div>
                  </div>
                  <span className="hidden shrink-0 border border-[#2a2640] bg-transparent px-2 py-1 text-[8px] uppercase text-[#b8b0cc] sm:inline">
                    {prev.engine || "ARCADE"}
                  </span>
                </Link>
              </div>
            ) : (
              <div className="hidden sm:block sm:flex-1" />
            )}

            {next ? (
              <div className="min-w-0 flex-1 transition-transform duration-150 hover:-translate-y-0.5">
                <Link
                  href={`/projects/${next.slug}`}
                  style={PIXEL_BTN_TWO_CUT}
                  className="flex h-full items-center justify-between gap-4 border-2 border-[#3a3456] bg-transparent px-5 py-4 text-right hover:border-[#f6efe2]"
                >
                  <span className="hidden shrink-0 border border-[#2a2640] bg-transparent px-2 py-1 text-[8px] uppercase text-[#b8b0cc] sm:inline">
                    {next.engine || "ARCADE"}
                  </span>
                  <div className="flex min-w-0 flex-1 items-center justify-end gap-3">
                    <div className="min-w-0">
                      <p className={`${pixelFont.className} text-[7px] uppercase tracking-wider text-[#9b92b5]`}>
                        STG-{String(idx + 2).padStart(2, "0")} // NEXT
                      </p>
                      <p className="mt-1 truncate text-xs font-bold uppercase text-[#f6efe2]">
                        {next.title}
                      </p>
                    </div>
                    <span className={`${pixelFont.className} shrink-0 text-[9px] text-[#f6efe2]`}>
                      ▶
                    </span>
                  </div>
                </Link>
              </div>
            ) : null}
          </nav>
        )}
      </main>
    </>
  );
}