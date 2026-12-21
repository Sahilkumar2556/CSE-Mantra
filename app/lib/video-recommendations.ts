import { PROGRAMMING_SKILLS, type ProgrammingSkill } from "./programming";

export const VIDEO_SKILLS = PROGRAMMING_SKILLS;

export const VIDEO_CATEGORIES = [
  "one_shot",
  "playlist",
  "revision",
] as const;

export type VideoSkill = ProgrammingSkill;
export type VideoCategory = (typeof VIDEO_CATEGORIES)[number];
export type VideoStatus = "draft" | "published";

export const VIDEO_CATEGORY_LABELS: Record<VideoCategory, string> = {
  one_shot: "One Shot",
  playlist: "Playlist",
  revision: "Revision",
};

export type VideoRecommendation = {
  id: string;
  youtubeUrl: string;
  title: string;
  channelName: string;
  category: VideoCategory;
  skill: VideoSkill;
  sortOrder: number;
  status: VideoStatus;
};

// Intentionally empty until recommendations are supplied and approved.
export const videoRecommendations: VideoRecommendation[] = [];
