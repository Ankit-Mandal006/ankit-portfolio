import React from "react";
import Link from "next/link";
import { Press_Start_2P } from "next/font/google";
import { ArrowLeft } from "lucide-react";
import { getProjects } from "@/lib/projects";
import ProjectCard from "@/components/projects/ProjectCard";
import { PixelBanner } from "@/components/ui/PixelBanner";

const pixelFont = Press_Start_2P({
  subsets: ["latin"],
  weight: "400",
});

const PIXEL_BTN_TWO_CUT: React.CSSProperties = {
  clipPath:
    "polygon(12px 0%, 100% 0%, 100% calc(100% - 10px), calc(100% - 6px) calc(100% - 10px), calc(100% - 6px) calc(100% - 4px), calc(100% - 12px) calc(100% - 4px), calc(100% - 12px) 100%, 0% 100%, 0% 10px, 6px 10px, 6px 4px, 12px 4px)",
};

export default async function ProjectsPage() {
  const projects = await getProjects();

  return (
    <main className="relative max-w-screen-2xl mx-auto px-5 sm:px-8 xl:px-12 pt-28 md:pt-36 pb-24 text-[#f6efe2] font-mono">
      {/* Full-bleed pixel-art WebP banner at the top */}
      <PixelBanner
        src="/WebP/5.webp"
        alt="Animated projects showcase"
        objectPosition="50% 68%"
        className="mb-12"
      />

      {/* Header */}
      <section className="mb-12 flex flex-wrap items-end justify-between gap-4 border-b-4 border-[#3a3456] pb-5">
        <div className="min-w-0">
          <p className="flex items-center gap-2 text-[11px] uppercase tracking-[0.28em] text-[#ffd166]">
            <span className="inline-block h-2 w-2 bg-[#ffd166]" />
            // PORTFOLIO_INDEX //
          </p>

          <h1
            className={`${pixelFont.className} mt-3 break-words text-2xl uppercase tracking-[0.04em] text-[#f6efe2] sm:text-3xl md:text-4xl`}
          >
            Projects
          </h1>

          <p className="mt-3 max-w-3xl text-xs leading-relaxed text-[#b8b0cc] sm:text-sm">
            A collection of games, prototypes, experiments, and interactive experiences developed using Unity &amp; C#.
          </p>
        </div>

        <div className="border-2 border-[#3a3456] bg-[#151324] px-3 py-1.5 text-[10px] uppercase tracking-[0.2em] text-[#b8b0cc] shadow-[4px_4px_0_0_#090811]">
          <span>ARCHIVE: ALL</span>
          <span className="mx-2 text-[#3a3456]">|</span>
          <span className="text-[#ffd166]">
            {String(projects.length).padStart(2, "0")} UNITS
          </span>
        </div>
      </section>

      {/* Grid */}
      <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {projects.map((project, index) => (
          <ProjectCard
            key={project.slug}
            index={index}
            slug={project.slug}
            title={project.title}
            description={project.tagline}
            cover={project.cover}
            coverPosition={project.coverPosition}
            itch={project.itch}
            github={project.github}
            engine={project.engine}
            featured={project.featured}
          />
        ))}
      </div>

      {/* Return to Base */}
      <div className="mt-14 flex justify-center">
        <span className="inline-block filter drop-shadow-[6px_6px_0_#090811] transition-transform duration-150 hover:-translate-y-1">
          <Link
            href="/"
            style={PIXEL_BTN_TWO_CUT}
            className="group inline-flex items-center gap-3 border-2 border-[#3a3456] bg-[#151324] px-7 py-3.5 text-[10px] font-bold uppercase tracking-[0.2em] text-[#ffd166] hover:border-[#ffd166]"
          >
            <ArrowLeft className="h-3.5 w-3.5 transition-transform duration-150 group-hover:-translate-x-1" />
            <span className={`${pixelFont.className} text-[9px]`}>RETURN_TO_BASE</span>
          </Link>
        </span>
      </div>
    </main>
  );
}
