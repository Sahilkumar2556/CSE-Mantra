import type { Metadata } from "next";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { createClient } from "@supabase/supabase-js";
import PortalShell from "../../../../components/PortalShell";
import type { VideoCategory } from "../../../../lib/video-recommendations";
import SubjectResourcesTabs, {
  type SubjectResourceViewItem,
} from "./SubjectResourcesTabs";

const STORAGE_BUCKET = "cse-mantra-resources";

type SubjectDbRow = {
  id: string;
  code: string | null;
  name: string;
  subject_type: string | null;
  credits: number | null;
  source_notes: string | null;
  sort_order: number;
};

type ResourceDbRow = {
  id: string;
  subject_id: string;
  resource_type: "syllabus" | "notes" | "video" | "pyq" | "other";
  video_category: VideoCategory | null;
  title: string;
  description: string | null;
  storage_path: string | null;
  external_url: string | null;
  sort_order: number;
};

const ORDINALS = ["", "1st", "2nd", "3rd", "4th", "5th", "6th", "7th", "8th"];

function parseSemesterNumber(segment: string) {
  const match = /^semester-([1-8])$/.exec(segment);
  if (!match) return null;
  return Number.parseInt(match[1], 10);
}

function getSafeExternalUrl(value: string | null) {
  if (!value) return null;
  try {
    const parsed = new URL(value);
    return parsed.protocol === "https:" ? parsed.toString() : null;
  } catch {
    return null;
  }
}

export function generateStaticParams() {
  return [1, 2, 3, 4, 5, 6, 7, 8].map((num) => ({
    semester: `semester-${num}`,
  }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ semester: string }>;
}): Promise<Metadata> {
  const { semester } = await params;
  const semesterNumber = parseSemesterNumber(semester);
  if (!semesterNumber) {
    return { title: "Semester Not Found | CSE Mantra" };
  }
  const label = `${ORDINALS[semesterNumber]} Semester`;
  return {
    title: `${label} | B.Tech CSE | MAKAUT | CSE Mantra`,
    description: `Published subjects, notes, PYQs, and video suggestions for MAKAUT B.Tech CSE ${label}.`,
  };
}

export default async function SemesterDetailPage({
  params,
}: {
  params: Promise<{ semester: string }>;
}) {
  const { semester } = await params;
  const semesterNumber = parseSemesterNumber(semester);

  if (!semesterNumber) {
    notFound();
  }

  const label = `${ORDINALS[semesterNumber]} Semester`;

  return (
    <PortalShell
      backHref="/university-portal/makaut/btech-cse"
      backLabel="Back to Semesters"
      breadcrumbs={[
        { label: "Home", href: "/" },
        { label: "University Portal", href: "/university-portal" },
        { label: "MAKAUT", href: "/university-portal/makaut" },
        { label: "B.Tech CSE", href: "/university-portal/makaut/btech-cse" },
        { label },
      ]}
    >
      <section className="portal-intro semester-intro">
        <p className="eyebrow">
          <span className="eyebrow-dot green-dot" /> MAKAUT{" "}
          <span className="intro-divider">/</span> B.TECH CSE{" "}
          <span className="intro-divider">/</span> SEM {semesterNumber}
        </p>
        <h1>
          {ORDINALS[semesterNumber]} <span>Semester.</span>
        </h1>
        <p>Subjects, Notes, PYQs, and Video Suggestions published for B.Tech CSE.</p>
      </section>

      <section className="portal-options semester-options" aria-labelledby="subjects-heading">
        <Suspense
          fallback={<p className="semester-loading">Loading subjects and study resources...</p>}
        >
          <PublishedSemesterSubjects semesterNumber={semesterNumber} />
        </Suspense>
      </section>
    </PortalShell>
  );
}

async function PublishedSemesterSubjects({
  semesterNumber,
}: {
  semesterNumber: number;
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

  const { data: university, error: uniError } = await supabase
    .from("universities")
    .select("id")
    .eq("slug", "makaut")
    .eq("status", "published")
    .maybeSingle();

  if (uniError) {
    throw new Error("Could not load university details from Supabase.", { cause: uniError });
  }

  if (!university) {
    return (
      <div className="video-suggestions-empty">
        <h3>No published subjects yet</h3>
        <p>Publish MAKAUT subjects in the admin portal to display them here.</p>
      </div>
    );
  }

  const { data: course, error: courseError } = await supabase
    .from("courses")
    .select("id")
    .eq("university_id", university.id)
    .eq("slug", "btech-cse")
    .eq("status", "published")
    .maybeSingle();

  if (courseError) {
    throw new Error("Could not load course details from Supabase.", { cause: courseError });
  }

  if (!course) {
    return (
      <div className="video-suggestions-empty">
        <h3>No published subjects yet</h3>
        <p>Publish B.Tech CSE subjects in the admin portal to display them here.</p>
      </div>
    );
  }

  const { data: semester, error: semError } = await supabase
    .from("semesters")
    .select("id")
    .eq("course_id", course.id)
    .eq("semester_number", semesterNumber)
    .eq("status", "published")
    .maybeSingle();

  if (semError) {
    throw new Error("Could not load semester details from Supabase.", { cause: semError });
  }

  if (!semester) {
    return (
      <div className="video-suggestions-empty">
        <h3>No published subjects yet</h3>
        <p>
          Semester {semesterNumber} is not published yet. Add and publish subjects from the admin portal.
        </p>
      </div>
    );
  }

  const { data: subjects, error: subjectsError } = await supabase
    .from("subjects")
    .select("id, code, name, subject_type, credits, source_notes, sort_order")
    .eq("semester_id", semester.id)
    .eq("status", "published")
    .order("sort_order", { ascending: true })
    .order("created_at", { ascending: true })
    .returns<SubjectDbRow[]>();

  if (subjectsError) {
    throw new Error("Could not load subjects from Supabase.", { cause: subjectsError });
  }

  if (!subjects || subjects.length === 0) {
    return (
      <div className="video-suggestions-empty">
        <h3>No subjects published for Semester {semesterNumber}</h3>
        <p>Once subjects are added and marked Published in /admin, they will appear here automatically.</p>
      </div>
    );
  }

  const subjectIds = subjects.map((subject) => subject.id);
  const { data: rawResources, error: resourcesError } = await supabase
    .from("resources")
    .select(
      "id, subject_id, resource_type, video_category, title, description, storage_path, external_url, sort_order"
    )
    .in("subject_id", subjectIds)
    .eq("status", "published")
    .order("sort_order", { ascending: true })
    .order("created_at", { ascending: true })
    .returns<ResourceDbRow[]>();

  if (resourcesError) {
    throw new Error("Could not load subject resources from Supabase.", { cause: resourcesError });
  }

  const resolvedResources = await Promise.all(
    (rawResources ?? []).map(async (resource) => {
      let href: string | null = null;
      if (resource.storage_path) {
        const { data: signedFile } = await supabase.storage
          .from(STORAGE_BUCKET)
          .createSignedUrl(resource.storage_path, 60 * 60);
        href = signedFile?.signedUrl ?? null;
      } else {
        href = getSafeExternalUrl(resource.external_url);
      }

      if (!href) return null;

      return {
        subjectId: resource.subject_id,
        item: {
          id: resource.id,
          resource_type: resource.resource_type,
          video_category: resource.video_category,
          title: resource.title,
          description: resource.description,
          href,
          isFile: Boolean(resource.storage_path),
        } satisfies SubjectResourceViewItem,
      };
    })
  );

  const resourcesBySubject = new Map<string, SubjectResourceViewItem[]>();
  for (const entry of resolvedResources) {
    if (!entry) continue;
    const list = resourcesBySubject.get(entry.subjectId) ?? [];
    list.push(entry.item);
    resourcesBySubject.set(entry.subjectId, list);
  }

  return (
    <>
      <div className="portal-section-heading">
        <div>
          <p className="portal-overline">PUBLISHED CURRICULUM</p>
          <h2 id="subjects-heading">Subjects &amp; study material</h2>
        </div>
        <span className="portal-count">
          {String(subjects.length).padStart(2, "0")}{" "}
          <span>{subjects.length === 1 ? "SUBJECT" : "SUBJECTS"}</span>
        </span>
      </div>

      <div className="semester-subject-list">
        {subjects.map((subject) => {
          const subjectItems = resourcesBySubject.get(subject.id) ?? [];
          return (
            <article className="semester-subject-card" key={subject.id}>
              <header className="semester-subject-header">
                <div className="semester-subject-title-group">
                  {subject.code && (
                    <span className="semester-subject-code">{subject.code}</span>
                  )}
                  <h3>{subject.name}</h3>
                </div>
                <div className="semester-subject-badges">
                  {subject.subject_type && (
                    <span className="semester-subject-badge">{subject.subject_type}</span>
                  )}
                  <span className="semester-subject-badge is-credit">
                    {subject.credits != null
                      ? `${subject.credits} ${subject.credits === 1 ? "credit" : "credits"}`
                      : "Not specified in source"}
                  </span>
                </div>
              </header>

              {subject.source_notes && (
                <p className="semester-subject-note">{subject.source_notes}</p>
              )}

              <SubjectResourcesTabs
                subjectId={subject.id}
                subjectName={subject.name}
                resources={subjectItems}
              />
            </article>
          );
        })}
      </div>
    </>
  );
}
