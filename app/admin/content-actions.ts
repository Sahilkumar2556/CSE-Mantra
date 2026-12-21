"use server";

import { revalidatePath } from "next/cache";
import { createSupabaseServerClient } from "../lib/supabase/server";
import {
  VIDEO_CATEGORIES,
  type VideoCategory,
} from "../lib/video-recommendations";

export type ActionState = {
  ok?: boolean;
  message?: string;
  error?: string;
} | null;

const STORAGE_BUCKET = "cse-mantra-resources";
const PROGRAMMING_SKILLS = new Set([
  "C",
  "C++",
  "Python",
  "Java",
  "JavaScript",
  "HTML",
  "CSS",
  "SQL",
  "React",
]);
const RESOURCE_TYPES = new Set(["syllabus", "notes", "video", "pyq", "other"]);
const STATUS_VALUES = new Set(["draft", "published"]);

function toSlug(value: string) {
  return value
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function getString(formData: FormData, key: string) {
  const value = formData.get(key);
  return typeof value === "string" ? value.trim() : "";
}

function getSortOrder(formData: FormData) {
  const raw = getString(formData, "sort_order");
  if (!raw) return 0;
  const parsed = Number.parseInt(raw, 10);
  return Number.isFinite(parsed) ? parsed : 0;
}

function getStatus(formData: FormData) {
  const status = getString(formData, "status");
  return STATUS_VALUES.has(status) ? status : "draft";
}

function formatDbError(error: { code?: string; message?: string } | null, fallback: string) {
  if (!error) return fallback;
  if (error.code === "23505") {
    return "An entry with the same identifier already exists.";
  }
  if (error.code === "23503") {
    return "The selected parent record does not exist.";
  }
  if (error.code === "23514") {
    return "Some field values do not satisfy database rules. Check target, URL, or semester number.";
  }
  return error.message || fallback;
}

async function requireAdmin() {
  const supabase = await createSupabaseServerClient({ writable: true });
  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();

  if (userError || !user) {
    return { error: "Your session expired. Please sign in again." as const };
  }

  const { data: admin, error: adminError } = await supabase
    .from("admin_users")
    .select("role")
    .eq("user_id", user.id)
    .maybeSingle();

  if (adminError || !admin) {
    return { error: "You do not have permission to manage content." as const };
  }

  return { supabase, user, role: admin.role };
}

function revalidateContentPaths() {
  revalidatePath("/admin");
  revalidatePath("/university-portal/makaut/btech-cse", "layout");
}

export async function createUniversityAction(
  _previousState: ActionState,
  formData: FormData
): Promise<ActionState> {
  const auth = await requireAdmin();
  if ("error" in auth) return { error: auth.error };

  const name = getString(formData, "name");
  const slug = toSlug(getString(formData, "slug") || name);
  const status = getStatus(formData);
  const sort_order = getSortOrder(formData);

  if (!name || !slug) {
    return { error: "Enter a university name and valid slug." };
  }

  const { error } = await auth.supabase
    .from("universities")
    .insert({ name, slug, status, sort_order });

  if (error) {
    return { error: formatDbError(error, "Could not add university.") };
  }

  revalidateContentPaths();
  return { ok: true, message: `Added university "${name}".` };
}

export async function createCourseAction(
  _previousState: ActionState,
  formData: FormData
): Promise<ActionState> {
  const auth = await requireAdmin();
  if ("error" in auth) return { error: auth.error };

  const university_id = getString(formData, "university_id");
  const name = getString(formData, "name");
  const slug = toSlug(getString(formData, "slug") || name);
  const status = getStatus(formData);
  const sort_order = getSortOrder(formData);

  if (!university_id) return { error: "Select a university." };
  if (!name || !slug) return { error: "Enter a course name and valid slug." };

  const { error } = await auth.supabase
    .from("courses")
    .insert({ university_id, name, slug, status, sort_order });

  if (error) {
    return { error: formatDbError(error, "Could not add course.") };
  }

  revalidateContentPaths();
  return { ok: true, message: `Added course "${name}".` };
}

export async function createSemesterAction(
  _previousState: ActionState,
  formData: FormData
): Promise<ActionState> {
  const auth = await requireAdmin();
  if ("error" in auth) return { error: auth.error };

  const course_id = getString(formData, "course_id");
  const semesterRaw = getString(formData, "semester_number");
  const semester_number = Number.parseInt(semesterRaw, 10);
  const status = getStatus(formData);
  const sort_order = getSortOrder(formData) || (Number.isFinite(semester_number) ? semester_number : 0);

  if (!course_id) return { error: "Select a course." };
  if (!Number.isInteger(semester_number) || semester_number < 1 || semester_number > 8) {
    return { error: "Semester number must be between 1 and 8." };
  }

  const { error } = await auth.supabase
    .from("semesters")
    .insert({ course_id, semester_number, status, sort_order });

  if (error) {
    return { error: formatDbError(error, "Could not add semester.") };
  }

  revalidateContentPaths();
  return { ok: true, message: `Added Semester ${semester_number}.` };
}

export async function createSubjectAction(
  _previousState: ActionState,
  formData: FormData
): Promise<ActionState> {
  const auth = await requireAdmin();
  if ("error" in auth) return { error: auth.error };

  const semester_id = getString(formData, "semester_id");
  const name = getString(formData, "name");
  const code = getString(formData, "code") || null;
  const subject_type = getString(formData, "subject_type") || null;
  const creditsRaw = getString(formData, "credits");
  const source_notes = getString(formData, "source_notes") || null;
  const status = getStatus(formData);
  const sort_order = getSortOrder(formData);

  if (!semester_id) return { error: "Select a semester." };
  if (!name) return { error: "Enter a subject name." };

  let credits: number | null = null;
  if (creditsRaw) {
    const parsedCredits = Number.parseFloat(creditsRaw);
    if (!Number.isFinite(parsedCredits) || parsedCredits < 0 || parsedCredits > 999) {
      return { error: "Credits must be a valid non-negative number." };
    }
    credits = parsedCredits;
  }

  const { error } = await auth.supabase.from("subjects").insert({
    semester_id,
    code,
    name,
    subject_type,
    credits,
    source_notes,
    status,
    sort_order,
  });

  if (error) {
    return { error: formatDbError(error, "Could not add subject.") };
  }

  revalidateContentPaths();
  return { ok: true, message: `Added subject "${name}".` };
}

export async function createResourceAction(payload: {
  targetType: "subject" | "programming" | "dsa";
  subjectId?: string;
  programmingSkill?: string;
  dsaTopic?: string;
  resourceType: string;
  videoCategory?: string;
  title: string;
  description?: string;
  sourceType: "file" | "url";
  storagePath?: string;
  externalUrl?: string;
  status: string;
  sortOrder: number;
}): Promise<ActionState> {
  const auth = await requireAdmin();
  if ("error" in auth) return { error: auth.error };

  const title = payload.title.trim();
  const description = payload.description?.trim() || null;
  const resource_type = payload.resourceType.trim();
  const video_category =
    payload.videoCategory && VIDEO_CATEGORIES.some((category) => category === payload.videoCategory)
      ? payload.videoCategory
      : null;
  const status = STATUS_VALUES.has(payload.status) ? payload.status : "draft";
  const sort_order = Number.isFinite(payload.sortOrder) ? Math.trunc(payload.sortOrder) : 0;

  if (!title) return { error: "Enter a resource title." };
  if (!RESOURCE_TYPES.has(resource_type)) return { error: "Select a valid resource type." };
  if (resource_type === "video" && !video_category) {
    return { error: "Select a category for this video." };
  }

  let subject_id: string | null = null;
  let programming_skill: string | null = null;
  let dsa_topic: string | null = null;

  if (payload.targetType === "subject") {
    subject_id = payload.subjectId?.trim() || null;
    if (!subject_id) return { error: "Select a subject." };
  } else if (payload.targetType === "programming") {
    const skill = payload.programmingSkill?.trim() || "";
    if (!PROGRAMMING_SKILLS.has(skill)) return { error: "Select a valid programming skill." };
    programming_skill = skill;
  } else if (payload.targetType === "dsa") {
    dsa_topic = payload.dsaTopic?.trim() || null;
    if (!dsa_topic) return { error: "Enter a DSA topic name." };
  }

  let storage_path: string | null = null;
  let external_url: string | null = null;

  if (payload.sourceType === "file") {
    storage_path = payload.storagePath?.trim() || null;
    if (!storage_path) return { error: "Upload a file before saving the resource." };
  } else {
    const url = payload.externalUrl?.trim() || "";
    if (!url.startsWith("https://")) {
      return { error: "External link must start with https://" };
    }
    external_url = url;
  }

  const { error } = await auth.supabase.from("resources").insert({
    subject_id,
    programming_skill,
    dsa_topic,
    resource_type,
    video_category,
    title,
    description,
    storage_path,
    external_url,
    status,
    sort_order,
  });

  if (error) {
    if (storage_path) {
      await auth.supabase.storage.from(STORAGE_BUCKET).remove([storage_path]);
    }
    return { error: formatDbError(error, "Could not save resource.") };
  }

  revalidateContentPaths();
  return { ok: true, message: `Saved resource "${title}".` };
}

export async function updateVideoCategoryAction(
  resourceId: string,
  category: VideoCategory
): Promise<ActionState> {
  const auth = await requireAdmin();
  if ("error" in auth) return { error: auth.error };
  if (!VIDEO_CATEGORIES.some((validCategory) => validCategory === category)) {
    return { error: "Select a valid video category." };
  }

  const { data, error } = await auth.supabase
    .from("resources")
    .update({ video_category: category })
    .eq("id", resourceId)
    .eq("resource_type", "video")
    .select("id")
    .maybeSingle();

  if (error) {
    return { error: formatDbError(error, "Could not update the video category.") };
  }
  if (!data) {
    return { error: "Video resource was not found." };
  }

  revalidateContentPaths();
  return { ok: true, message: "Video category updated." };
}

type ManagedTable = "universities" | "courses" | "semesters" | "subjects" | "resources";

export async function toggleStatusAction(
  table: ManagedTable,
  id: string,
  nextStatus: "draft" | "published"
): Promise<ActionState> {
  const auth = await requireAdmin();
  if ("error" in auth) return { error: auth.error };

  const { error } = await auth.supabase
    .from(table)
    .update({ status: nextStatus })
    .eq("id", id);

  if (error) {
    return { error: formatDbError(error, "Could not update status.") };
  }

  revalidateContentPaths();
  return { ok: true, message: `Status updated to ${nextStatus}.` };
}

export async function deleteRecordAction(
  table: ManagedTable,
  id: string,
  storagePath?: string | null
): Promise<ActionState> {
  const auth = await requireAdmin();
  if ("error" in auth) return { error: auth.error };

  const { error } = await auth.supabase.from(table).delete().eq("id", id);
  if (error) {
    return { error: formatDbError(error, "Could not delete record.") };
  }

  if (table === "resources" && storagePath) {
    await auth.supabase.storage.from(STORAGE_BUCKET).remove([storagePath]);
  }

  revalidateContentPaths();
  return { ok: true, message: "Entry deleted." };
}

export async function createSignedPreviewUrlAction(storagePath: string) {
  const auth = await requireAdmin();
  if ("error" in auth) return { error: auth.error };

  const { data, error } = await auth.supabase.storage
    .from(STORAGE_BUCKET)
    .createSignedUrl(storagePath, 300);

  if (error || !data?.signedUrl) {
    return { error: error?.message || "Could not create preview link." };
  }

  return { url: data.signedUrl };
}

export async function setupMakautSemestersAction(): Promise<ActionState> {
  const auth = await requireAdmin();
  if ("error" in auth) return { error: auth.error };

  // 1. Find or create MAKAUT university
  const { data: existingUniversity, error: uniLookupError } = await auth.supabase
    .from("universities")
    .select("id")
    .eq("slug", "makaut")
    .maybeSingle();

  let university = existingUniversity;

  if (uniLookupError) {
    return { error: formatDbError(uniLookupError, "Could not check universities.") };
  }

  if (!university) {
    const { data: insertedUni, error: uniInsertError } = await auth.supabase
      .from("universities")
      .insert({
        name: "MAKAUT",
        slug: "makaut",
        status: "published",
        sort_order: 1,
      })
      .select("id")
      .single();

    if (uniInsertError || !insertedUni) {
      return { error: formatDbError(uniInsertError, "Could not create MAKAUT university.") };
    }
    university = insertedUni;
  }

  // 2. Find or create B.Tech CSE course
  const { data: existingCourse, error: courseLookupError } = await auth.supabase
    .from("courses")
    .select("id")
    .eq("university_id", university.id)
    .eq("slug", "btech-cse")
    .maybeSingle();

  let course = existingCourse;

  if (courseLookupError) {
    return { error: formatDbError(courseLookupError, "Could not check courses.") };
  }

  if (!course) {
    const { data: insertedCourse, error: courseInsertError } = await auth.supabase
      .from("courses")
      .insert({
        university_id: university.id,
        name: "B.Tech CSE",
        slug: "btech-cse",
        status: "published",
        sort_order: 1,
      })
      .select("id")
      .single();

    if (courseInsertError || !insertedCourse) {
      return { error: formatDbError(courseInsertError, "Could not create B.Tech CSE course.") };
    }
    course = insertedCourse;
  }

  // 3. Create any missing semesters (1-8)
  const { data: existingSemesters, error: semLookupError } = await auth.supabase
    .from("semesters")
    .select("semester_number")
    .eq("course_id", course.id);

  if (semLookupError) {
    return { error: formatDbError(semLookupError, "Could not check existing semesters.") };
  }

  const existingNumbers = new Set(
    (existingSemesters ?? []).map((row) => row.semester_number)
  );
  const missingSemesters = [1, 2, 3, 4, 5, 6, 7, 8]
    .filter((num) => !existingNumbers.has(num))
    .map((num) => ({
      course_id: course.id,
      semester_number: num,
      status: "published",
      sort_order: num,
    }));

  if (missingSemesters.length > 0) {
    const { error: semInsertError } = await auth.supabase
      .from("semesters")
      .insert(missingSemesters);

    if (semInsertError) {
      return { error: formatDbError(semInsertError, "Could not create semesters.") };
    }
  }

  revalidateContentPaths();
  return {
    ok: true,
    message: "MAKAUT · B.Tech CSE · Semesters 1–8 are ready! Now you can add subjects.",
  };
}
