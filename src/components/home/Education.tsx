import React from "react";
import { Press_Start_2P } from "next/font/google";
import { GraduationCap, Award, Calendar, MapPin } from "lucide-react";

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

function PixelDissolveRail({ accent }: { accent: string }) {
  return (
    <div
      aria-hidden="true"
      className="hidden md:block absolute left-3 top-8 bottom-3 w-1 -translate-x-1/2 pointer-events-none"
      style={{
        background: `linear-gradient(180deg, ${accent} 0%, ${accent} 18%, #ff7a6b 38%, #ff9f68 58%, #5b5182 78%, #3a3456 92%, rgba(58,52,86,0) 100%)`,
      }}
    />
  );
}

export default function Education() {
  const entries = [
    {
      id: "srmist",
      mission: "MISSION_01 // IN_PROGRESS",
      period: "2024 — EXPECTED MAY 2028",
      institution: "SRM Institute of Science and Technology",
      location: "SRMIST • Kattankulathur, Chennai",
      badgeLabel: "CURRENT_GRADE",
      badgeValue: "CGPA: 9.30 / 10",
      qualification: "B.Tech in Computer Science Engineering",
      detail:
        "Specialization in Gaming Technology (FSMs, Render pipelines, Vectors, Custom physics Engines)",
      accent: "#ffd166",
      useTwoCut: false,
      icon: GraduationCap,
    },
    {
      id: "tagore-academy",
      mission: "MISSION_COMPLETED",
      period: "MARCH 2024",
      institution: "Tagore Academy",
      location: "ISC Board • Science Stream",
      badgeLabel: "FINAL_SCORE",
      badgeValue: "84% Aggregate",
      qualification: "Indian School Certificate (ISC)",
      detail: "High School Matriculation",
      accent: "#ff7a6b",
      useTwoCut: true,
      icon: Award,
    },
  ];

  return (
    <section
      className="relative max-w-screen-2xl mx-auto px-0 md:px-8 xl:px-12 py-10 md:py-20 text-[#f6efe2] font-mono"
      style={{ imageRendering: "pixelated" }}
    >
      {/* Section Pixel Header */}
      <div className="mb-8 md:mb-12 flex flex-wrap items-end justify-between gap-3 md:gap-4 border-b-4 border-[#3a3456] pb-4">
        <div>
          <p className="text-[11px] uppercase tracking-[0.28em] text-[#ffd166]">
            // CAMPAIGN_HISTORY //
          </p>
          <h2
            className={`${pixelFont.className} text-xl sm:text-3xl uppercase tracking-[0.06em] text-[#f6efe2] mt-2`}
          >
            Education
          </h2>
          <p className="text-xs sm:text-sm text-[#b8b0cc] mt-3 max-w-xl leading-relaxed">
            Operational archive of structural training and computer science specializations.
          </p>
        </div>

        <div className="text-[10px] uppercase tracking-[0.2em] text-[#b8b0cc] border-2 border-[#3a3456] bg-[#151324] px-3 py-1.5 shadow-[4px_4px_0_0_#090811]">
          <span>LOG: CAMPAIGN</span>
          <span className="mx-2 text-[#3a3456]">|</span>
          <span className="text-[#ffd166]">02 ENTRIES</span>
        </div>
      </div>

      {/* Timeline Container */}
      <div className="relative">
        <PixelDissolveRail accent="#ffd166" />

        <div className="space-y-8">
          {entries.map((entry) => {
            const Icon = entry.icon;

            return (
              <div key={entry.id} className="relative md:pl-12">
                {/* Mission Status Pixel Diamond Node */}
                <div
                  aria-hidden="true"
                  className="hidden md:flex absolute left-3 top-8 -translate-x-1/2 w-7 h-7 border-2 bg-[#151324] items-center justify-center z-10 shadow-[4px_4px_0_0_#090811] rotate-45"
                  style={{ borderColor: entry.accent }}
                >
                  <Icon
                    className="w-3.5 h-3.5 -rotate-45"
                    style={{ color: entry.accent }}
                  />
                </div>

                {/* Pixel Card */}
                <article
                  style={PIXEL_FRAME_STYLE}
                  className="group relative bg-[#151324] p-4 md:p-7 transition-transform duration-150 hover:-translate-y-1"
                >
                  {/* Single-Color Pixel Top Bar */}
                  <div
                    className="h-2 mb-5 border-b-2 border-[#090811]"
                    style={{ backgroundColor: entry.accent }}
                  />

                  <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
                    <div className="space-y-2.5">
                      <div className="flex flex-wrap items-center gap-3">
                        <span className="inline-block filter drop-shadow-[2px_2px_0_#090811]">
                          <span
                            style={{
                              ...PIXEL_BTN_ONE_CUT,
                              backgroundColor: entry.accent,
                            }}
                            className="text-[9px] font-bold uppercase tracking-widest px-3 py-1 text-[#090811] flex items-center gap-1.5"
                          >
                            <span className="w-1.5 h-1.5 bg-[#090811]" />
                            {entry.mission}
                          </span>
                        </span>
                        <span className="text-[#b8b0cc] text-xs flex items-center gap-1.5">
                          <Calendar className="w-3.5 h-3.5 text-[#ffd166]" />
                          {entry.period}
                        </span>
                      </div>

                      <h3
                        className={`${pixelFont.className} text-base sm:text-xl uppercase tracking-[0.04em] text-[#f6efe2] leading-snug`}
                      >
                        {entry.institution}
                      </h3>

                      <p className="text-[#d8d1e6] text-xs sm:text-sm flex items-center gap-2">
                        <MapPin className="w-4 h-4 text-[#ff7a6b]" />
                        <span>{entry.location}</span>
                      </p>
                    </div>

                    {/* Score / CGPA Badge (alternates 1-cut / 2-cut) */}
                    <span className="self-start lg:self-center inline-block filter drop-shadow-[4px_4px_0_#090811]">
                      <div
                        style={
                          entry.useTwoCut ? PIXEL_BTN_TWO_CUT : PIXEL_BTN_ONE_CUT
                        }
                        className="border-2 border-[#3a3456] bg-[#0e0c19] px-4 py-2.5 whitespace-normal md:whitespace-nowrap"
                      >
                        <span className="text-[8px] font-bold block text-[#9b92b5] uppercase tracking-widest">
                          {entry.badgeLabel}
                        </span>
                        <span
                          className="text-sm sm:text-base font-extrabold block mt-0.5"
                          style={{ color: entry.accent }}
                        >
                          {entry.badgeValue}
                        </span>
                      </div>
                    </span>
                  </div>

                  {/* Qualification Details */}
                  <div className="mt-6 pt-5 pb-2 border-t-2 border-[#2a2640] border-l-4 border-l-[#3a3456] pl-4">
                    <p className="text-[9px] font-bold uppercase tracking-widest text-[#ffd166]">
                      [&gt;] QUALIFICATION SLOT
                    </p>
                    <h4 className="text-sm sm:text-base font-bold mt-1.5 text-[#f6efe2]">
                      {entry.qualification}
                    </h4>
                    <p
                      className="text-xs sm:text-sm mt-1"
                      style={{ color: entry.accent }}
                    >
                      » {entry.detail}
                    </p>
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