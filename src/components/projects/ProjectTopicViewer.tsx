"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { Press_Start_2P } from "next/font/google";

const pixelFont = Press_Start_2P({ subsets: ["latin"], weight: "400" });

const FRAME: React.CSSProperties = {
  boxShadow:
    "0 -4px 0 0 #3a3456, 0 4px 0 0 #3a3456, -4px 0 0 0 #3a3456, 4px 0 0 0 #3a3456, 8px 8px 0 0 #090811",
};

const CUT: React.CSSProperties = {
  clipPath:
    "polygon(12px 0%, 100% 0%, 100% calc(100% - 10px), calc(100% - 6px) calc(100% - 10px), calc(100% - 6px) calc(100% - 4px), calc(100% - 12px) calc(100% - 4px), calc(100% - 12px) 100%, 0% 100%, 0% 10px, 6px 10px, 6px 4px, 12px 4px)",
};

type RawTopic = {
  title?: string;
  name?: string;
  content?: string;
  body?: string;
  markdown?: string;
  text?: string;
};

type Props = {
  topics: RawTopic[];
  fallbackDescription?: string;
};

const md = {
  h1: (p: any) => (
    <h1
      className={`${pixelFont.className} mb-6 mt-10 text-lg uppercase leading-relaxed text-[#ffd166] first:mt-0 sm:text-xl`}
      style={{ textShadow: "3px 3px 0 #090811" }}
      {...p}
    />
  ),
  h2: (p: any) => (
    <h2
      className={`${pixelFont.className} mb-4 mt-10 border-b-2 border-[#2a2640] pb-3 text-sm uppercase leading-relaxed text-[#ff9f68] first:mt-0`}
      {...p}
    />
  ),
  h3: (p: any) => (
    <h3
      className={`${pixelFont.className} mb-3 mt-8 text-[11px] uppercase leading-relaxed text-[#ff7a6b]`}
      {...p}
    />
  ),
  h4: (p: any) => (
    <h4 className="mb-2 mt-6 text-sm font-bold uppercase tracking-widest text-[#ffd166]" {...p} />
  ),
  p: (p: any) => <p className="my-4 text-sm leading-[1.9] text-[#f6efe2]/90" {...p} />,
  a: (p: any) => (
    <a
      className="text-[#ffd166] underline decoration-dashed underline-offset-4 hover:text-[#ff9f68]"
      target="_blank"
      rel="noopener noreferrer"
      {...p}
    />
  ),
  strong: (p: any) => <strong className="font-bold text-[#ffd166]" {...p} />,
  em: (p: any) => <em className="text-[#ff9f68]" {...p} />,
  ul: (p: any) => <ul className="my-4 space-y-2 pl-1 text-sm text-[#f6efe2]/90" {...p} />,
  ol: (p: any) => (
    <ol className="my-4 list-decimal space-y-2 pl-6 text-sm text-[#f6efe2]/90 marker:text-[#ffd166]" {...p} />
  ),
  li: (p: any) => (
    <li className="relative pl-5 leading-[1.8] before:absolute before:left-0 before:top-[0.55em] before:h-1.5 before:w-1.5 before:bg-[#ffd166] [ol_&]:pl-1 [ol_&]:before:hidden" {...p} />
  ),
  blockquote: (p: any) => (
    <blockquote
      className="my-6 border-l-4 border-[#ff9f68] bg-[#0e0c19] px-5 py-3 text-sm italic text-[#b8b0cc]"
      {...p}
    />
  ),
  hr: () => <hr className="my-8 border-0 border-t-4 border-dashed border-[#2a2640]" />,
  code: ({ inline, className, children, ...p }: any) =>
    inline || !/language-/.test(className || "") && !String(children).includes("\n") ? (
      <code className="border border-[#3a3456] bg-[#0e0c19] px-1.5 py-0.5 text-[0.85em] text-[#ffd166]" {...p}>
        {children}
      </code>
    ) : (
      <code className={`${className || ""} text-xs text-[#f6efe2]`} {...p}>
        {children}
      </code>
    ),
  pre: (p: any) => (
    <pre
      className="my-6 overflow-x-auto border-2 border-[#3a3456] bg-[#090811] p-4 text-xs leading-relaxed"
      {...p}
    />
  ),
  img: ({ alt, ...p }: any) => (
    // eslint-disable-next-line @next/next/no-img-element
    <img alt={alt || ""} className="my-6 w-full border-2 border-[#3a3456]" {...p} />
  ),
  table: (p: any) => (
    <div className="my-6 overflow-x-auto border-2 border-[#3a3456]">
      <table className="w-full text-left text-xs" {...p} />
    </div>
  ),
  th: (p: any) => (
    <th className="border-b-2 border-[#3a3456] bg-[#0e0c19] px-3 py-2 uppercase tracking-wider text-[#ffd166]" {...p} />
  ),
  td: (p: any) => <td className="border-b border-[#2a2640] px-3 py-2 text-[#f6efe2]/90" {...p} />,
};

export default function ProjectTopicViewer({ topics, fallbackDescription }: Props) {
  const chapters = useMemo(() => {
    const list = (topics || [])
      .map((t, i) => ({
        title: t.title || t.name || `Chapter ${i + 1}`,
        content: t.content || t.body || t.markdown || t.text || "",
      }))
      .filter((c) => c.content.trim());

    if (!list.length && fallbackDescription) {
      return [{ title: "Overview", content: fallbackDescription }];
    }
    return list;
  }, [topics, fallbackDescription]);

  const [active, setActive] = useState(0);
  const [visited, setVisited] = useState<Set<number>>(new Set([0]));
  const topRef = useRef<HTMLDivElement>(null);
  const first = useRef(true);

  const go = (i: number) => {
    if (i < 0 || i >= chapters.length) return;
    setActive(i);
    setVisited((v) => new Set(v).add(i));
  };

  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    topRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  }, [active]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA") return;
      if (e.key === "ArrowRight") go(active + 1);
      if (e.key === "ArrowLeft") go(active - 1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [active, chapters.length]);

  if (!chapters.length) {
    return (
      <div style={FRAME} className="bg-[#151324] p-8 text-center">
        <p className="text-xs uppercase tracking-[0.3em] text-[#9b92b5]">
          // NO_DEVLOG_FOUND //
        </p>
      </div>
    );
  }

  const current = chapters[active];
  const pct = Math.round(((active + 1) / chapters.length) * 100);

  return (
    <div ref={topRef} className="scroll-mt-28 font-mono">
      <div style={FRAME} className="bg-[#151324] p-3 md:p-6">
        <div className="mb-5 h-2 w-full border-b-2 border-[#090811] bg-[#ff9f68]" />

        {/* Header */}
        <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="text-[10px] uppercase tracking-[0.25em] text-[#ff9f68]">// DEVLOG_READER</p>
            <h2 className={`${pixelFont.className} mt-3 text-sm uppercase text-[#f6efe2] sm:text-base`}>
              Level Select
            </h2>
          </div>
          <div className="border-2 border-[#3a3456] bg-[#0e0c19] px-3 py-1.5 text-[10px] uppercase tracking-widest text-[#b8b0cc]">
            LVL <span className="text-[#ffd166]">{String(active + 1).padStart(2, "0")}</span>
            <span className="mx-1.5 text-[#3a3456]">/</span>
            {String(chapters.length).padStart(2, "0")}
          </div>
        </div>

        {/* Segmented progress */}
        <div className="mb-6 flex gap-[3px]" aria-label={`Chapter ${active + 1} of ${chapters.length}`}>
          {chapters.map((_, i) => (
            <button
              key={i}
              onClick={() => go(i)}
              aria-label={`Go to chapter ${i + 1}`}
              className={`h-3 flex-1 transition-colors ${
                i === active
                  ? "bg-[#ffd166]"
                  : visited.has(i)
                  ? "bg-[#ff9f68]/60"
                  : "border border-[#2a2640] bg-[#0e0c19] hover:bg-[#3a3456]"
              }`}
            />
          ))}
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-[220px_minmax(0,1fr)]">
          {/* Chapter list */}
          <ol className="flex gap-2 overflow-x-auto touch-pan-x pb-2 lg:block lg:space-y-2 lg:overflow-visible lg:pb-0">
            {chapters.map((c, i) => {
              const isActive = i === active;
              return (
                <li key={i} className="shrink-0 max-w-[230px] lg:max-w-none lg:shrink">
                  <button
                    onClick={() => go(i)}
                    className={`group flex min-h-[44px] w-full items-start gap-2.5 md:gap-3 border-2 px-3 py-2.5 text-left transition-colors ${
                      isActive
                        ? "border-[#ffd166] bg-[#0e0c19]"
                        : "border-[#2a2640] bg-[#0e0c19]/50 hover:border-[#3a3456]"
                    }`}
                  >
                    <span
                      className={`${pixelFont.className} mt-0.5 text-[8px] ${
                        isActive ? "text-[#ffd166]" : "text-[#9b92b5]"
                      }`}
                    >
                      {isActive ? "▶" : visited.has(i) ? "✓" : String(i + 1).padStart(2, "0")}
                    </span>
                    <span
                      className={`text-[11px] uppercase leading-snug tracking-wide ${
                        isActive ? "text-[#f6efe2]" : "text-[#b8b0cc] group-hover:text-[#f6efe2]"
                      }`}
                    >
                      {c.title}
                    </span>
                  </button>
                </li>
              );
            })}
          </ol>

          {/* Reader */}
          <article className="min-w-0 border-2 border-[#2a2640] bg-[#0e0c19] p-4 md:p-8">
            <div className="mb-6 flex flex-wrap items-center justify-between gap-2 border-b-2 border-[#2a2640] pb-4">
              <span className="text-[10px] uppercase tracking-[0.25em] text-[#ffd166]">
                // CHAPTER_{String(active + 1).padStart(2, "0")}
              </span>
              <span className="text-[10px] uppercase tracking-widest text-[#9b92b5]">{pct}% CLEARED</span>
            </div>

            <h3
              className={`${pixelFont.className} mb-8 break-words text-base uppercase leading-[1.7] text-[#ffd166] sm:text-lg`}
              style={{ textShadow: "3px 3px 0 #090811" }}
            >
              {current.title}
            </h3>

            <div key={active} className="min-w-0 break-words">
              <ReactMarkdown remarkPlugins={[remarkGfm]} components={md as any}>
                {current.content}
              </ReactMarkdown>
            </div>

            {/* Prev / Next */}
            <div className="mt-12 flex flex-wrap items-center justify-between gap-5 border-t-4 border-dashed border-[#2a2640] pt-8">
              <span
                className={`inline-block filter drop-shadow-[4px_4px_0_#090811] ${
                  active === 0 ? "opacity-30" : "transition-transform hover:-translate-y-0.5"
                }`}
              >
                <button
                  onClick={() => go(active - 1)}
                  disabled={active === 0}
                  style={CUT}
                  className={`${pixelFont.className} min-h-[44px] border-2 border-[#3a3456] bg-[#151324] px-5 py-3.5 text-[8px] uppercase text-[#f6efe2] enabled:hover:border-[#ffd166] enabled:hover:text-[#ffd166] disabled:cursor-not-allowed`}
                >
                  ◀ PREV
                </button>
              </span>

              <span className="hidden text-[10px] uppercase tracking-widest text-[#9b92b5] sm:block">
                USE ← → KEYS
              </span>

              <span
                className={`inline-block filter drop-shadow-[4px_4px_0_#090811] ${
                  active === chapters.length - 1 ? "opacity-30" : "transition-transform hover:-translate-y-0.5"
                }`}
              >
                <button
                  onClick={() => go(active + 1)}
                  disabled={active === chapters.length - 1}
                  style={CUT}
                  className={`${pixelFont.className} min-h-[44px] bg-[#ffd166] px-5 py-3.5 text-[8px] uppercase text-[#090811] enabled:hover:bg-[#ff9f68] disabled:cursor-not-allowed`}
                >
                  {active === chapters.length - 2 ? "FINAL ▶" : "NEXT ▶"}
                </button>
              </span>
            </div>

            {active === chapters.length - 1 && chapters.length > 1 && (
              <p className="mt-8 text-center text-[10px] uppercase tracking-[0.3em] text-[#ffd166] animate-pulse">
                ★ ALL CHAPTERS CLEARED ★
              </p>
            )}
          </article>
        </div>
      </div>
    </div>
  );
}