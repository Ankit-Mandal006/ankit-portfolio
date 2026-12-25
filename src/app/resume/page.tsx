import React from "react";
import Link from "next/link";
import { Press_Start_2P } from "next/font/google";
import { Download, ExternalLink, ArrowLeft, FileText } from "lucide-react";
import { PixelBanner } from "@/components/ui/PixelBanner";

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

export default function ResumePage() {
  const resumeUrl = "/resume.pdf";

  return (
    <main
      className="min-h-screen max-w-screen-2xl mx-auto px-4 md:px-8 xl:px-12 pt-24 md:pt-36 pb-16 md:pb-24 text-[#f6efe2] font-mono"
      style={{ imageRendering: "pixelated" }}
    >
      

      {/* Top Pixel Header */}
      <section className="mb-8 md:mb-10 flex flex-wrap items-end justify-between gap-3 md:gap-4 border-b-4 border-[#3a3456] pb-4 md:pb-5">
        <div className="min-w-0">
          <p className="text-[11px] uppercase tracking-[0.28em] text-[#ffd166] flex items-center gap-2">
            <span className="inline-block w-2 h-2 bg-[#ffd166]" />
            // DOCUMENT_VIEWER //
          </p>
          <h1
            className={`${pixelFont.className} text-2xl sm:text-3xl md:text-4xl uppercase tracking-[0.04em] mt-3 text-[#f6efe2] break-words`}
          >
            Curriculum Vitae
          </h1>
          <p className="text-[#b8b0cc] text-xs sm:text-sm mt-3 max-w-2xl leading-relaxed">
            Access telemetry, qualifications, technical proficiency, and project records.
          </p>
        </div>

        <div className="text-[10px] uppercase tracking-[0.2em] text-[#b8b0cc] border-2 border-[#3a3456] bg-[#151324] px-3 py-1.5 shadow-[4px_4px_0_0_#090811]">
          <span>DOC: CV</span>
          <span className="mx-2 text-[#3a3456]">|</span>
          <span className="text-[#ffd166]">READY</span>
        </div>
      </section>

      {/* Action Controls */}
      <div className="flex w-full md:w-auto flex-col md:flex-row flex-wrap items-stretch md:items-center gap-3 md:gap-5 text-xs">
        {/* Download Button (1-cut) */}
        <span className="inline-block w-full md:w-auto filter drop-shadow-[5px_5px_0_#090811] transition-transform duration-150 hover:-translate-y-0.5">
          <a
            href={resumeUrl}
            download="Resume.pdf"
            style={PIXEL_BTN_ONE_CUT}
            className="
              px-6
              py-3.5
              min-h-[48px]
              md:min-h-0
              bg-[#ffd166]
              text-[#090811]
              font-bold
              uppercase
              tracking-wider
              hover:bg-[#ff9f68]
              transition-colors
              flex
              items-center
              justify-center
              gap-2.5
            "
          >
            <Download className="w-4 h-4 shrink-0" />
            <span className={`${pixelFont.className} text-[9px]`}>
              DOWNLOAD_PDF
            </span>
          </a>
        </span>

        {/* View in New Tab Button (2-cut) */}
        <span className="inline-block w-full md:w-auto filter drop-shadow-[5px_5px_0_#090811] transition-transform duration-150 hover:-translate-y-0.5">
          <a
            href={resumeUrl}
            target="_blank"
            rel="noopener noreferrer"
            style={PIXEL_BTN_TWO_CUT}
            className="
              px-6
              py-3.5
              min-h-[48px]
              md:min-h-0
              bg-[#151324]
              border-2
              border-[#3a3456]
              text-[#f6efe2]
              font-bold
              uppercase
              tracking-wider
              hover:border-[#ffd166]
              hover:text-[#ffd166]
              transition-colors
              flex
              items-center
              justify-center
              gap-2.5
            "
          >
            <ExternalLink className="w-4 h-4 shrink-0" />
            <span className={`${pixelFont.className} text-[9px]`}>
              OPEN_FULLSCREEN
            </span>
          </a>
        </span>
      </div>

      {/* Embedded PDF View Window */}
      <section
        style={PIXEL_FRAME_STYLE}
        className="mt-8 md:mt-10 relative bg-[#151324] p-3 md:p-6 group transition-transform duration-150"
      >
        {/* Solid Pixel Top Accent Bar */}
        <div className="h-2 w-full mb-4 border-b-2 border-[#090811] bg-[#ffd166]" />

        <div className="flex flex-wrap items-center justify-between gap-2 px-3 py-3 border-2 border-[#2a2640] bg-[#0e0c19]">
          <span className="text-[10px] sm:text-xs text-[#ffd166] tracking-widest flex items-center gap-2 break-all">
            <FileText className="w-4 h-4 shrink-0" />
            // PREVIEW_STREAM: RESUME.PDF
          </span>
          <span className="text-[9px] text-[#b8b0cc] border border-[#3a3456] bg-[#151324] px-2 py-0.5">
            [STATUS: READY]
          </span>
        </div>

        <p className="mt-3 md:hidden text-[11px] leading-relaxed text-[#b8b0cc]">
          On mobile browsers, inline PDF preview may be limited. Use <strong className="text-[#ffd166]">OPEN_FULLSCREEN</strong> or <strong className="text-[#ffd166]">DOWNLOAD_PDF</strong> above for the best view.
        </p>

        <div className="mt-4 w-full h-[460px] md:h-[800px] bg-[#0e0c19] border-2 border-[#3a3456] overflow-hidden">
          <iframe
            src={`${resumeUrl}#toolbar=0`}
            title="Resume PDF"
            className="w-full h-full border-0"
          />
        </div>
      </section>

      {/* Return to Base */}
      <div className="mt-14 flex justify-center">
        <span className="inline-block filter drop-shadow-[6px_6px_0_#090811] transition-transform duration-150 hover:-translate-y-1">
          <Link
            href="/"
            style={PIXEL_BTN_TWO_CUT}
            className="
              group
              inline-flex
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
            <ArrowLeft className="w-3.5 h-3.5 transition-transform duration-150 group-hover:-translate-x-1" />
            <span className={`${pixelFont.className} text-[9px]`}>
              RETURN_TO_BASE
            </span>
          </Link>
        </span>
      </div>
    </main>
  );
}
