"use client";

import { useState } from "react";
import { VIDEO_CATEGORY_LABELS, type VideoCategory } from "../../../../lib/video-recommendations";

export type SubjectResourceViewItem = {
  id: string;
  resource_type: "syllabus" | "notes" | "video" | "pyq" | "other";
  video_category: VideoCategory | null;
  title: string;
  description: string | null;
  href: string;
  isFile: boolean;
};

type TabKey = "notes" | "pyq" | "video" | "other";

export default function SubjectResourcesTabs({
  subjectId,
  subjectName,
  resources,
}: {
  subjectId: string;
  subjectName: string;
  resources: SubjectResourceViewItem[];
}) {
  const notes = resources.filter((item) => item.resource_type === "notes");
  const pyqs = resources.filter((item) => item.resource_type === "pyq");
  const videos = resources.filter((item) => item.resource_type === "video");
  const others = resources.filter(
    (item) => item.resource_type === "syllabus" || item.resource_type === "other"
  );

  const tabs: Array<{ key: TabKey; label: string; items: SubjectResourceViewItem[] }> = [
    { key: "notes", label: "Notes", items: notes },
    { key: "pyq", label: "PYQ", items: pyqs },
    { key: "video", label: "Video Suggestions", items: videos },
  ];

  if (others.length > 0) {
    tabs.push({ key: "other", label: "Syllabus & Other", items: others });
  }

  const defaultTab = tabs.find((tab) => tab.items.length > 0)?.key ?? "notes";
  const [activeTab, setActiveTab] = useState<TabKey>(defaultTab);
  const currentTab = tabs.find((tab) => tab.key === activeTab) ?? tabs[0];

  return (
    <div className="semester-subject-resources">
      <div
        className="semester-resource-tabs"
        role="tablist"
        aria-label={`Resources for ${subjectName}`}
      >
        {tabs.map((tab) => (
          <button
            key={tab.key}
            type="button"
            role="tab"
            id={`${subjectId}-${tab.key}-tab`}
            aria-selected={currentTab.key === tab.key}
            className={`semester-resource-tab${currentTab.key === tab.key ? " is-active" : ""}`}
            onClick={() => setActiveTab(tab.key)}
          >
            {tab.label}
            <span>{tab.items.length}</span>
          </button>
        ))}
      </div>

      <div
        role="tabpanel"
        aria-labelledby={`${subjectId}-${currentTab.key}-tab`}
        className="semester-resource-panel"
      >
        {currentTab.items.length === 0 ? (
          <p className="semester-resource-empty">
            No published {currentTab.label.toLowerCase()} for this subject yet.
          </p>
        ) : (
          <div className="published-resource-list">
            {currentTab.items.map((item) => (
              <article className="published-resource-card" key={item.id}>
                <span className="published-resource-type">
                  {item.resource_type === "video" && item.video_category
                    ? VIDEO_CATEGORY_LABELS[item.video_category]
                    : item.resource_type === "pyq"
                      ? "PYQ"
                      : item.resource_type === "syllabus"
                        ? "Syllabus"
                        : item.resource_type === "notes"
                          ? "Notes"
                          : "Resource"}
                </span>
                <div className="published-resource-copy">
                  <h3>{item.title}</h3>
                  {item.description && <p>{item.description}</p>}
                </div>
                <a
                  className="video-watch-link"
                  href={item.href}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  {item.resource_type === "video" && !item.isFile
                    ? "Watch video"
                    : item.isFile
                      ? "Open file"
                      : "Open resource"}
                </a>
              </article>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
