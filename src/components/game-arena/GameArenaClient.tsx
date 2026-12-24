"use client";

import dynamic from "next/dynamic";
import { useRouter } from "next/navigation";
import { useCallback } from "react";
import type { ServerProject } from "@/lib/game-arena/projectMapper";

const GameArena = dynamic(() => import("@/components/game-arena/GameArena"), {
  ssr: false,
  loading: () => (
    <div className="w-full h-[100dvh] bg-[#0d0a1a] flex items-center justify-center text-[#4deeea] text-xs tracking-widest font-mono">
      LOADING SPACE ARENA...
    </div>
  ),
});

interface GameArenaClientProps {
  initialProjects: ServerProject[];
}

export default function GameArenaClient({ initialProjects }: GameArenaClientProps) {
  const router = useRouter();

  const handleClose = useCallback(() => {
    if (window.opener) {
      window.close();
      // Fallback if browser blocks script close
      setTimeout(() => router.push("/"), 100);
    } else {
      router.push("/");
    }
  }, [router]);

  return (
    <GameArena
      isOpen={true}
      onClose={handleClose}
      initialProjects={initialProjects}
    />
  );
}
