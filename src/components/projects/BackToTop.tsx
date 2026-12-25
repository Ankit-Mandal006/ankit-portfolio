"use client";

import React, { useEffect, useState } from "react";
import { Press_Start_2P } from "next/font/google";

const pixelFont = Press_Start_2P({
  subsets: ["latin"],
  weight: "400",
});

// 1-corner stepped pixel cut (bottom-right notch)
const PIXEL_BTN_ONE_CUT: React.CSSProperties = {
  clipPath:
    "polygon(0% 0%, 100% 0%, 100% calc(100% - 10px), calc(100% - 6px) calc(100% - 10px), calc(100% - 6px) calc(100% - 4px), calc(100% - 12px) calc(100% - 4px), calc(100% - 12px) 100%, 0% 100%)",
};

export default function BackToTop() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const onScroll = () => setVisible(window.scrollY > 400);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  if (!visible) return null;

  return (
    <span className="fixed bottom-4 right-4 md:bottom-6 md:right-6 z-40 inline-block filter drop-shadow-[5px_5px_0_#090811] transition-transform duration-150 hover:-translate-y-1 active:translate-y-0.5">
      <button
        type="button"
        onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
        aria-label="Back to top"
        style={PIXEL_BTN_ONE_CUT}
        className="
          flex h-12 w-12 items-center justify-center
          border-2 border-[#3a3456] bg-[#ff7a6b] text-[#090811]
          hover:bg-[#ffd166] hover:border-[#090811]
          transition-colors cursor-pointer
        "
      >
        <span className={`${pixelFont.className} text-xs leading-none`}>↑</span>
      </button>
    </span>
  );
}