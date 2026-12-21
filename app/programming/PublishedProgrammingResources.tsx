import { createClient } from "@supabase/supabase-js";
import { connection } from "next/server";
import VideoResourcesSection, {
  type VideoResourceItem,
} from "../components/VideoResourcesSection";
import type { VideoCategory } from "../lib/video-recommendations";
import type { ProgrammingSkill } from "../lib/programming";

type ProgrammingResource = {
  id: string;
  title: string;
  description: string | null;
  resource_type: "syllabus" | "notes" | "video" | "pyq" | "other";
  video_category: VideoCategory | null;
  storage_path: string | null;
  external_url: string | null;
  sort_order: number;
};

const STORAGE_BUCKET = "cse-mantra-resources";

const resourceLabels: Record<ProgrammingResource["resource_type"], string> = {
  syllabus: "Syllabus",
  notes: "Notes",
  video: "Video",
  pyq: "PYQ",
  other: "Resource",
};

function getSafeExternalUrl(value: string | null) {
  if (!value) {
    return null;
  }

  try {
    const url = new URL(value);
    return url.protocol === "https:" ? url.toString() : null;
  } catch {
    return null;
  }
}

function ResourceCard({
  resource,
  href,
}: {
  resource: ProgrammingResource;
  href: string;
}) {
  return (
    <article className="published-resource-card">
      <span className="published-resource-type">{resourceLabels[resource.resource_type]}</span>
      <div className="published-resource-copy">
        <h3>{resource.title}</h3>
        {resource.description && <p>{resource.description}</p>}
      </div>
      <a className="video-watch-link" href={href} target="_blank" rel="noopener noreferrer">
        {resource.storage_path ? "Open file" : "Open resource"}
      </a>
    </article>
  );
}

export default async function PublishedProgrammingResources({
  skill,
}: {
  skill: ProgrammingSkill;
}) {
  await connection();

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

  if (!url || !key) {
    throw new Error("Set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY.");
  }

  const supabase = createClient(url, key, {
    auth: {
      autoRefreshToken: false,
      detectSessionInUrl: false,
      persistSession: false,
    },
  });

  const { data, error } = await supabase
    .from("resources")
    .select("id, title, description, resource_type, video_category, storage_path, external_url, sort_order")
    .eq("programming_skill", skill)
    .eq("status", "published")
    .order("sort_order", { ascending: true })
    .order("created_at", { ascending: true })
    .returns<ProgrammingResource[]>();

  if (error) {
    throw new Error(`Could not load published ${skill} resources from Supabase.`, { cause: error });
  }

  const resources = await Promise.all(
    data.map(async (resource) => {
      if (resource.storage_path) {
        const { data: signedFile, error: signedFileError } = await supabase.storage
          .from(STORAGE_BUCKET)
          .createSignedUrl(resource.storage_path, 60 * 60);

        if (signedFileError) {
          throw new Error(`Could not create a public link for "${resource.title}".`, {
            cause: signedFileError,
          });
        }

        return { resource, href: signedFile.signedUrl };
      }

      const href = getSafeExternalUrl(resource.external_url);
      return href ? { resource, href } : null;
    })
  );
  const visibleResources = resources.filter(
    (resource): resource is { resource: ProgrammingResource; href: string } => resource !== null
  );
  const studyResources = visibleResources.filter(({ resource }) => resource.resource_type !== "video");
  const videos: VideoResourceItem[] = visibleResources.flatMap(({ resource, href }) =>
    resource.resource_type === "video" && resource.video_category
      ? [{
          id: resource.id,
          title: resource.title,
          description: resource.description,
          video_category: resource.video_category,
          href,
          isFile: Boolean(resource.storage_path),
        }]
      : []
  );

  return (
    <>
      <section className="python-learning-section" aria-labelledby="programming-notes-heading">
        <div className="python-section-heading">
          <p className="python-section-label">02 <span>STUDY MATERIAL</span></p>
          <h2 id="programming-notes-heading">Notes &amp; Resources</h2>
        </div>
        {studyResources.length > 0 ? (
          <div className="published-resource-list">
            {studyResources.map(({ resource, href }) => (
              <ResourceCard key={resource.id} resource={resource} href={href} />
            ))}
          </div>
        ) : (
          <div className="video-suggestions-empty">
            <h3>No study resources yet</h3>
            <p>Published notes and files for {skill} will appear here.</p>
          </div>
        )}
      </section>

      <section className="python-learning-section" aria-labelledby="python-videos-heading">
        <div className="python-section-heading">
          <p className="python-section-label">03 <span>WATCH &amp; LEARN</span></p>
          <h2 id="python-videos-heading">Video Suggestions</h2>
        </div>
        <VideoResourcesSection
          videos={videos}
          emptyMessage={`Published ${skill} videos in this category will appear here.`}
        />
      </section>
    </>
  );
}
