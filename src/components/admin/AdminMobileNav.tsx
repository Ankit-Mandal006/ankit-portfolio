"use client";

import { useState, useEffect, useCallback, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import { usePathname } from "next/navigation";

type Props = {
  signOutAction: () => Promise<void>;
};

export default function AdminMobileNav({ signOutAction }: Props) {
  const [openPath, setOpenPath] = useState<string | null>(null);
  const pathname = usePathname();
  const mounted = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false
  );
  const open = openPath !== null && openPath === pathname;

  const close = useCallback(() => setOpenPath(null), []);
  const toggle = useCallback(
    () => setOpenPath((prev) => (prev === pathname ? null : pathname)),
    [pathname]
  );

  useEffect(() => {
    if (!open) return;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
    };
    const onResize = () => {
      if (window.innerWidth >= 768) close();
    };

    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("resize", onResize);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("resize", onResize);
    };
  }, [open, close]);

  return (
    <>
      <button
        type="button"
        onClick={toggle}
        aria-label={open ? "Close admin menu" : "Open admin menu"}
        aria-expanded={open}
        aria-controls="admin-mobile-nav-drawer"
        className="
          md:hidden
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
          cursor-pointer
        "
      >
        <span
          className={`block h-[3px] w-5 bg-[#f4c95d] transition-transform duration-200 ${
            open ? "translate-y-[8px] rotate-45" : ""
          }`}
        />
        <span
          className={`block h-[3px] w-5 bg-[#f4c95d] transition-opacity duration-150 ${
            open ? "opacity-0" : "opacity-100"
          }`}
        />
        <span
          className={`block h-[3px] w-5 bg-[#f4c95d] transition-transform duration-200 ${
            open ? "-translate-y-[8px] -rotate-45" : ""
          }`}
        />
      </button>

      {mounted &&
        open &&
        createPortal(
          <div
            id="admin-mobile-nav-drawer"
            role="dialog"
            aria-modal="true"
            aria-label="Admin navigation"
            className="md:hidden fixed inset-0 z-[120]"
          >
            <div
              onClick={close}
              className="absolute inset-0 bg-[#090811]/85"
            />
            <div className="absolute top-0 right-0 bottom-0 flex w-[min(85vw,320px)] flex-col border-l-4 border-[#f4c95d] bg-[#171321] text-[#f5eedc] font-mono shadow-[-8px_0_0_0_#090811]">
              <div className="flex items-center justify-between border-b-2 border-[#3a3456] px-5 py-4">
                <span className="text-[11px] uppercase tracking-[0.2em] text-[#f4c95d]">
                  {"// ADMIN_MENU"}
                </span>
                <button
                  type="button"
                  onClick={close}
                  aria-label="Close admin menu"
                  className="inline-flex h-11 w-11 items-center justify-center border-2 border-[#3a3456] bg-[#211d33] text-lg font-bold text-[#f5eedc] cursor-pointer"
                >
                  ✕
                </button>
              </div>

              <div className="flex flex-1 flex-col gap-3 overflow-y-auto px-5 py-6">
                <Link
                  href="/admin"
                  onClick={close}
                  className={`flex min-h-[48px] items-center justify-between border-2 px-4 py-3 text-xs uppercase tracking-widest ${
                    pathname === "/admin"
                      ? "border-[#f4c95d] bg-[#211d33] text-[#f4c95d]"
                      : "border-[#3a3456] bg-[#151324] text-[#f5eedc]"
                  }`}
                >
                  <span>&gt; DASHBOARD</span>
                  <span>→</span>
                </Link>
                <Link
                  href="/admin/new"
                  onClick={close}
                  className={`flex min-h-[48px] items-center justify-between border-2 px-4 py-3 text-xs uppercase tracking-widest ${
                    pathname === "/admin/new"
                      ? "border-[#f4c95d] bg-[#211d33] text-[#f4c95d]"
                      : "border-[#3a3456] bg-[#151324] text-[#f5eedc]"
                  }`}
                >
                  <span>&gt; NEW PROJECT</span>
                  <span>→</span>
                </Link>
                <Link
                  href="/projects"
                  target="_blank"
                  onClick={close}
                  className="flex min-h-[48px] items-center justify-between border-2 border-[#3a3456] bg-[#151324] px-4 py-3 text-xs uppercase tracking-widest text-[#b7aec4]"
                >
                  <span>&gt; VIEW LIVE</span>
                  <span>↗</span>
                </Link>

                <form action={signOutAction} className="mt-4">
                  <button
                    type="submit"
                    className="flex min-h-[48px] w-full items-center justify-center border-2 border-[#ff705e] bg-[#26121b] px-4 py-3 text-xs font-bold uppercase tracking-widest text-[#ff705e] cursor-pointer"
                  >
                    [ SIGN_OUT ]
                  </button>
                </form>
              </div>
            </div>
          </div>,
          document.body
        )}
    </>
  );
}
