import { getProject } from "@/lib/projects";
import { updateProject } from "../../actions";
import Link from "next/link";
import EditProjectForm from "@/components/admin/EditProjectForm";
import { createClient } from "@supabase/supabase-js";

// Prevent Next.js from attempting static page generation during build time
export const dynamic = "force-dynamic";

// Initialize client safely with fallbacks so module evaluation never throws during build time
const supabaseUrl =
  process.env.NEXT_PUBLIC_SUPABASE_URL || "https://placeholder.supabase.co";
const supabaseKey =
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "placeholder-key";

const supabase = createClient(supabaseUrl, supabaseKey);

/**
 * Helper to fetch all uploaded media files from Supabase storage
 */
async function fetchExistingMedia(bucketName = "project-media"): Promise<string[]> {
  try {
    const { data, error } = await supabase.storage.from(bucketName).list("", {
      limit: 100,
      sortBy: { column: "created_at", order: "desc" },
    });

    if (error || !data) return [];

    return data
      .filter((file) => file.name !== ".emptyFolderPlaceholder")
      .map((file) => {
        const { data: publicUrlData } = supabase.storage
          .from(bucketName)
          .getPublicUrl(file.name);
        return publicUrlData.publicUrl;
      });
  } catch (err) {
    console.error("Failed to load existing media:", err);
    return [];
  }
}

export default async function EditProjectPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;

  // Fetch project data and storage assets in parallel
  const [project, existingMedia] = await Promise.all([
    getProject(slug),
    fetchExistingMedia(),
  ]);

  if (!project) {
    return (
      <main className="max-w-5xl mx-auto px-4 md:px-8 pt-8 md:pt-12 pb-16 md:pb-32">
        <div className="relative bg-zinc-950 border border-red-500/30 p-6 md:p-12 text-center hud-clip">
          <div className="absolute top-0 left-0 right-4 h-[2px] bg-gradient-to-r from-red-500 to-transparent" />
          <p className="text-red-400 font-mono text-xs uppercase tracking-[0.3em] mb-3">
            // ERROR_404: PROJECT_NOT_FOUND //
          </p>
          <h1 className="text-4xl font-black text-white">Not Found</h1>
          <Link
            href="/admin"
            className="mt-8 inline-flex items-center gap-2 font-mono text-xs uppercase tracking-widest text-cyan-400 border border-cyan-500/40 bg-cyan-950/60 px-5 py-2.5 hud-clip-sm hover:bg-cyan-900/50 transition-colors"
          >
            ← Return to Dashboard
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="max-w-5xl mx-auto px-4 md:px-8 pt-8 md:pt-12 pb-16 md:pb-32">
      {/* Header */}
      <div className="relative border-l-2 border-cyan-400 pl-4 md:pl-5 mb-8 md:mb-10">
        <Link
          href="/admin"
          className="inline-flex min-h-[44px] md:min-h-0 items-center gap-2 font-mono text-xs uppercase tracking-widest text-zinc-500 hover:text-cyan-400 transition-colors mb-2 md:mb-3"
        >
          ← [ BACK_TO_DASHBOARD ]
        </Link>
        <p className="text-cyan-400 font-mono text-xs uppercase tracking-[0.2em] md:tracking-[0.3em] mb-1">
          // ADMIN :: EDIT //
        </p>
        <h1 className="text-2xl md:text-5xl font-black tracking-tight text-white break-words">
          {project.title}
        </h1>
        <p className="text-zinc-500 font-mono text-xs md:text-sm mt-1 break-all">
          Slug: <span className="text-cyan-500">{project.slug}</span>
        </p>
      </div>

      {/* Form card */}
      <div className="relative bg-zinc-950 border border-zinc-800 p-4 md:p-10 hud-clip">
        <div className="absolute top-0 left-0 right-4 h-[2px] bg-gradient-to-r from-cyan-400 via-teal-300 to-transparent" />
        <EditProjectForm
          project={project}
          existingMedia={existingMedia}
          updateAction={updateProject}
        />
      </div>
    </main>
  );
}