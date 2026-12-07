import { PROGRAMMING_SKILLS, type ProgrammingSkill } from "./programming";

export const VIDEO_SKILLS = PROGRAMMING_SKILLS;

export const VIDEO_CATEGORIES = [
  "Complete Playlist",
  "One Shot",
  "Revision",
] as const;

export type VideoSkill = ProgrammingSkill;
export type VideoCategory = (typeof VIDEO_CATEGORIES)[number];
export type VideoStatus = "draft" | "published";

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
