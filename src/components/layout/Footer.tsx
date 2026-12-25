"use client";

import React, { useState } from "react";
import { Press_Start_2P } from "next/font/google";
import { sendContactEmail } from "@/app/contact/actions";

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

const PIXEL_HATCH_BG: React.CSSProperties = {
  backgroundImage: `repeating-linear-gradient(
    45deg,
    rgba(58, 52, 86, 0.24) 0px,
    rgba(58, 52, 86, 0.24) 2px,
    transparent 2px,
    transparent 12px
  )`,
};

export default function Footer() {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [status, setStatus] = useState<{
    success?: boolean;
    error?: string;
  } | null>(null);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setIsSubmitting(true);
    setStatus(null);

    const formData = new FormData(e.currentTarget);
    const result = await sendContactEmail(formData);

    setIsSubmitting(false);

    if (result.success) {
      setStatus({ success: true });
      (e.target as HTMLFormElement).reset();
    } else {
      setStatus({ error: result.error || "Something went wrong." });
    }
  }

  return (
    <footer
      id="contact"
      className="relative border-t-4 border-[#3a3456] mt-16 md:mt-32 scroll-mt-24 bg-[#171625] text-[#f6efe2] font-mono overflow-hidden"
      style={{ imageRendering: "pixelated" }}
    >
      {/* Single-hatching background layer */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-90"
        style={PIXEL_HATCH_BG}
      />

      <div className="relative z-10 max-w-screen-2xl mx-auto px-4 md:px-8 xl:px-12 py-12 md:py-20">
        {/* ========================================== */}
        {/* GAMIFIED CONTACT SECTION                   */}
        {/* ========================================== */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 md:gap-10 pb-12 md:pb-16 border-b-4 border-[#3a3456]">
          {/* LEFT COLUMN: Tactical Header & Status Info */}
          <div className="lg:col-span-5 flex flex-col justify-between gap-8">
            <div>
              <span className="inline-block filter drop-shadow-[3px_3px_0_#090811] mb-5">
                <span
                  style={PIXEL_BTN_ONE_CUT}
                  className="inline-flex items-center gap-2 px-3.5 py-1.5 bg-[#151324] border-2 border-[#3a3456] text-[#ffd166] text-[10px] uppercase tracking-[0.22em]"
                >
                  <span className="w-2 h-2 bg-[#ffd166] animate-pulse" />
                  // INITIATE_COMMS //
                </span>
              </span>

              <h2
                className={`${pixelFont.className} text-2xl sm:text-4xl uppercase tracking-[0.05em] leading-snug text-[#f6efe2]`}
              >
                Let’s Work <br />
                <span className="text-[#ffd166]">Together</span>
              </h2>

              <p className="text-[#b8b0cc] text-xs sm:text-sm mt-4 leading-relaxed max-w-md">
                Have a project in mind, engine mechanics to solve, or collaboration inquiries? Send a direct transmission below.
              </p>
            </div>

            {/* Tactical Info Cards */}
            <div className="space-y-4">
              <div
                style={PIXEL_BTN_ONE_CUT}
                className="p-4 bg-[#151324] border-2 border-[#3a3456] shadow-[4px_4px_0_0_#090811] space-y-1.5 text-xs"
              >
                <div className="text-[#9b92b5] text-[10px]">
                  // OPERATIONAL_STATUS
                </div>
                <div className="text-[#ffd166] font-bold flex items-center gap-2">
                  <span className="w-2 h-2 bg-[#ff9f68]" />
                  AVAILABLE FOR PROJECTS &amp; ROLES
                </div>
              </div>

              <div
                style={PIXEL_BTN_TWO_CUT}
                className="p-4 bg-[#151324] border-2 border-[#3a3456] shadow-[4px_4px_0_0_#090811] space-y-1.5 text-xs"
              >
                <div className="text-[#9b92b5] text-[10px]">// DIRECT_EMAIL</div>
                <a
                  href="mailto:mandal.ankit190506@gmail.com"
                  className="text-[#f6efe2] hover:text-[#ffd166] transition-colors block text-xs sm:text-sm font-bold break-all"
                >
                  mandal.ankit190506@gmail.com
                </a>
              </div>
            </div>
          </div>

          {/* RIGHT COLUMN: Contact Form */}
          <div className="lg:col-span-7">
            <div
              style={PIXEL_FRAME_STYLE}
              className="relative bg-[#151324] p-4 md:p-8"
            >
              {/* Solid Pixel Top Bar */}
              <div className="h-2 mb-5 border-b-2 border-[#090811] bg-[#ffd166]" />

              {/* Tactical Corner Indicators */}
              <div className="flex items-center justify-between text-[10px] text-[#9b92b5] mb-5 pb-2 border-b-2 border-[#2a2640]">
                <span>┌ SEC_01 // COMMS_UPLINK</span>
                <span className="text-[#ffd166]">SYS_READY ┐</span>
              </div>

              {status?.success ? (
                <div
                  style={PIXEL_BTN_ONE_CUT}
                  className="p-6 bg-[#0e0c19] border-2 border-[#ffd166] text-[#ffd166] text-xs space-y-3"
                >
                  <div className="font-bold tracking-widest text-sm flex items-center gap-2">
                    <span>[SYS_OK]</span>
                    <span>:: TRANSMISSION_DISPATCHED</span>
                  </div>
                  <p className="text-[#e7e1f2] text-xs sm:text-sm leading-relaxed">
                    Message received! A confirmation copy has been sent to your inbox.
                  </p>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-5">
                  {status?.error && (
                    <div
                      style={PIXEL_BTN_ONE_CUT}
                      className="p-4 bg-[#26121b] border-2 border-[#ff7a6b] text-[#ff7a6b] text-xs"
                    >
                      <span className="font-bold mr-2">[SYS_ERR]</span>
                      <span>{status.error}</span>
                    </div>
                  )}

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                    <div className="relative group/field">
                      <label className="text-xs uppercase tracking-wider text-[#ffd166] mb-2 flex justify-between">
                        <span>&gt; SENDER_NAME</span>
                        <span className="text-[9px] text-[#9b92b5] opacity-0 group-focus-within/field:opacity-100 transition-opacity">
                          // READY
                        </span>
                      </label>
                      <input
                        type="text"
                        name="name"
                        required
                        placeholder="Your Name"
                        style={PIXEL_BTN_ONE_CUT}
                        className="w-full min-h-[44px] px-4 py-3 bg-[#0e0c19] border-2 border-[#3a3456] text-[#f6efe2] placeholder-[#6f678a] text-base md:text-sm focus:outline-none focus:border-[#ffd166] transition-colors"
                      />
                    </div>

                    <div className="relative group/field">
                      <label className="text-xs uppercase tracking-wider text-[#ffd166] mb-2 flex justify-between">
                        <span>&gt; CONTACT_EMAIL</span>
                        <span className="text-[9px] text-[#9b92b5] opacity-0 group-focus-within/field:opacity-100 transition-opacity">
                          // VERIFYING
                        </span>
                      </label>
                      <input
                        type="email"
                        name="email"
                        required
                        placeholder="you@example.com"
                        style={PIXEL_BTN_TWO_CUT}
                        className="w-full min-h-[44px] px-4 py-3 bg-[#0e0c19] border-2 border-[#3a3456] text-[#f6efe2] placeholder-[#6f678a] text-base md:text-sm focus:outline-none focus:border-[#ffd166] transition-colors"
                      />
                    </div>
                  </div>

                  <div className="relative group/field">
                    <label className="text-xs uppercase tracking-wider text-[#ffd166] mb-2 flex justify-between">
                      <span>&gt; TRANSMISSION_PAYLOAD</span>
                      <span className="text-[9px] text-[#9b92b5] opacity-0 group-focus-within/field:opacity-100 transition-opacity">
                        // COMPILING_PAYLOAD
                      </span>
                    </label>
                    <textarea
                      name="message"
                      required
                      rows={5}
                      placeholder="Tell me about your project, mechanics, or inquiry..."
                      style={PIXEL_BTN_ONE_CUT}
                      className="w-full px-4 py-3 bg-[#0e0c19] border-2 border-[#3a3456] text-[#f6efe2] placeholder-[#6f678a] text-base md:text-sm focus:outline-none focus:border-[#ffd166] transition-colors resize-none"
                    />
                  </div>

                  <span className="inline-block w-full md:w-auto filter drop-shadow-[5px_5px_0_#090811] transition-transform duration-150 hover:-translate-y-0.5">
                    <button
                      type="submit"
                      disabled={isSubmitting}
                      style={PIXEL_BTN_TWO_CUT}
                      className="group flex min-h-[48px] items-center justify-center gap-3 w-full md:w-auto px-8 py-3.5 bg-[#ffd166] text-[#090811] text-xs font-bold uppercase tracking-wider hover:bg-[#ff9f68] active:translate-y-0.5 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer transition-colors"
                    >
                      {isSubmitting ? (
                        <span className="flex items-center gap-2">
                          <span className="animate-pulse">
                            TRANSMITTING OVER LINK...
                          </span>
                        </span>
                      ) : (
                        <>
                          <span>&gt; DISPATCH_MESSAGE</span>
                          <span className="transition-transform duration-150 group-hover:translate-x-1">
                            →
                          </span>
                        </>
                      )}
                    </button>
                  </span>
                </form>
              )}
            </div>
          </div>
        </div>

        {/* ========================================== */}
        {/* FOOTER BOTTOM SECTION                      */}
        {/* ========================================== */}
        <div
          style={PIXEL_FRAME_STYLE}
          className="relative mt-8 md:mt-12 px-4 md:px-8 py-5 md:py-6 bg-[#151324] flex flex-col sm:flex-row items-center justify-between gap-4"
        >
          <div className="text-center sm:text-left">
            <h3
              className={`${pixelFont.className} text-sm sm:text-base text-[#f6efe2] uppercase tracking-[0.06em]`}
            >
              ANKIT MANDAL
            </h3>
            <p className="text-[#ffd166] text-[10px] uppercase tracking-widest mt-2">
              // UNITY_DEVELOPER :: GAME_DESIGNER //
            </p>
          </div>

          <p className="text-[#9b92b5] text-[10px] uppercase tracking-widest text-center sm:text-right">
            © {new Date().getFullYear()} ANKIT MANDAL. ALL RIGHTS RESERVED.
          </p>
        </div>
      </div>
    </footer>
  );
}