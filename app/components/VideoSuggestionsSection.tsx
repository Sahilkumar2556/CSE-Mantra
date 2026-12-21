"use client";

import Image from "next/image";
import { useState } from "react";
import {
  VIDEO_CATEGORIES,
  VIDEO_CATEGORY_LABELS,
  type VideoCategory,
  type VideoRecommendation,
} from "../lib/video-recommendations";
import { getYouTubeThumbnailUrl, validateYouTubeUrl } from "../lib/youtube";

type VideoSuggestionsSectionProps = {
  recommendations: VideoRecommendation[];
};

function PlayIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" fill="none">
      <path d="M9 6.75v10.5L18 12 9 6.75Z" fill="currentColor" stroke="none" />
    </svg>
  );
}

function ExternalLinkIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 20 20" fill="none">
      <path d="M11.5 3.75h4.75V8.5m-.5-4.25L9 11" />
      <path d="M14.25 10.25v4.5a1.5 1.5 0 0 1-1.5 1.5h-7a1.5 1.5 0 0 1-1.5-1.5v-7a1.5 1.5 0 0 1 1.5-1.5h4.5" />
    </svg>
  );
}

function VideoThumbnail({ youtubeUrl }: { youtubeUrl: string }) {
  const [thumbnailFailed, setThumbnailFailed] = useState(false);
  const thumbnailUrl = getYouTubeThumbnailUrl(youtubeUrl);

  if (!thumbnailUrl || thumbnailFailed) {
    return (
      <div className="video-thumbnail-placeholder" role="img" aria-label="YouTube thumbnail unavailable">
        <span className="video-placeholder-play"><PlayIcon /></span>
        <span>Thumbnail unavailable</span>
      </div>
    );
  }

  return (
    <Image
      className="video-thumbnail-image"
      src={thumbnailUrl}
      alt=""
      fill
      sizes="(max-width: 760px) 100vw, (max-width: 1000px) 50vw, 33vw"
      unoptimized
      onError={() => setThumbnailFailed(true)}
    />
  );
}

function VideoRecommendationCard({ recommendation }: { recommendation: VideoRecommendation }) {
  const youtubeUrl = validateYouTubeUrl(recommendation.youtubeUrl);

  if (!youtubeUrl) {
    return null;
  }

  return (
    <article className="video-recommendation-card">
      <div className="video-thumbnail-frame">
        <VideoThumbnail youtubeUrl={youtubeUrl} />
      </div>
      <div className="video-recommendation-content">
        <h3>{recommendation.title}</h3>
        <p className="video-channel-name">{recommendation.channelName}</p>
        <a
          className="video-watch-link"
          href={youtubeUrl}
          target="_blank"
          rel="noopener noreferrer"
        >
          Watch on YouTube <ExternalLinkIcon />
        </a>
      </div>
    </article>
  );
}

export default function VideoSuggestionsSection({
  recommendations,
}: VideoSuggestionsSectionProps) {
  const [activeCategory, setActiveCategory] = useState<VideoCategory>(VIDEO_CATEGORIES[0]);

  const visibleRecommendations = recommendations
    .filter((recommendation) =>
      recommendation.status === "published" &&
      recommendation.category === activeCategory &&
      recommendation.title.trim() !== "" &&
      recommendation.channelName.trim() !== "" &&
      validateYouTubeUrl(recommendation.youtubeUrl) !== null
    )
    .sort((first, second) => first.sortOrder - second.sortOrder);

  const categoryCounts = new Map(
    VIDEO_CATEGORIES.map((category) => [
      category,
      recommendations.filter((recommendation) =>
        recommendation.status === "published" &&
        recommendation.category === category &&
        recommendation.title.trim() !== "" &&
        recommendation.channelName.trim() !== "" &&
        validateYouTubeUrl(recommendation.youtubeUrl) !== null
      ).length,
    ])
  );

  return (
    <section className="python-learning-section" aria-labelledby="python-videos-heading">
      <div className="python-section-heading">
        <p className="python-section-label">03 <span>WATCH &amp; LEARN</span></p>
        <h2 id="python-videos-heading">Video Suggestions</h2>
      </div>

      <div className="video-category-tabs" aria-label="Video categories">
        {VIDEO_CATEGORIES.map((category) => (
          <button
            className={`video-category-button${activeCategory === category ? " is-active" : ""}`}
            type="button"
            aria-pressed={activeCategory === category}
            key={category}
            onClick={() => setActiveCategory(category)}
          >
            {VIDEO_CATEGORY_LABELS[category]}
            <span>{categoryCounts.get(category) ?? 0}</span>
          </button>
        ))}
      </div>

      {visibleRecommendations.length > 0 ? (
        <div className="video-recommendation-grid">
          {visibleRecommendations.map((recommendation) => (
            <VideoRecommendationCard key={recommendation.id} recommendation={recommendation} />
          ))}
        </div>
      ) : (
        <div className="video-suggestions-empty">
          <span className="video-empty-icon"><PlayIcon /></span>
          <h3>No video recommendations yet</h3>
          <p>{VIDEO_CATEGORY_LABELS[activeCategory]} videos will appear here when recommendations are available.</p>
        </div>
      )}
    </section>
  );
}
