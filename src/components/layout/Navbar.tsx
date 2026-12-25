"use client";

import { useState, useEffect, useCallback, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";

const NAV_LINKS = [
  { href: "/", label: "> HOME", isMatch: (p: string | null) => p === "/" },
  {
    href: "/projects",
    label: "> PROJECTS",
    isMatch: (p: string | null) => Boolean(p?.startsWith("/projects")),
  },
  {
    href: "/resume",
    label: "> RESUME",
    isMatch: (p: string | null) => p === "/resume",
  },
  { href: "/#contact", label: "// CONTACT", isMatch: () => false, accent: true },
];

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [openPath, setOpenPath] = useState<string | null>(null);
  const pathname = usePathname();
  const mounted = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false
  );
  const menuOpen = openPath !== null && openPath === pathname;

  const closeMenu = useCallback(() => setOpenPath(null), []);
  const toggleMenu = useCallback(
    () => setOpenPath((prev) => (prev === pathname ? null : pathname)),
    [pathname]
  );

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 50);
    };
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // Body scroll lock, Escape key, and desktop resize auto-close
  useEffect(() => {
    if (!menuOpen) return;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeMenu();
    };

    const handleResize = () => {
      if (window.innerWidth >= 768) closeMenu();
    };

    window.addEventListener("keydown", handleKeyDown);
    window.addEventListener("resize", handleResize);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("resize", handleResize);
    };
  }, [menuOpen, closeMenu]);

  return (
    <>
      <nav
        className={`
          fixed
          top-0
          left-0
          right-0
          z-50
          transition-all
          duration-300
          backdrop-blur-md
          ${
            scrolled
              ? "bg-zinc-950/95 border-b border-cyan-500/20 shadow-[0_4px_20px_rgba(34,211,238,0.08)] py-2.5 md:py-3"
              : "bg-zinc-950/70 border-b border-zinc-900 py-3 md:py-4"
          }
        `}
      >
        <div
          className="
            max-w-7xl
            mx-auto
            px-4
            md:px-8
            flex
            items-center
            justify-between
            gap-3
          "
        >
          {/* Brand / Logo */}
          <Link
            href="/"
            className="
              group
              flex
              items-center
              gap-2
              min-w-0
              min-h-[44px]
              md:min-h-0
              font-mono
              font-black
              text-base
              md:text-xl
              tracking-wider
              text-white
              hover:text-cyan-400
              transition-colors
            "
          >
            <span className="relative flex h-2 w-2 shrink-0">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
            </span>
            <span className="navbar-brand-name truncate">ANKIT MANDAL</span>
            <span className="hidden md:inline text-cyan-400 font-mono text-xs opacity-70 group-hover:opacity-100 transition-opacity">
              {"// ONLINE"}
            </span>
          </Link>

          {/* Desktop Navigation Links (unchanged >= 768px) */}
          <div className="hidden md:flex items-center gap-4 sm:gap-6 font-mono text-[10px] sm:text-xs uppercase tracking-widest">
            <Link
              href="/projects"
              className={`
                relative
                px-3
                py-1.5
                transition-all
                duration-200
                hud-clip-sm
                border
                ${
                  pathname === "/projects"
                    ? "text-cyan-300 bg-cyan-950/20 border-cyan-500/40 shadow-[0_0_10px_rgba(34,211,238,0.15)]"
                    : "text-zinc-400 hover:text-cyan-300 hover:bg-zinc-900 border-transparent hover:border-cyan-500/30"
                }
              `}
            >
              &gt; PROJECTS
            </Link>

            <Link
              href="/resume"
              className={`
                relative
                px-3
                py-1.5
                transition-all
                duration-200
                hud-clip-sm
                border
                ${
                  pathname === "/resume"
                    ? "text-cyan-300 bg-cyan-950/20 border-cyan-500/40 shadow-[0_0_10px_rgba(34,211,238,0.15)]"
                    : "text-zinc-400 hover:text-cyan-300 hover:bg-zinc-900 border-transparent hover:border-cyan-500/30"
                }
              `}
            >
              &gt; RESUME
            </Link>

            <Link
              href="/#contact"
              className="
                px-3.5
                py-1.5
                bg-cyan-500/10
                text-cyan-400
                border
                border-cyan-500/45
                hover:bg-cyan-400
                hover:text-black
                hover:shadow-[0_0_15px_rgba(34,211,238,0.4)]
                font-bold
                transition-all
                duration-200
                hud-clip-sm
              "
            >
              {"// CONTACT"}
            </Link>
          </div>

          {/* Mobile-only 3-Dash Hamburger Button (< 768px) */}
          <button
            type="button"
            onClick={toggleMenu}
            aria-label={menuOpen ? "Close navigation menu" : "Open navigation menu"}
            aria-expanded={menuOpen}
            aria-controls="mobile-nav-drawer"
            className="
              md:hidden
              relative
              inline-flex
              h-11
              w-11
              shrink-0
              flex-col
              items-center
              justify-center
              gap-[5px]
              border-2
              border-[#f4c95d]
              bg-[#211d33]
              text-[#f5eedc]
              shadow-[3px_3px_0_0_#0d0a14]
              active:translate-y-0.5
              cursor-pointer
            "
          >
            <span
              className={`block h-[3px] w-5 bg-[#f4c95d] transition-transform duration-200 ${
                menuOpen ? "translate-y-[8px] rotate-45" : ""
              }`}
            />
            <span
              className={`block h-[3px] w-5 bg-[#f4c95d] transition-opacity duration-150 ${
                menuOpen ? "opacity-0" : "opacity-100"
              }`}
            />
            <span
              className={`block h-[3px] w-5 bg-[#f4c95d] transition-transform duration-200 ${
                menuOpen ? "-translate-y-[8px] -rotate-45" : ""
              }`}
            />
          </button>
        </div>
      </nav>

      {/* Mobile Navigation Drawer Portal (< 768px) */}
      {mounted &&
        createPortal(
          <AnimatePresence>
            {menuOpen && (
              <div
                id="mobile-nav-drawer"
                role="dialog"
                aria-modal="true"
                aria-label="Mobile navigation"
                className="md:hidden fixed inset-0 z-[120]"
              >
                {/* Backdrop */}
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.18 }}
                  onClick={closeMenu}
                  className="absolute inset-0 bg-[#090811]/85"
                />

                {/* Slide-out Panel */}
                <motion.div
                  initial={{ x: "100%" }}
                  animate={{ x: 0 }}
                  exit={{ x: "100%" }}
                  transition={{ duration: 0.22, ease: "easeOut" }}
                  className="
                    absolute
                    top-0
                    right-0
                    bottom-0
                    flex
                    w-[min(85vw,320px)]
                    flex-col
                    border-l-4
                    border-[#f4c95d]
                    bg-[#171321]
                    text-[#f5eedc]
                    font-mono
                    shadow-[-8px_0_0_0_#090811]
                  "
                >
                  {/* Drawer Header */}
                  <div className="flex items-center justify-between border-b-2 border-[#3a3456] px-5 py-4">
                    <div className="flex items-center gap-2 text-[11px] uppercase tracking-[0.2em] text-[#f4c95d]">
                      <span className="h-2 w-2 bg-[#f4c95d]" />
                      <span>{"// MENU"}</span>
                    </div>

                    <button
                      type="button"
                      onClick={closeMenu}
                      aria-label="Close navigation menu"
                      className="
                        inline-flex
                        h-11
                        w-11
                        items-center
                        justify-center
                        border-2
                        border-[#3a3456]
                        bg-[#211d33]
                        text-lg
                        font-bold
                        text-[#f5eedc]
                        active:border-[#f4c95d]
                        cursor-pointer
                      "
                    >
                      ✕
                    </button>
                  </div>

                  {/* Links */}
                  <div className="flex flex-1 flex-col gap-3 overflow-y-auto px-5 py-6">
                    {NAV_LINKS.map((item) => {
                      const active = item.isMatch(pathname);
                      return (
                        <Link
                          key={item.href}
                          href={item.href}
                          onClick={closeMenu}
                          className={`
                            flex
                            min-h-[48px]
                            items-center
                            justify-between
                            border-2
                            px-4
                            py-3
                            text-xs
                            uppercase
                            tracking-widest
                            transition-colors
                            shadow-[4px_4px_0_0_#090811]
                            ${
                              item.accent
                                ? "border-[#f4c95d] bg-[#f4c95d]/15 font-bold text-[#f4c95d]"
                                : active
                                ? "border-[#f4c95d] bg-[#211d33] text-[#f4c95d]"
                                : "border-[#3a3456] bg-[#151324] text-[#f5eedc] active:border-[#f4c95d]"
                            }
                          `}
                        >
                          <span>{item.label}</span>
                          <span className="text-[#f4c95d]">{active ? "●" : "→"}</span>
                        </Link>
                      );
                    })}
                  </div>

                  {/* Drawer Footer */}
                  <div className="border-t-2 border-[#3a3456] px-5 py-4 text-[10px] uppercase tracking-widest text-[#b7aec4]">
                    <div className="flex items-center gap-2 text-[#f4c95d]">
                      <span className="h-2 w-2 bg-[#f4c95d] animate-pulse" />
                      <span>ANKIT MANDAL // ONLINE</span>
                    </div>
                  </div>
                </motion.div>
              </div>
            )}
          </AnimatePresence>,
          document.body
        )}
    </>
  );
}
