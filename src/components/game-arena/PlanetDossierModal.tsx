"use client";

import { useEffect, useRef, useState } from "react";
import { X, ArrowRight, Check, ExternalLink, Gamepad2, Code2 } from "lucide-react";
import { renderPlanetPreview } from "@/lib/game-arena/sprites";
import type { PlanetBiome, Project } from "@/lib/game-arena/types";

interface PlanetDossierModalProps {
  project: Project;
  biome: PlanetBiome;
  planetSeed: number;
  color: string;
  scanned: boolean;
  isLiveProject: boolean;
  onClose: () => void;
  onNextPlanet: () => void;
  hasNextUnscanned: boolean;
}

export function PlanetDossierModal({
  project,
  biome,
  planetSeed,
  color,
  scanned,
  isLiveProject,
  onClose,
  onNextPlanet,
  hasNextUnscanned,
}: PlanetDossierModalProps) {
  const previewRef = useRef<HTMLCanvasElement>(null);
  const [failedCoverUrl, setFailedCoverUrl] = useState<string | null>(null);

  useEffect(() => {
    if (previewRef.current) {
      renderPlanetPreview(previewRef.current, biome, planetSeed);
    }
  }, [biome, planetSeed]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" || e.key.toLowerCase() === "e") {
        e.preventDefault();
        onClose();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  const showCover = Boolean(project.cover) && failedCoverUrl !== project.cover;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-[#070411]/80"
      role="dialog"
      aria-modal="true"
      aria-labelledby="planet-dossier-title"
      onClick={onClose}
    >
      <div
        className="pixel-panel animate-pixel-pop w-full max-w-lg max-h-[90dvh] sm:max-h-[88vh] overflow-y-auto p-4 sm:p-6 text-[#fff8e7]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3 pb-4 border-b-2 border-[#383052]">
          <div className="flex items-center gap-3 sm:gap-4 min-w-0 flex-1">
            <canvas
              ref={previewRef}
              width={64}
              height={64}
              className="pixelated w-14 h-14 sm:w-20 sm:h-20 border-2 border-[#383052] shrink-0 bg-[#0d0a1a]"
            />
            <div className="min-w-0 flex-1">
              <h2
                id="planet-dossier-title"
                className="sa-dossier-heading font-bold pixel-text-shadow leading-tight break-words"
                style={{ color }}
              >
                {project.title}
              </h2>
              <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] sm:text-xs text-[#b4b2cc]">
                <span>{project.engine}</span>
                {project.year && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span>{project.year}</span>
                  </>
                )}
                {project.status && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span className="text-[#ffd166]">{project.status}</span>
                  </>
                )}
              </div>
              {scanned && (
                <div className="mt-1 inline-flex items-center gap-1 text-[11px] font-bold text-[#5ce6a0]">
                  <Check className="w-3.5 h-3.5 shrink-0" /> Scanned
                </div>
              )}
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close planet dossier"
            className="pixel-btn min-w-[44px] min-h-[44px] sm:min-w-0 sm:min-h-0 flex items-center justify-center p-2 bg-[#d93654] border-2 border-[#fff8e7] text-[#fff8e7] shrink-0 cursor-pointer"
          >
            <X className="w-4 h-4 stroke-[3]" />
          </button>
        </div>

        {showCover && (
          <div className="mt-4 border-2 border-[#383052] bg-[#0d0a1a] overflow-hidden">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={project.cover}
              alt={`${project.title} cover art`}
              onError={() => setFailedCoverUrl(project.cover ?? null)}
              style={{ objectPosition: project.coverPosition || "center" }}
              className="w-full h-36 sm:h-44 object-cover block"
            />
          </div>
        )}

        <p className="mt-4 text-xs sm:text-sm leading-relaxed text-[#e8e3f5]">
          {project.description}
        </p>

        {project.highlights.length > 0 && (
          <div className="mt-4 pt-3 border-t-2 border-dashed border-[#383052]">
            <h3 className="text-[11px] uppercase tracking-wider text-[#ffd166] mb-2">
              Dossier Data
            </h3>
            <ul className="space-y-1.5 text-xs text-[#d6d0eb]">
              {project.highlights.map((item) => (
                <li key={item} className="flex items-start gap-2">
                  <span className="text-[#4deeea] shrink-0">+</span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        )}

        {project.technologies.length > 0 && (
          <div className="mt-4 pt-3 border-t-2 border-dashed border-[#383052] text-xs text-[#b4b2cc]">
            {project.technologies.join(" · ")}
          </div>
        )}

        {/* Real Portfolio Links */}
        {isLiveProject && (
          <div className="mt-4 flex flex-wrap gap-2">
            <a
              href={`/projects/${project.slug}`}
              target="_blank"
              rel="noreferrer"
              className="pixel-btn min-h-[44px] sm:min-h-0 inline-flex items-center gap-1.5 px-3.5 py-2 bg-[#ffd166] border-2 border-[#fff8e7] text-[#070411] text-[11px] font-bold cursor-pointer whitespace-nowrap"
            >
              <ExternalLink className="w-3.5 h-3.5 stroke-[2.5]" />
              Open Project Page
            </a>
            {project.itch && (
              <a
                href={project.itch}
                target="_blank"
                rel="noreferrer"
                className="pixel-btn min-h-[44px] sm:min-h-0 inline-flex items-center gap-1.5 px-3 py-2 bg-[#ff5d73] border-2 border-[#fff8e7] text-[#fff8e7] text-[11px] font-bold cursor-pointer whitespace-nowrap"
              >
                <Gamepad2 className="w-3.5 h-3.5 stroke-[2.5]" />
                Play on Itch
              </a>
            )}
            {project.github && (
              <a
                href={project.github}
                target="_blank"
                rel="noreferrer"
                className="pixel-btn min-h-[44px] sm:min-h-0 inline-flex items-center gap-1.5 px-3 py-2 bg-[#383052] border-2 border-[#b4b2cc] text-[#fff8e7] text-[11px] font-bold cursor-pointer whitespace-nowrap"
              >
                <Code2 className="w-3.5 h-3.5 stroke-[2.5]" />
                GitHub
              </a>
            )}
          </div>
        )}

        <div className="mt-5 pt-3 border-t-2 border-[#383052] flex flex-wrap gap-3 justify-end">
          <button
            type="button"
            onClick={onClose}
            className="pixel-btn min-h-[44px] sm:min-h-0 px-4 py-2.5 bg-[#383052] border-2 border-[#b4b2cc] text-[#fff8e7] text-xs font-bold cursor-pointer whitespace-nowrap"
          >
            Back to Space
          </button>
          {hasNextUnscanned && (
            <button
              type="button"
              onClick={onNextPlanet}
              className="pixel-btn min-h-[44px] sm:min-h-0 inline-flex items-center gap-2 px-4 py-2.5 bg-[#4deeea] border-2 border-[#fff8e7] text-[#070411] text-xs font-bold cursor-pointer whitespace-nowrap"
            >
              Next Planet <ArrowRight className="w-3.5 h-3.5 stroke-[3]" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
