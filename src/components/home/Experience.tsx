import React from "react";
import { Press_Start_2P } from "next/font/google";
import {
  Briefcase,
  Calendar,
  Building2,
  ChevronRight,
  Award,
  ExternalLink,
  Terminal,
} from "lucide-react";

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

const ACCENTS = ["#ffd166", "#ff7a6b", "#ff9f68", "#f6efe2"];

// Pixel-dissolve vertical rail using stepped color stops
function PixelDissolveRail({ accent }: { accent: string }) {
  return (
    <div
      aria-hidden="true"
      className="hidden md:block absolute left-3 top-8 bottom-3 w-1 -translate-x-1/2 pointer-events-none"
      style={{
        background: `linear-gradient(180deg, ${accent} 0%, ${accent} 14%, #ff7a6b 30%, #ff9f68 48%, #5b5182 68%, #3a3456 85%, rgba(58,52,86,0) 100%)`,
      }}
    />
  );
}

export default function Experience() {
  const experiences = [
    {
      id: "jabsz-internship",
      role: "Game Developer Intern",
      company: "Jabsz Gaming Studios LLP",
      period: "AUG 2025 — DEC 2025",
      highlights: [
        "Architected core gameplay systems and built internal tooling for a Unity-based multiplayer title.",
        "Integrated Photon Fusion networking protocols for real-time state synchronization and multiplayer mechanics.",
        "Enhanced bot AI behavior logic and redesigned player-facing HUD/UI elements for improved responsiveness.",
        "Collaborated on map implementation and playtesting under strict project confidentiality standards.",
      ],
      techStack: [
        "UNITY",
        "C#",
        "PHOTON FUSION",
        "BOT AI",
        "MULTIPLAYER NETCODE",
        "UI/UX",
      ],
      certificatePath: "/certificates/jabsz-internship-certificate.pdf",
    },
  ];

  const leadAccent = ACCENTS[0];

  return (
    <section
      className="relative max-w-screen-2xl mx-auto px-0 md:px-8 xl:px-12 py-10 md:py-20 text-[#f6efe2] font-mono"
      style={{ imageRendering: "pixelated" }}
    >
      {/* Section Pixel Header */}
      <div className="mb-8 md:mb-12 flex flex-wrap items-end justify-between gap-3 md:gap-4 border-b-4 border-[#3a3456] pb-4">
        <div>
          <p className="text-[11px] uppercase tracking-[0.28em] text-[#ffd166]">
            // OPERATIONAL_HISTORY //
          </p>
          <h2
            className={`${pixelFont.className} text-xl sm:text-3xl uppercase tracking-[0.06em] text-[#f6efe2] mt-2`}
          >
            Experience
          </h2>
          <p className="text-xs sm:text-sm text-[#b8b0cc] mt-3 max-w-xl leading-relaxed">
            Operational archive of game engineering contributions, studio deployments, and verified credentials.
          </p>
        </div>

        <div className="text-[10px] uppercase tracking-[0.2em] text-[#b8b0cc] border-2 border-[#3a3456] bg-[#151324] px-3 py-1.5 shadow-[4px_4px_0_0_#090811]">
          <span>LOG: ARCHIVE</span>
          <span className="mx-2 text-[#3a3456]">|</span>
          <span className="text-[#ffd166]">VERIFIED</span>
        </div>
      </div>

      {/* Timeline Container */}
      <div className="relative">
        <PixelDissolveRail accent={leadAccent} />

        <div className="space-y-8">
          {experiences.map((exp, index) => {
            const accent = ACCENTS[index % ACCENTS.length];
            const useTwoCut = index % 2 === 1;

            return (
              <div key={exp.id} className="relative md:pl-12">
                {/* Mission Status Pixel Diamond Node */}
                <div
                  aria-hidden="true"
                  className="hidden md:flex absolute left-3 top-8 -translate-x-1/2 w-7 h-7 border-2 bg-[#151324] items-center justify-center z-10 shadow-[4px_4px_0_0_#090811] rotate-45"
                  style={{ borderColor: accent }}
                >
                  <Briefcase
                    className="w-3.5 h-3.5 -rotate-45"
                    style={{ color: accent }}
                  />
                </div>

                {/* Pixel Experience Card */}
                <article
                  style={PIXEL_FRAME_STYLE}
                  className="group relative bg-[#151324] p-4 md:p-7 transition-transform duration-150 hover:-translate-y-1"
                >
                  {/* Single-Color Pixel Top Bar */}
                  <div
                    className="h-2 mb-5 border-b-2 border-[#090811]"
                    style={{ backgroundColor: accent }}
                  />

                  {/* Telemetry Strip + Title */}
                  <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 pb-6 border-b-2 border-[#2a2640]">
                    <div className="space-y-2.5">
                      <div className="flex flex-wrap items-center gap-3">
                        <span
                          className="text-[9px] font-bold uppercase tracking-widest px-2.5 py-1 border-2 border-[#090811] text-[#090811] flex items-center gap-1.5"
                          style={{ backgroundColor: accent }}
                        >
                          <span className="w-1.5 h-1.5 bg-[#090811]" />
                          DEPLOYMENT_0{index + 1}
                        </span>
                        <span className="text-[#b8b0cc] text-xs flex items-center gap-1.5">
                          <Calendar className="w-3.5 h-3.5 text-[#ffd166]" />
                          {exp.period}
                        </span>
                      </div>

                      <h3
                        className={`${pixelFont.className} text-base sm:text-xl uppercase tracking-[0.04em] text-[#f6efe2] leading-snug`}
                      >
                        {exp.role}
                      </h3>

                      <p className="text-[#d8d1e6] text-xs sm:text-sm flex items-center gap-2">
                        <Building2 className="w-4 h-4 text-[#ff7a6b]" />
                        <span className="font-semibold">{exp.company}</span>
                      </p>
                    </div>

                    {/* Studio Badge (alternates 1-cut / 2-cut) */}
                    <span className="self-start lg:self-center inline-block filter drop-shadow-[4px_4px_0_#090811]">
                      <div
                        style={useTwoCut ? PIXEL_BTN_TWO_CUT : PIXEL_BTN_ONE_CUT}
                        className="border-2 border-[#3a3456] bg-[#0e0c19] px-4 py-2.5 text-[#ffd166] whitespace-nowrap"
                      >
                        <span className="text-[8px] font-bold block text-[#9b92b5] uppercase tracking-widest">
                          ORGANIZATION
                        </span>
                        <span className="text-xs font-bold text-[#f6efe2] flex items-center gap-1.5 mt-0.5">
                          <Terminal className="w-3.5 h-3.5 text-[#ff9f68]" />
                          GAME_STUDIO
                        </span>
                      </div>
                    </span>
                  </div>

                  {/* Card Content Grid */}
                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 md:gap-8 mt-5 md:mt-6 items-stretch">
                    {/* LEFT: Responsibilities & Tech Stack */}
                    <div className="lg:col-span-7 flex flex-col justify-between min-h-0 md:min-h-[380px]">
                      <div className="border-l-4 border-[#3a3456] pl-4">
                        <p className="text-[9px] font-bold uppercase tracking-widest text-[#ffd166] mb-3">
                          [&gt;] KEY_RESPONSIBILITIES &amp; DELIVERABLES
                        </p>

                        <ul className="space-y-2.5">
                          {exp.highlights.map((point, i) => (
                            <li
                              key={i}
                              className="flex items-start gap-2.5 text-[#e7e1f2] text-xs sm:text-sm leading-relaxed"
                            >
                              <ChevronRight
                                className="w-4 h-4 mt-0.5 shrink-0"
                                style={{ color: accent }}
                              />
                              <span>{point}</span>
                            </li>
                          ))}
                        </ul>
                      </div>

                      {/* Tech Stack Chips anchored further down with generous bottom padding */}
                      <div className="mt-6 pt-4 pb-2 md:mt-12 md:pt-5 md:pb-6 border-t-2 border-[#2a2640] flex flex-wrap gap-2 md:gap-2.5">
                        {exp.techStack.map((tech, i) => {
                          const chipCut =
                            i % 2 === 0 ? PIXEL_BTN_ONE_CUT : PIXEL_BTN_TWO_CUT;
                          return (
                            <span
                              key={i}
                              className="inline-block pb-1 filter drop-shadow-[2px_2px_0_#090811]"
                            >
                              <span
                                style={chipCut}
                                className="block border border-[#3a3456] bg-[#0e0c19] px-3 py-1.5 text-[9px] uppercase tracking-wider text-[#d8d1e6] hover:border-[#ffd166] hover:text-[#ffd166] transition-colors"
                              >
                                {tech}
                              </span>
                            </span>
                          );
                        })}
                      </div>
                    </div>

                    {/* RIGHT: Embedded Certificate Mini Window (kept intact) */}
                    <div className="lg:col-span-5">
                      <div className="relative bg-zinc-950 border border-cyan-500/40 p-3 shadow-[0_0_20px_rgba(34,211,238,0.08)] hover:border-cyan-300 transition-all duration-300 hud-clip">
                        {/* Box Bar Header */}
                        <div className="flex items-center justify-between border-b border-zinc-800 pb-2 mb-3 font-mono text-[10px]">
                          <span className="text-cyan-400 font-bold tracking-wider flex items-center gap-1.5">
                            <Award className="w-3.5 h-3.5 text-cyan-400" />
                            // ATTACHED_CERTIFICATE
                          </span>
                          <span className="text-zinc-500 text-[9px]">OFFICIAL_DOC</span>
                        </div>

                        {/* PDF View Container */}
                        <div className="relative w-full h-[220px] md:h-[250px] bg-zinc-900 border border-zinc-800 overflow-hidden group/pdf">
                          <iframe
                            src={`${exp.certificatePath}#toolbar=0&navpanes=0&scrollbar=0`}
                            title="Internship Certificate PDF"
                            className="w-full h-full border-0"
                          />
                          <div className="absolute inset-0 pointer-events-none border border-cyan-500/20 group-hover/pdf:border-cyan-400/50 transition-colors" />
                        </div>

                        {/* Mobile hint */}
                        <p className="mt-2 md:hidden text-[10px] text-[#b8b0cc]">
                          Tap below to open the full PDF on mobile.
                        </p>

                        {/* Action Button (alternating 1-cut / 2-cut) */}
                        <div className="mt-3 pt-3 border-t border-zinc-900 flex md:justify-end">
                          <span className="inline-block w-full md:w-auto filter drop-shadow-[4px_4px_0_#090811] transition-transform duration-150 hover:-translate-y-0.5">
                            <a
                              href={exp.certificatePath}
                              target="_blank"
                              rel="noopener noreferrer"
                              style={{
                                ...(useTwoCut
                                  ? PIXEL_BTN_TWO_CUT
                                  : PIXEL_BTN_ONE_CUT),
                                backgroundColor: accent,
                              }}
                              className="inline-flex min-h-[44px] md:min-h-0 w-full md:w-auto items-center justify-center gap-1.5 px-4 py-2 text-[10px] font-bold uppercase tracking-wider text-[#090811]"
                            >
                              <span>VIEW_FULL_PDF</span>
                              <ExternalLink className="w-3 h-3" />
                            </a>
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                </article>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}