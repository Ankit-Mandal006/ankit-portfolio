import { useEffect, useRef } from "react";
import { X, ArrowRight, Check } from "lucide-react";
import { renderPlanetPreview } from "../lib/game-arena/sprites";
import type { PlanetBiome, Project } from "../lib/game-arena/types";

interface PlanetDossierModalProps {
  project: Project;
  biome: PlanetBiome;
  color: string;
  scanned: boolean;
  onClose: () => void;
  onNextPlanet: () => void;
  hasNextUnscanned: boolean;
}

export function PlanetDossierModal({
  project,
  biome,
  color,
  scanned,
  onClose,
  onNextPlanet,
  hasNextUnscanned,
}: PlanetDossierModalProps) {
  const previewRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (previewRef.current) {
      renderPlanetPreview(previewRef.current, biome, project.title.length * 13 + 7);
    }
  }, [biome, project.title]);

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

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#070411]/80"
      role="dialog"
      aria-modal="true"
      aria-labelledby="planet-dossier-title"
      onClick={onClose}
    >
      <div
        className="pixel-panel animate-pixel-pop w-full max-w-lg max-h-[88vh] overflow-y-auto p-5 sm:p-6 text-[#fff8e7]"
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
                className="text-base sm:text-xl font-bold pixel-text-shadow leading-tight break-words"
                style={{ color }}
              >
                {project.title}
              </h2>
              <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] sm:text-xs text-[#b4b2cc]">
                <span>{project.engine}</span>
                <span aria-hidden="true">·</span>
                <span>{project.year}</span>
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
            className="pixel-btn p-2 bg-[#d93654] border-2 border-[#fff8e7] text-[#fff8e7] shrink-0 cursor-pointer"
          >
            <X className="w-4 h-4 stroke-[3]" />
          </button>
        </div>

        <p className="mt-4 text-xs sm:text-sm leading-relaxed text-[#e8e3f5]">
          {project.description}
        </p>

        <div className="mt-4 pt-3 border-t-2 border-dashed border-[#383052]">
          <h3 className="text-[11px] uppercase tracking-wider text-[#ffd166] mb-2">
            Highlights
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

        <div className="mt-4 pt-3 border-t-2 border-dashed border-[#383052] text-xs text-[#b4b2cc]">
          {project.technologies.join(" · ")}
        </div>

        <div className="mt-5 flex flex-wrap gap-3 justify-end">
          <button
            type="button"
            onClick={onClose}
            className="pixel-btn px-4 py-2.5 bg-[#383052] border-2 border-[#b4b2cc] text-[#fff8e7] text-xs font-bold cursor-pointer whitespace-nowrap"
          >
            Back to Space
          </button>
          {hasNextUnscanned && (
            <button
              type="button"
              onClick={onNextPlanet}
              className="pixel-btn inline-flex items-center gap-2 px-4 py-2.5 bg-[#4deeea] border-2 border-[#fff8e7] text-[#070411] text-xs font-bold cursor-pointer whitespace-nowrap"
            >
              Next Planet <ArrowRight className="w-3.5 h-3.5 stroke-[3]" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
