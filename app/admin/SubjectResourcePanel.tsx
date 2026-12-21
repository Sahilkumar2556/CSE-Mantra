"use client";

import { useState, type FormEvent } from "react";
import { createSupabaseBrowserClient } from "../lib/supabase/browser";
import {
  createResourceAction,
  updateVideoCategoryAction,
  type ActionState,
} from "./content-actions";
import {
  VIDEO_CATEGORIES,
  VIDEO_CATEGORY_LABELS,
  type VideoCategory,
} from "../lib/video-recommendations";
import type { ResourceRow, SubjectRow } from "./AdminWorkspace";

const STORAGE_BUCKET = "cse-mantra-resources";
const MAX_FILE_SIZE = 52428800; // 50 MB
const ALLOWED_MIME_TYPES = new Set([
  "application/pdf",
  "image/jpeg",
  "image/png",
  "image/webp",
]);

type SubjectCategory = "notes" | "pyq" | "video";

const CATEGORY_TABS: Array<{ key: SubjectCategory; label: string; defaultSource: "file" | "url" }> = [
  { key: "notes", label: "Notes", defaultSource: "file" },
  { key: "pyq", label: "PYQ", defaultSource: "file" },
  { key: "video", label: "Video", defaultSource: "url" },
];

function sanitizeFilename(name: string) {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9._-]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}

type SubjectResourcePanelProps = {
  subject: SubjectRow;
  resources: ResourceRow[];
  isMutating: boolean;
  onPreviewFile: (storagePath: string) => void;
  onToggleStatus: (id: string, currentStatus: "draft" | "published") => void;
  onDelete: (id: string, title: string, storagePath?: string | null) => void;
  onFeedback: (state: ActionState) => void;
};

export default function SubjectResourcePanel({
  subject,
  resources,
  isMutating,
  onPreviewFile,
  onToggleStatus,
  onDelete,
  onFeedback,
}: SubjectResourcePanelProps) {
  const [category, setCategory] = useState<SubjectCategory>("notes");
  const [sourceType, setSourceType] = useState<"file" | "url">("file");
  const [submitting, setSubmitting] = useState(false);
  const [formState, setFormState] = useState<ActionState>(null);

  const filteredResources = resources.filter((item) => item.resource_type === category);
  const counts: Record<SubjectCategory, number> = {
    notes: resources.filter((item) => item.resource_type === "notes").length,
    pyq: resources.filter((item) => item.resource_type === "pyq").length,
    video: resources.filter((item) => item.resource_type === "video").length,
  };

  function handleCategoryChange(next: SubjectCategory) {
    setCategory(next);
    setSourceType(next === "video" ? "url" : "file");
    setFormState(null);
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const formData = new FormData(form);

    const title = String(formData.get("title") ?? "").trim();
    const description = String(formData.get("description") ?? "").trim();
    const status = String(formData.get("status") ?? "published");
    const videoCategory = String(formData.get("video_category") ?? "playlist");
    const externalUrl = String(formData.get("external_url") ?? "").trim();

    if (!title) {
      setFormState({ error: "Enter a title." });
      return;
    }

    setFormState(null);
    setSubmitting(true);

    try {
      let storagePath: string | undefined;

      if (sourceType === "file") {
        const file = formData.get("file");
        if (!(file instanceof File) || file.size === 0) {
          setFormState({ error: "Choose a PDF, JPEG, PNG, or WebP file to upload." });
          return;
        }
        if (!ALLOWED_MIME_TYPES.has(file.type)) {
          setFormState({ error: "Only PDF, JPEG, PNG, and WebP files are allowed." });
          return;
        }
        if (file.size > MAX_FILE_SIZE) {
          setFormState({ error: "File exceeds the 50 MB upload limit." });
          return;
        }

        const uniqueName = `${Date.now()}-${sanitizeFilename(file.name || "resource")}`;
        storagePath = `subjects/${subject.id}/${category}/${uniqueName}`;

        const supabase = createSupabaseBrowserClient();
        const { error: uploadError } = await supabase.storage
          .from(STORAGE_BUCKET)
          .upload(storagePath, file, {
            cacheControl: "3600",
            upsert: false,
            contentType: file.type,
          });

        if (uploadError) {
          setFormState({ error: `Upload failed: ${uploadError.message}` });
          return;
        }
      }

      const result = await createResourceAction({
        targetType: "subject",
        subjectId: subject.id,
        resourceType: category,
        videoCategory: category === "video" ? videoCategory : undefined,
        title,
        description,
        sourceType,
        storagePath,
        externalUrl,
        status,
        sortOrder: 0,
      });

      setFormState(result);
      if (result?.ok) {
        form.reset();
      }
    } catch (error) {
      setFormState({
        error: error instanceof Error ? error.message : "Could not save resource.",
      });
    } finally {
      setSubmitting(false);
    }
  }

  async function handleVideoCategoryChange(resourceId: string, nextCategory: VideoCategory) {
    const result = await updateVideoCategoryAction(resourceId, nextCategory);
    onFeedback(result);
  }

  return (
    <div className="admin-subject-drawer">
      <div className="admin-subtabs" role="tablist" aria-label={`${subject.name} resources`}>
        {CATEGORY_TABS.map((tab) => (
          <button
            key={tab.key}
            type="button"
            role="tab"
            aria-selected={category === tab.key}
            className={`admin-subtab${category === tab.key ? " is-active" : ""}`}
            onClick={() => handleCategoryChange(tab.key)}
          >
            {tab.label}
            <span>{counts[tab.key]}</span>
          </button>
        ))}
      </div>

      <form className="admin-subject-upload-form" onSubmit={handleSubmit}>
        <div className="admin-form-grid">
          <label>
            Title ({category === "pyq" ? "e.g. 2024 End Sem PYQ" : category === "video" ? "e.g. Full Playlist / One-Shot" : "e.g. Unit 1 Notes"})
            <input
              name="title"
              type="text"
              placeholder={
                category === "pyq"
                  ? "2024 End Semester Paper"
                  : category === "video"
                    ? "Complete One-Shot Lecture"
                    : "Unit 1 Handwritten Notes"
              }
              required
            />
          </label>

          <label>
            Source
            <select
              value={sourceType}
              onChange={(event) => setSourceType(event.target.value as "file" | "url")}
            >
              {category === "video" ? (
                <>
                  <option value="url">Video / YouTube HTTPS link</option>
                  <option value="file">Upload file (PDF / Image)</option>
                </>
              ) : (
                <>
                  <option value="file">Upload file (PDF / Image, max 50 MB)</option>
                  <option value="url">External HTTPS link</option>
                </>
              )}
            </select>
          </label>

          {category === "video" && (
            <label>
              Video category
              <select name="video_category" defaultValue="playlist" required>
                {VIDEO_CATEGORIES.map((item) => (
                  <option key={item} value={item}>
                    {VIDEO_CATEGORY_LABELS[item]}
                  </option>
                ))}
              </select>
            </label>
          )}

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
                placeholder={
                  category === "video"
                    ? "https://www.youtube.com/watch?v=..."
                    : "https://example.com/resource"
                }
                required
              />
            </label>
          )}

          <label>
            Status
            <select name="status" defaultValue="published">
              <option value="published">Published</option>
              <option value="draft">Draft</option>
            </select>
          </label>

          <label className={category === "video" ? "" : "admin-form-span"}>
            Description (optional)
            <input name="description" type="text" placeholder="Short note for students" />
          </label>
        </div>

        {formState?.error && (
          <p className="admin-feedback admin-feedback-error" role="alert">
            {formState.error}
          </p>
        )}
        {formState?.message && (
          <p className="admin-feedback admin-feedback-success" role="status">
            {formState.message}
          </p>
        )}

        <button
          className="button button-primary admin-submit-btn"
          type="submit"
          disabled={submitting}
        >
          {submitting
            ? "Uploading..."
            : `Upload ${category === "pyq" ? "PYQ" : category === "video" ? "Video" : "Notes"}`}
        </button>
      </form>

      <div className="admin-subject-resource-list">
        {filteredResources.length === 0 ? (
          <p className="admin-empty">
            No {category === "pyq" ? "PYQs" : category === "video" ? "videos" : "notes"} uploaded for this subject yet.
          </p>
        ) : (
          <ul className="admin-item-list">
            {filteredResources.map((resource) => (
              <li key={resource.id} className="admin-item-row">
                <div>
                  <strong>{resource.title}</strong>
                  <span className="admin-item-meta">
                    {resource.video_category
                      ? `${VIDEO_CATEGORY_LABELS[resource.video_category]} · `
                      : ""}
                    {resource.storage_path ? "Uploaded file" : "External link"}
                    {resource.description ? ` · ${resource.description}` : ""}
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
                      {VIDEO_CATEGORIES.map((item) => (
                        <option key={item} value={item}>
                          {VIDEO_CATEGORY_LABELS[item]}
                        </option>
                      ))}
                    </select>
                  )}
                  {resource.storage_path ? (
                    <button
                      type="button"
                      className="admin-mini-btn"
                      disabled={isMutating}
                      onClick={() => onPreviewFile(resource.storage_path!)}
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
                    onClick={() => onToggleStatus(resource.id, resource.status)}
                  >
                    {resource.status === "published" ? "Set draft" : "Publish"}
                  </button>
                  <button
                    type="button"
                    className="admin-mini-btn is-danger"
                    disabled={isMutating}
                    onClick={() => onDelete(resource.id, resource.title, resource.storage_path)}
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
  );
}
