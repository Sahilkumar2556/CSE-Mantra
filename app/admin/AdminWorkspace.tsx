"use client";

import { useActionState, useState, useTransition, type FormEvent } from "react";
import { createSupabaseBrowserClient } from "../lib/supabase/browser";
import {
  createCourseAction,
  createResourceAction,
  createSemesterAction,
  createSignedPreviewUrlAction,
  createSubjectAction,
  createUniversityAction,
  deleteRecordAction,
  setupMakautSemestersAction,
  toggleStatusAction,
  updateVideoCategoryAction,
  type ActionState,
} from "./content-actions";
import {
  VIDEO_CATEGORIES,
  VIDEO_CATEGORY_LABELS,
  type VideoCategory,
} from "../lib/video-recommendations";
import SubjectResourcePanel from "./SubjectResourcePanel";

export type UniversityRow = {
  id: string;
  slug: string;
  name: string;
  status: "draft" | "published";
  sort_order: number;
};

export type CourseRow = {
  id: string;
  university_id: string;
  slug: string;
  name: string;
  status: "draft" | "published";
  sort_order: number;
};

export type SemesterRow = {
  id: string;
  course_id: string;
  semester_number: number;
  status: "draft" | "published";
  sort_order: number;
};

export type SubjectRow = {
  id: string;
  semester_id: string;
  code: string | null;
  name: string;
  subject_type: string | null;
  credits: number | null;
  source_notes: string | null;
  status: "draft" | "published";
  sort_order: number;
};

export type ResourceRow = {
  id: string;
  subject_id: string | null;
  programming_skill: string | null;
  dsa_topic: string | null;
  resource_type: "syllabus" | "notes" | "video" | "pyq" | "other";
  video_category: VideoCategory | null;
  title: string;
  description: string | null;
  storage_path: string | null;
  external_url: string | null;
  status: "draft" | "published";
  sort_order: number;
};

type AdminWorkspaceProps = {
  universities: UniversityRow[];
  courses: CourseRow[];
  semesters: SemesterRow[];
  subjects: SubjectRow[];
  resources: ResourceRow[];
};

type TabKey = "resources" | "subjects" | "semesters" | "courses" | "universities";

const STORAGE_BUCKET = "cse-mantra-resources";
const MAX_FILE_SIZE = 52428800; // 50 MB
const ALLOWED_MIME_TYPES = new Set([
  "application/pdf",
  "image/jpeg",
  "image/png",
  "image/webp",
]);

const PROGRAMMING_SKILLS = [
  "C",
  "C++",
  "Python",
  "Java",
  "JavaScript",
  "HTML",
  "CSS",
  "SQL",
  "React",
];

const RESOURCE_TYPES: Array<{ value: ResourceRow["resource_type"]; label: string }> = [
  { value: "syllabus", label: "Syllabus" },
  { value: "notes", label: "Notes" },
  { value: "video", label: "Video" },
  { value: "pyq", label: "PYQ" },
  { value: "other", label: "Other" },
];

function sanitizeFilename(name: string) {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9._-]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}

function StatusMessage({ state }: { state: ActionState }) {
  if (!state) return null;
  if (state.error) {
    return (
      <p className="admin-feedback admin-feedback-error" role="alert">
        {state.error}
      </p>
    );
  }
  if (state.message) {
    return (
      <p className="admin-feedback admin-feedback-success" role="status">
        {state.message}
      </p>
    );
  }
  return null;
}

export default function AdminWorkspace({
  universities,
  courses,
  semesters,
  subjects,
  resources,
}: AdminWorkspaceProps) {
  const [activeTab, setActiveTab] = useState<TabKey>("subjects");
  const [expandedSubjectId, setExpandedSubjectId] = useState<string | null>(null);
  const [actionFeedback, setActionFeedback] = useState<ActionState>(null);
  const [isMutating, startMutation] = useTransition();

  const [universityState, universityFormAction, universityPending] = useActionState(
    createUniversityAction,
    null
  );
  const [courseState, courseFormAction, coursePending] = useActionState(
    createCourseAction,
    null
  );
  const [semesterState, semesterFormAction, semesterPending] = useActionState(
    createSemesterAction,
    null
  );
  const [subjectState, subjectFormAction, subjectPending] = useActionState(
    createSubjectAction,
    null
  );

  // Resource form state (supports direct browser upload to Supabase Storage)
  const [targetType, setTargetType] = useState<"subject" | "programming" | "dsa">("subject");
  const [sourceType, setSourceType] = useState<"file" | "url">("file");
  const [resourceType, setResourceType] = useState<ResourceRow["resource_type"]>("notes");
  const [resourceState, setResourceState] = useState<ActionState>(null);
  const [uploadingResource, setUploadingResource] = useState(false);

  const universityMap = new Map(universities.map((item) => [item.id, item]));
  const courseMap = new Map(courses.map((item) => [item.id, item]));
  const semesterMap = new Map(semesters.map((item) => [item.id, item]));
  const subjectMap = new Map(subjects.map((item) => [item.id, item]));

  function getCourseLabel(course: CourseRow) {
    const uni = universityMap.get(course.university_id);
    return uni ? `${uni.name} · ${course.name}` : course.name;
  }

  function getSemesterLabel(semester: SemesterRow) {
    const course = courseMap.get(semester.course_id);
    if (!course) return `Semester ${semester.semester_number}`;
    return `${getCourseLabel(course)} · Sem ${semester.semester_number}`;
  }

  function getSubjectLabel(subject: SubjectRow) {
    const prefix = subject.code ? `${subject.code} — ` : "";
    const sem = semesterMap.get(subject.semester_id);
    return sem
      ? `${prefix}${subject.name} (Sem ${sem.semester_number})`
      : `${prefix}${subject.name}`;
  }

  function getResourceTargetLabel(resource: ResourceRow) {
    if (resource.subject_id) {
      const subject = subjectMap.get(resource.subject_id);
      return subject ? getSubjectLabel(subject) : "Subject";
    }
    if (resource.programming_skill) {
      return `Programming · ${resource.programming_skill}`;
    }
    if (resource.dsa_topic) {
      return `DSA · ${resource.dsa_topic}`;
    }
    return "Unassigned";
  }

  function handleToggleStatus(
    table: "universities" | "courses" | "semesters" | "subjects" | "resources",
    id: string,
    currentStatus: "draft" | "published"
  ) {
    const nextStatus = currentStatus === "published" ? "draft" : "published";
    setActionFeedback(null);
    startMutation(async () => {
      const result = await toggleStatusAction(table, id, nextStatus);
      setActionFeedback(result);
    });
  }

  function handleDelete(
    table: "universities" | "courses" | "semesters" | "subjects" | "resources",
    id: string,
    label: string,
    storagePath?: string | null
  ) {
    if (!window.confirm(`Delete "${label}"? This cannot be undone.`)) {
      return;
    }
    setActionFeedback(null);
    startMutation(async () => {
      const result = await deleteRecordAction(table, id, storagePath);
      setActionFeedback(result);
    });
  }

  function handlePreviewFile(storagePath: string) {
    setActionFeedback(null);
    startMutation(async () => {
      const result = await createSignedPreviewUrlAction(storagePath);
      if ("error" in result && result.error) {
        setActionFeedback({ error: result.error });
        return;
      }
      if ("url" in result && result.url) {
        window.open(result.url, "_blank", "noopener,noreferrer");
      }
    });
  }

  async function handleResourceSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const formData = new FormData(form);

    const title = String(formData.get("title") ?? "").trim();
    const description = String(formData.get("description") ?? "").trim();
    const resourceType = String(formData.get("resource_type") ?? "notes");
    const status = String(formData.get("status") ?? "draft");
    const sortOrder = Number.parseInt(String(formData.get("sort_order") ?? "0"), 10) || 0;
    const subjectId = String(formData.get("subject_id") ?? "");
    const programmingSkill = String(formData.get("programming_skill") ?? "");
    const dsaTopic = String(formData.get("dsa_topic") ?? "").trim();
    const externalUrl = String(formData.get("external_url") ?? "").trim();

    if (!title) {
      setResourceState({ error: "Enter a resource title." });
      return;
    }

    setResourceState(null);
    setUploadingResource(true);

    try {
      let storagePath: string | undefined;

      if (sourceType === "file") {
        const file = formData.get("file");
        if (!(file instanceof File) || file.size === 0) {
          setResourceState({ error: "Choose a PDF, JPEG, PNG, or WebP file to upload." });
          return;
        }
        if (!ALLOWED_MIME_TYPES.has(file.type)) {
          setResourceState({ error: "Only PDF, JPEG, PNG, and WebP files are allowed." });
          return;
        }
        if (file.size > MAX_FILE_SIZE) {
          setResourceState({ error: "File exceeds the 50 MB upload limit." });
          return;
        }

        const folder =
          targetType === "subject"
            ? "subjects"
            : targetType === "programming"
              ? `programming/${programmingSkill.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`
              : "dsa";
        const uniqueName = `${Date.now()}-${sanitizeFilename(file.name || "resource")}`;
        storagePath = `${folder}/${uniqueName}`;

        const supabase = createSupabaseBrowserClient();
        const { error: uploadError } = await supabase.storage
          .from(STORAGE_BUCKET)
          .upload(storagePath, file, {
            cacheControl: "3600",
            upsert: false,
            contentType: file.type,
          });

        if (uploadError) {
          setResourceState({ error: `Upload failed: ${uploadError.message}` });
          return;
        }
      }

      const result = await createResourceAction({
        targetType,
        subjectId,
        programmingSkill,
        dsaTopic,
        resourceType,
        videoCategory: String(formData.get("video_category") ?? ""),
        title,
        description,
        sourceType,
        storagePath,
        externalUrl,
        status,
        sortOrder,
      });

      setResourceState(result);
      if (result?.ok) {
        form.reset();
        setResourceType("notes");
      }
    } catch (error) {
      setResourceState({
        error: error instanceof Error ? error.message : "Could not upload resource.",
      });
    } finally {
      setUploadingResource(false);
    }
  }

  function handleVideoCategoryChange(resourceId: string, category: VideoCategory) {
    setActionFeedback(null);
    startMutation(async () => {
      const result = await updateVideoCategoryAction(resourceId, category);
      setActionFeedback(result);
    });
  }

  function handleQuickSetup() {
    setActionFeedback(null);
    startMutation(async () => {
      const result = await setupMakautSemestersAction();
      setActionFeedback(result);
    });
  }

  const tabs: Array<{ key: TabKey; label: string; count: number }> = [
    { key: "subjects", label: "Subjects", count: subjects.length },
    { key: "resources", label: "Resources", count: resources.length },
    { key: "semesters", label: "Semesters", count: semesters.length },
    { key: "courses", label: "Courses", count: courses.length },
    { key: "universities", label: "Universities", count: universities.length },
  ];

  return (
    <div className="admin-workspace">
      <div className="admin-tabs" role="tablist" aria-label="Manage content">
        {tabs.map((tab) => (
          <button
            key={tab.key}
            type="button"
            role="tab"
            aria-selected={activeTab === tab.key}
            className={`admin-tab${activeTab === tab.key ? " is-active" : ""}`}
            onClick={() => {
              setActiveTab(tab.key);
              setActionFeedback(null);
            }}
          >
            {tab.label}
            <span>{tab.count}</span>
          </button>
        ))}
      </div>

      <StatusMessage state={actionFeedback} />

      {activeTab === "universities" && (
        <div className="admin-panel">
          <form className="admin-editor-form" action={universityFormAction}>
            <h3>Add university</h3>
            <div className="admin-form-grid">
              <label>
                University name
                <input name="name" type="text" placeholder="MAKAUT" required />
              </label>
              <label>
                Slug (optional)
                <input name="slug" type="text" placeholder="makaut" />
              </label>
              <label>
                Status
                <select name="status" defaultValue="draft">
                  <option value="draft">Draft</option>
                  <option value="published">Published</option>
                </select>
              </label>
              <label>
                Sort order
                <input name="sort_order" type="number" defaultValue={0} />
              </label>
            </div>
            <StatusMessage state={universityState} />
            <button className="button button-primary admin-submit-btn" type="submit" disabled={universityPending}>
              {universityPending ? "Saving..." : "Add university"}
            </button>
          </form>

          <div className="admin-list-card">
            <h3>Universities ({universities.length})</h3>
            {universities.length === 0 ? (
              <p className="admin-empty">No universities added yet.</p>
            ) : (
              <ul className="admin-item-list">
                {universities.map((uni) => (
                  <li key={uni.id} className="admin-item-row">
                    <div>
                      <strong>{uni.name}</strong>
                      <span className="admin-item-meta">/{uni.slug} · Order {uni.sort_order}</span>
                    </div>
                    <div className="admin-item-actions">
                      <span className={`admin-status-pill is-${uni.status}`}>{uni.status}</span>
                      <button
                        type="button"
                        className="admin-mini-btn"
                        disabled={isMutating}
                        onClick={() => handleToggleStatus("universities", uni.id, uni.status)}
                      >
                        {uni.status === "published" ? "Set draft" : "Publish"}
                      </button>
                      <button
                        type="button"
                        className="admin-mini-btn is-danger"
                        disabled={isMutating}
                        onClick={() => handleDelete("universities", uni.id, uni.name)}
                      >
                        Delete
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      )}

      {activeTab === "courses" && (
        <div className="admin-panel">
          <form className="admin-editor-form" action={courseFormAction}>
            <h3>Add course</h3>
            {universities.length === 0 ? (
              <p className="admin-empty">Add a university first before creating a course.</p>
            ) : (
              <>
                <div className="admin-form-grid">
                  <label>
                    University
                    <select name="university_id" required defaultValue={universities[0]?.id}>
                      {universities.map((uni) => (
                        <option key={uni.id} value={uni.id}>{uni.name}</option>
                      ))}
                    </select>
                  </label>
                  <label>
                    Course name
                    <input name="name" type="text" placeholder="B.Tech CSE" required />
                  </label>
                  <label>
                    Slug (optional)
                    <input name="slug" type="text" placeholder="btech-cse" />
                  </label>
                  <label>
                    Status
                    <select name="status" defaultValue="draft">
                      <option value="draft">Draft</option>
                      <option value="published">Published</option>
                    </select>
                  </label>
                  <label>
                    Sort order
                    <input name="sort_order" type="number" defaultValue={0} />
                  </label>
                </div>
                <StatusMessage state={courseState} />
                <button className="button button-primary admin-submit-btn" type="submit" disabled={coursePending}>
                  {coursePending ? "Saving..." : "Add course"}
                </button>
              </>
            )}
          </form>

          <div className="admin-list-card">
            <h3>Courses ({courses.length})</h3>
            {courses.length === 0 ? (
              <p className="admin-empty">No courses added yet.</p>
            ) : (
              <ul className="admin-item-list">
                {courses.map((course) => (
                  <li key={course.id} className="admin-item-row">
                    <div>
                      <strong>{course.name}</strong>
                      <span className="admin-item-meta">
                        {universityMap.get(course.university_id)?.name ?? "Unknown"} · /{course.slug}
                      </span>
                    </div>
                    <div className="admin-item-actions">
                      <span className={`admin-status-pill is-${course.status}`}>{course.status}</span>
                      <button
                        type="button"
                        className="admin-mini-btn"
                        disabled={isMutating}
                        onClick={() => handleToggleStatus("courses", course.id, course.status)}
                      >
                        {course.status === "published" ? "Set draft" : "Publish"}
                      </button>
                      <button
                        type="button"
                        className="admin-mini-btn is-danger"
                        disabled={isMutating}
                        onClick={() => handleDelete("courses", course.id, course.name)}
                      >
                        Delete
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      )}

      {activeTab === "semesters" && (
        <div className="admin-panel">
          <form className="admin-editor-form" action={semesterFormAction}>
            <h3>Add semester</h3>
            {courses.length === 0 ? (
              <p className="admin-empty">Add a course first before creating semesters.</p>
            ) : (
              <>
                <div className="admin-form-grid">
                  <label>
                    Course
                    <select name="course_id" required defaultValue={courses[0]?.id}>
                      {courses.map((course) => (
                        <option key={course.id} value={course.id}>{getCourseLabel(course)}</option>
                      ))}
                    </select>
                  </label>
                  <label>
                    Semester number (1–8)
                    <select name="semester_number" defaultValue="1">
                      {[1, 2, 3, 4, 5, 6, 7, 8].map((num) => (
                        <option key={num} value={num}>Semester {num}</option>
                      ))}
                    </select>
                  </label>
                  <label>
                    Status
                    <select name="status" defaultValue="draft">
                      <option value="draft">Draft</option>
                      <option value="published">Published</option>
                    </select>
                  </label>
                </div>
                <StatusMessage state={semesterState} />
                <button className="button button-primary admin-submit-btn" type="submit" disabled={semesterPending}>
                  {semesterPending ? "Saving..." : "Add semester"}
                </button>
              </>
            )}
          </form>

          <div className="admin-list-card">
            <h3>Semesters ({semesters.length})</h3>
            {semesters.length === 0 ? (
              <p className="admin-empty">No semesters added yet.</p>
            ) : (
              <ul className="admin-item-list">
                {semesters.map((semester) => (
                  <li key={semester.id} className="admin-item-row">
                    <div>
                      <strong>Semester {semester.semester_number}</strong>
                      <span className="admin-item-meta">
                        {courseMap.get(semester.course_id)
                          ? getCourseLabel(courseMap.get(semester.course_id)!)
                          : "Unknown course"}
                      </span>
                    </div>
                    <div className="admin-item-actions">
                      <span className={`admin-status-pill is-${semester.status}`}>{semester.status}</span>
                      <button
                        type="button"
                        className="admin-mini-btn"
                        disabled={isMutating}
                        onClick={() => handleToggleStatus("semesters", semester.id, semester.status)}
                      >
                        {semester.status === "published" ? "Set draft" : "Publish"}
                      </button>
                      <button
                        type="button"
                        className="admin-mini-btn is-danger"
                        disabled={isMutating}
                        onClick={() =>
                          handleDelete("semesters", semester.id, `Semester ${semester.semester_number}`)
                        }
                      >
                        Delete
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      )}

      {activeTab === "subjects" && (
        <div className="admin-panel">
          <form className="admin-editor-form" action={subjectFormAction}>
            <h3>Add subject</h3>
            {semesters.length === 0 ? (
              <div className="admin-setup-box">
                <p className="admin-empty">
                  No semesters found yet. First create <strong>University → Course → Semester</strong>, or click the quick setup button below to automatically create <strong>MAKAUT · B.Tech CSE · Semesters 1–8</strong>.
                </p>
                <div className="admin-setup-actions">
                  <button
                    type="button"
                    className="button button-primary admin-submit-btn"
                    disabled={isMutating}
                    onClick={handleQuickSetup}
                  >
                    {isMutating ? "Setting up..." : "Quick Setup: MAKAUT B.Tech CSE (Sem 1–8)"}
                  </button>
                  <button
                    type="button"
                    className="admin-mini-btn"
                    onClick={() => setActiveTab("universities")}
                  >
                    Add manually instead
                  </button>
                </div>
              </div>
            ) : (
              <>
                <div className="admin-form-grid">
                  <label>
                    Semester
                    <select name="semester_id" required defaultValue={semesters[0]?.id}>
                      {semesters.map((semester) => (
                        <option key={semester.id} value={semester.id}>
                          {getSemesterLabel(semester)}
                        </option>
                      ))}
                    </select>
                  </label>
                  <label>
                    Subject name
                    <input name="name" type="text" placeholder="Data Structures & Algorithms" required />
                  </label>
                  <label>
                    Subject code (optional)
                    <input name="code" type="text" placeholder="PCC-CS301" />
                  </label>
                  <label>
                    Subject type (optional)
                    <input name="subject_type" type="text" placeholder="Core / Elective" />
                  </label>
                  <label>
                    Credits (optional)
                    <input name="credits" type="number" step="0.5" min="0" placeholder="4" />
                  </label>
                  <label>
                    Status
                    <select name="status" defaultValue="draft">
                      <option value="draft">Draft</option>
                      <option value="published">Published</option>
                    </select>
                  </label>
                  <label className="admin-form-span">
                    Source notes (optional)
                    <input name="source_notes" type="text" placeholder="Reference note from syllabus" />
                  </label>
                </div>
                <StatusMessage state={subjectState} />
                <button className="button button-primary admin-submit-btn" type="submit" disabled={subjectPending}>
                  {subjectPending ? "Saving..." : "Add subject"}
                </button>
              </>
            )}
          </form>

          <div className="admin-list-card">
            <h3>Subjects ({subjects.length})</h3>
            {subjects.length === 0 ? (
              <p className="admin-empty">No subjects added yet.</p>
            ) : (
              <ul className="admin-item-list">
                {subjects.map((subject) => {
                  const sem = semesterMap.get(subject.semester_id);
                  const subjectResources = resources.filter(
                    (resource) => resource.subject_id === subject.id
                  );
                  const notesCount = subjectResources.filter(
                    (resource) => resource.resource_type === "notes"
                  ).length;
                  const pyqCount = subjectResources.filter(
                    (resource) => resource.resource_type === "pyq"
                  ).length;
                  const videoCount = subjectResources.filter(
                    (resource) => resource.resource_type === "video"
                  ).length;
                  const isExpanded = expandedSubjectId === subject.id;

                  return (
                    <li
                      key={subject.id}
                      className={`admin-subject-card${isExpanded ? " is-expanded" : ""}`}
                    >
                      <div className="admin-item-row admin-subject-row">
                        <div>
                          <strong>
                            {subject.code ? `${subject.code} — ` : ""}
                            {subject.name}
                          </strong>
                          <span className="admin-item-meta">
                            {sem ? getSemesterLabel(sem) : "Unknown semester"}
                            {subject.subject_type ? ` · ${subject.subject_type}` : ""}
                            {subject.credits != null ? ` · ${subject.credits} cr` : ""}
                          </span>
                          <div className="admin-subject-counts">
                            <span>Notes: {notesCount}</span>
                            <span>PYQ: {pyqCount}</span>
                            <span>Video: {videoCount}</span>
                          </div>
                        </div>
                        <div className="admin-item-actions">
                          <span className={`admin-status-pill is-${subject.status}`}>{subject.status}</span>
                          <button
                            type="button"
                            className={`admin-mini-btn${isExpanded ? " is-primary-outline" : ""}`}
                            aria-expanded={isExpanded}
                            onClick={() =>
                              setExpandedSubjectId(isExpanded ? null : subject.id)
                            }
                          >
                            {isExpanded ? "Hide uploads" : "Notes / PYQ / Video"}
                          </button>
                          <button
                            type="button"
                            className="admin-mini-btn"
                            disabled={isMutating}
                            onClick={() => handleToggleStatus("subjects", subject.id, subject.status)}
                          >
                            {subject.status === "published" ? "Set draft" : "Publish"}
                          </button>
                          <button
                            type="button"
                            className="admin-mini-btn is-danger"
                            disabled={isMutating}
                            onClick={() => handleDelete("subjects", subject.id, subject.name)}
                          >
                            Delete
                          </button>
                        </div>
                      </div>

                      {isExpanded && (
                        <SubjectResourcePanel
                          subject={subject}
                          resources={subjectResources}
                          isMutating={isMutating}
                          onPreviewFile={handlePreviewFile}
                          onToggleStatus={(id, status) =>
                            handleToggleStatus("resources", id, status)
                          }
                          onDelete={(id, title, storagePath) =>
                            handleDelete("resources", id, title, storagePath)
                          }
                          onFeedback={setActionFeedback}
                        />
                      )}
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        </div>
      )}

      {activeTab === "resources" && (
        <div className="admin-panel">
          <form className="admin-editor-form" onSubmit={handleResourceSubmit}>
            <h3>Upload resource or link</h3>
            <div className="admin-form-grid">
              <label>
                Assign to
                <select
                  value={targetType}
                  onChange={(event) =>
                    setTargetType(event.target.value as "subject" | "programming" | "dsa")
                  }
                >
                  <option value="subject">University Subject</option>
                  <option value="programming">Programming Skill</option>
                  <option value="dsa">DSA Topic</option>
                </select>
              </label>

              {targetType === "subject" && (
                <label>
                  Subject
                  {subjects.length === 0 ? (
                    <select name="subject_id" disabled defaultValue="">
                      <option value="">Add a subject first</option>
                    </select>
                  ) : (
                    <select name="subject_id" required defaultValue={subjects[0]?.id}>
                      {subjects.map((subject) => (
                        <option key={subject.id} value={subject.id}>
                          {getSubjectLabel(subject)}
                        </option>
                      ))}
                    </select>
                  )}
                </label>
              )}

              {targetType === "programming" && (
                <label>
                  Programming skill
                  <select name="programming_skill" required defaultValue="C">
                    {PROGRAMMING_SKILLS.map((skill) => (
                      <option key={skill} value={skill}>{skill}</option>
                    ))}
                  </select>
                </label>
              )}

              {targetType === "dsa" && (
                <label>
                  DSA topic
                  <input name="dsa_topic" type="text" placeholder="Arrays & Hashing" required />
                </label>
              )}

              <label>
                Resource type
                <select
                  name="resource_type"
                  value={resourceType}
                  onChange={(event) =>
                    setResourceType(event.target.value as ResourceRow["resource_type"])
                  }
                >
                  {RESOURCE_TYPES.map((type) => (
                    <option key={type.value} value={type.value}>{type.label}</option>
                  ))}
                </select>
              </label>

              {resourceType === "video" && (
                <label>
                  Video category
                  <select name="video_category" defaultValue="playlist" required>
                    {VIDEO_CATEGORIES.map((category) => (
                      <option key={category} value={category}>
                        {VIDEO_CATEGORY_LABELS[category]}
                      </option>
                    ))}
                  </select>
                </label>
              )}

              <label>
                Title
                <input name="title" type="text" placeholder="Unit 1 Handwritten Notes" required />
              </label>

              <label>
                Source
                <select
                  value={sourceType}
                  onChange={(event) => setSourceType(event.target.value as "file" | "url")}
                >
                  <option value="file">Upload file (PDF / Image, max 50 MB)</option>
                  <option value="url">External HTTPS link</option>
                </select>
              </label>

              {sourceType === "file" ? (
                <label>
                  File
                  <input
                    name="file"
                    type="file"
                    accept="application/pdf,image/jpeg,image/png,image/webp"
                    required
                  />
                </label>
              ) : (
                <label>
                  HTTPS URL
                  <input
                    name="external_url"
                    type="url"
                    placeholder="https://example.com/notes"
                    required
                  />
                </label>
              )}

              <label>
                Status
                <select name="status" defaultValue="draft">
                  <option value="draft">Draft</option>
                  <option value="published">Published</option>
                </select>
              </label>

              <label>
                Sort order
                <input name="sort_order" type="number" defaultValue={0} />
              </label>

              <label className="admin-form-span">
                Description (optional)
                <input name="description" type="text" placeholder="Short summary for students" />
              </label>
            </div>

            <StatusMessage state={resourceState} />
            <button
              className="button button-primary admin-submit-btn"
              type="submit"
              disabled={uploadingResource || (targetType === "subject" && subjects.length === 0)}
            >
              {uploadingResource ? "Uploading..." : "Save resource"}
            </button>
          </form>

          <div className="admin-list-card">
            <h3>Resources ({resources.length})</h3>
            {resources.length === 0 ? (
              <p className="admin-empty">No resources uploaded yet.</p>
            ) : (
              <ul className="admin-item-list">
                {resources.map((resource) => (
                  <li key={resource.id} className="admin-item-row">
                    <div>
                      <strong>{resource.title}</strong>
                      <span className="admin-item-meta">
                        {resource.resource_type.toUpperCase()}
                        {resource.video_category
                          ? ` · ${VIDEO_CATEGORY_LABELS[resource.video_category]}`
                          : ""}
                        {" · "}{getResourceTargetLabel(resource)} ·{" "}
                        {resource.storage_path ? "Uploaded file" : "External link"}
                      </span>
                    </div>
                    <div className="admin-item-actions">
                      <span className={`admin-status-pill is-${resource.status}`}>
                        {resource.status}
                      </span>
                      {resource.resource_type === "video" && (
                        <select
                          className="admin-mini-select"
                          aria-label={`Video category for ${resource.title}`}
                          value={resource.video_category ?? ""}
                          disabled={isMutating}
                          onChange={(event) =>
                            handleVideoCategoryChange(
                              resource.id,
                              event.target.value as VideoCategory
                            )
                          }
                        >
                          {!resource.video_category && (
                            <option value="" disabled>Choose category</option>
                          )}
                          {VIDEO_CATEGORIES.map((category) => (
                            <option key={category} value={category}>
                              {VIDEO_CATEGORY_LABELS[category]}
                            </option>
                          ))}
                        </select>
                      )}
                      {resource.storage_path ? (
                        <button
                          type="button"
                          className="admin-mini-btn"
                          disabled={isMutating}
                          onClick={() => handlePreviewFile(resource.storage_path!)}
                        >
                          Preview
                        </button>
                      ) : resource.external_url ? (
                        <a
                          className="admin-mini-btn"
                          href={resource.external_url}
                          target="_blank"
                          rel="noopener noreferrer"
                        >
                          Open
                        </a>
                      ) : null}
                      <button
                        type="button"
                        className="admin-mini-btn"
                        disabled={isMutating}
                        onClick={() =>
                          handleToggleStatus("resources", resource.id, resource.status)
                        }
                      >
                        {resource.status === "published" ? "Set draft" : "Publish"}
                      </button>
                      <button
                        type="button"
                        className="admin-mini-btn is-danger"
                        disabled={isMutating}
                        onClick={() =>
                          handleDelete(
                            "resources",
                            resource.id,
                            resource.title,
                            resource.storage_path
                          )
                        }
                      >
                        Delete
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
