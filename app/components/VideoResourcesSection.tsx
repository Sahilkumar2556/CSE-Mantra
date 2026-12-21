"use client";

import { useState } from "react";
import {
  VIDEO_CATEGORIES,
  VIDEO_CATEGORY_LABELS,
  type VideoCategory,
} from "../lib/video-recommendations";

export type VideoResourceItem = {
  id: string;
  title: string;
  description: string | null;
  video_category: VideoCategory;
  href: string;
  isFile: boolean;
};

export default function VideoResourcesSection({
  videos,
  emptyMessage,
}: {
  videos: VideoResourceItem[];
  emptyMessage: string;
}) {
  const [activeCategory, setActiveCategory] = useState<VideoCategory>("one_shot");
  const activeVideos = videos.filter((video) => video.video_category === activeCategory);
  const categoryCounts = new Map(
    VIDEO_CATEGORIES.map((category) => [
      category,
      videos.filter((video) => video.video_category === category).length,
    ])
  );

  return (
    <>
      <div className="video-category-tabs" role="tablist" aria-label="Video categories">
        {VIDEO_CATEGORIES.map((category) => (
          <button
            className={`video-category-button${activeCategory === category ? " is-active" : ""}`}
            type="button"
            role="tab"
            id={`video-category-${category}`}
            aria-selected={activeCategory === category}
            aria-controls="published-video-resources"
            key={category}
            onClick={() => setActiveCategory(category)}
          >
            {VIDEO_CATEGORY_LABELS[category]}
            <span>{categoryCounts.get(category) ?? 0}</span>
          </button>
        ))}
      </div>

      <div
        id="published-video-resources"
        role="tabpanel"
        aria-labelledby={`video-category-${activeCategory}`}
      >
        {activeVideos.length > 0 ? (
          <div className="published-resource-list">
            {activeVideos.map((video) => (
              <article className="published-resource-card" key={video.id}>
                <span className="published-resource-type">
                  {VIDEO_CATEGORY_LABELS[video.video_category]}
                </span>
                <div className="published-resource-copy">
                  <h3>{video.title}</h3>
                  {video.description && <p>{video.description}</p>}
                </div>
                <a
                  className="video-watch-link"
                  href={video.href}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  {video.isFile ? "Open video" : "Watch video"}
                </a>
              </article>
            ))}
          </div>
        ) : (
          <div className="video-suggestions-empty">
            <h3>No {VIDEO_CATEGORY_LABELS[activeCategory].toLowerCase()} videos yet</h3>
            <p>{emptyMessage}</p>
          </div>
        )}
      </div>
    </>
  );
}
