import type { Metadata } from "next";
import { getProjects } from "@/lib/projects";
import type { ServerProject } from "@/lib/game-arena/projectMapper";
import GameArenaClient from "@/components/game-arena/GameArenaClient";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Space Arena — Ankit Mandal",
  description:
    "Explore Ankit Mandal's games as planets in a retro pixel-art cosmic arena shooter.",
};

export default async function GameArenaPage() {
  let initialProjects: ServerProject[] = [];

  try {
    const projects = await getProjects();
    initialProjects = projects.map((project) => ({
      id: project.id,
      slug: project.slug,
      title: project.title,
      tagline: project.tagline || project.description || "",
      description: project.description || project.tagline || "",
      engine: project.engine || "Game Engine",
      role: project.role || "Developer",
      duration: project.duration || "",
      technologies: project.technologies || ["Unity", "C#"],
      itch: project.itch || "",
      github: project.github || "",
      cover: project.cover || "",
      coverPosition: project.coverPosition || "center",
      featured: Boolean(project.featured),
    }));
  } catch (error) {
    console.error("Failed to load games for Space Arena:", error);
    initialProjects = [];
  }

  return (
    <main className="w-full h-[100dvh] bg-[#0d0a1a] m-0 p-0 overflow-hidden">
      <GameArenaClient initialProjects={initialProjects} />
    </main>
  );
}
