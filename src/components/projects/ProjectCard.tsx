import Link from "next/link";
import Image from "next/image";
import { Press_Start_2P } from "next/font/google";

const pixelFont = Press_Start_2P({
  subsets: ["latin"],
  weight: "400",
});

type Props = {
  slug: string;
  title: string;
  description: string;
  cover?: string;
  coverPosition?: string;
  itch?: string;
  github?: string;
  engine?: string;
  featured?: boolean;
  index?: number;
};

const ACCENTS = [
  { text: "text-[#fcd34d]", bar: "bg-[#fcd34d]", dot: "bg-[#fcd34d]", btn: "bg-[#fcd34d]" },
  { text: "text-[#ff6b6b]", bar: "bg-[#ff6b6b]", dot: "bg-[#ff6b6b]", btn: "bg-[#ff6b6b]" },
  { text: "text-[#fb923c]", bar: "bg-[#fb923c]", dot: "bg-[#fb923c]", btn: "bg-[#fb923c]" },
];

function hashSlug(slug: string) {
  let h = 0;
  for (let i = 0; i < slug.length; i++) h = (h * 31 + slug.charCodeAt(i)) >>> 0;
  return h;
}

export default function ProjectCard({
  slug,
  title,
  description,
  cover,
  coverPosition = "center",
  itch,
  github,
  engine = "Unity",
  featured = false,
  index,
}: Props) {
  const n = index ?? hashSlug(slug);
  const a = ACCENTS[n % ACCENTS.length];
  const id =
    index !== undefined
      ? String(index + 1).padStart(2, "0")
      : String((n % 99) + 1).padStart(2, "0");

  return (
    <article
      className="
        group relative h-full
        drop-shadow-[6px_6px_0_#2d2850]
        transition-[transform,filter] duration-150
        hover:-translate-x-0.5 hover:-translate-y-0.5
        hover:drop-shadow-[9px_9px_0_#2d2850]
      "
    >
      {/* Border layer */}
      <div className="pixel-cut h-full bg-[#3a3560] p-[2px]">
        {/* Fill layer */}
        <div className="pixel-cut relative flex h-full flex-col bg-[#17142a] p-4">
          {/* Stretched link */}
          <Link
            href={`/projects/${slug}`}
            aria-label={`View ${title} project`}
            className="absolute inset-0 z-10"
          />

          {/* Accent bar */}
          <div className={`h-1.5 w-full ${a.bar}`} />

          {/* IMAGE */}
          <div className="relative mt-4 aspect-[16/9] w-full overflow-hidden border-2 border-[#2d2850] bg-black">
            <Image
              src={cover || "/defaults/project-cover.png"}
              alt={title}
              fill
              sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
              style={{ objectPosition: coverPosition }}
              className="object-cover transition-all duration-500 ease-out group-hover:scale-105 group-hover:brightness-50"
            />

            <span className="pointer-events-none absolute left-2 top-2 z-[5] flex items-center gap-1.5 border border-[#3a3560] bg-[#14111f]/90 px-2 py-1 font-mono text-[9px] uppercase tracking-wider text-zinc-300">
              <span className={`h-1.5 w-1.5 ${a.dot}`} />
              PRJ-{id}
            </span>

            {/* CRT overlay */}
            <div className="pointer-events-none absolute inset-0 z-[15] opacity-0 transition-opacity duration-300 group-hover:opacity-100">
              <div
                className="absolute inset-0"
                style={{
                  backgroundImage:
                    "repeating-linear-gradient(0deg, rgba(0,0,0,0.35) 0 1px, transparent 1px 3px), linear-gradient(90deg, rgba(255,0,0,0.05), rgba(0,255,0,0.02), rgba(0,0,255,0.05))",
                }}
              />
              <span className="absolute right-2 top-2 border border-[#3a3560] bg-[#14111f] px-2 py-1 font-mono text-[9px] uppercase tracking-wider text-zinc-300">
                CRT_SYNC
              </span>
            </div>

            {/* Hover buttons: desktop (>= 768px) only */}
            <div className="pointer-events-none hidden md:flex absolute inset-0 z-20 flex-wrap items-center justify-center gap-4 p-4 opacity-0 transition-opacity duration-300 group-hover:opacity-100">
              {itch && (
                <a
                  href={itch}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="pointer-events-auto drop-shadow-[3px_3px_0_#14111f] transition-transform hover:-translate-y-0.5"
                >
                  <span
                    className={`pixel-cut-sm ${pixelFont.className} block ${a.btn} px-3 py-2.5 text-[8px] uppercase leading-none text-[#14111f]`}
                  >
                    ▶ PLAY_NOW
                  </span>
                </a>
              )}
              {github && (
                <a
                  href={github}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="pointer-events-auto drop-shadow-[3px_3px_0_#14111f] transition-transform hover:-translate-y-0.5"
                >
                  <span
                    className={`pixel-cut-sm ${pixelFont.className} block bg-[#2a2550] px-3 py-2.5 text-[8px] uppercase leading-none text-[#f8f0dc]`}
                  >
                    &lt;/&gt; SOURCE
                  </span>
                </a>
              )}
            </div>
          </div>

          {/* META ROW */}
          <div className="mt-4 flex items-center justify-between border-b-2 border-[#2d2850] pb-3 font-mono">
            <span className={`text-[10px] uppercase tracking-wider ${a.text}`}>
              [SYS_REF: PRJ-{id}]
            </span>
            <span className="border border-[#3a3560] bg-[#1b1830] px-2 py-1 text-[9px] uppercase tracking-widest text-zinc-300">
              ONLINE
            </span>
          </div>

          {/* TITLE + DESCRIPTION */}
          <div className="flex flex-1 flex-col">
            <h3
              className={`mt-4 break-words text-sm sm:text-base uppercase leading-[1.7] ${pixelFont.className} ${a.text}`}
              style={{ textShadow: "3px 3px 0 #3a3560" }}
            >
              {title}
            </h3>

            <p className="mt-3 min-h-[2.5rem] line-clamp-3 font-mono text-xs leading-relaxed text-[#f8f0dc]/90">
              {description}
            </p>

            <div className="mt-3 flex flex-wrap gap-1.5 font-mono text-[9px] font-bold uppercase tracking-wider">
              <span className="border border-[#3a3560] bg-[#1b1830] px-1.5 py-0.5 text-zinc-400">
                {engine}
              </span>
              {featured && (
                <span className={`border border-current px-1.5 py-0.5 ${a.text}`}>
                  Featured
                </span>
              )}
            </div>
          </div>

          {/* MOBILE-ONLY ACTION ROW (< 768px) */}
          {(itch || github) && (
            <div className="relative z-20 mt-4 flex md:hidden flex-wrap gap-2.5 pt-3 border-t border-dashed border-[#2d2850]">
              {itch && (
                <a
                  href={itch}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`pixel-cut-sm ${pixelFont.className} flex min-h-[44px] flex-1 items-center justify-center ${a.btn} px-3 py-2 text-[8px] uppercase leading-none text-[#14111f]`}
                >
                  ▶ PLAY_NOW
                </a>
              )}
              {github && (
                <a
                  href={github}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`pixel-cut-sm ${pixelFont.className} flex min-h-[44px] flex-1 items-center justify-center bg-[#2a2550] px-3 py-2 text-[8px] uppercase leading-none text-[#f8f0dc]`}
                >
                  &lt;/&gt; SOURCE
                </a>
              )}
            </div>
          )}

          {/* FOOTER */}
          <div className="mt-5 flex items-center justify-between border-t-2 border-[#2d2850] pt-3 uppercase">
            <span className="font-mono text-[9px] normal-case text-zinc-500">
              Ankit Mandal
            </span>
            <span
              className={`inline-flex items-center gap-2 ${pixelFont.className} text-[8px] ${a.text}`}
            >
              &gt; EXECUTE_VIEW
              <span className="transition-transform duration-300 group-hover:translate-x-1">→</span>
            </span>
          </div>
        </div>
      </div>
    </article>
  );
}