const YOUTUBE_HOSTS = new Set([
  "youtube.com",
  "www.youtube.com",
  "m.youtube.com",
  "music.youtube.com",
  "youtu.be",
  "youtube-nocookie.com",
  "www.youtube-nocookie.com",
]);

const VIDEO_ID_PATTERN = /^[A-Za-z0-9_-]{11}$/;
const PLAYLIST_ID_PATTERN = /^[A-Za-z0-9_-]{10,}$/;

type ParsedYouTubeUrl = {
  href: string;
  videoId: string | null;
};

function parseYouTubeUrl(value: string): ParsedYouTubeUrl | null {
  const originalUrl = value.trim();

  if (!originalUrl) {
    return null;
  }

  let url: URL;

  try {
    url = new URL(originalUrl);
  } catch {
    return null;
  }

  const host = url.hostname.toLowerCase();

  if (
    url.protocol !== "https:" ||
    !YOUTUBE_HOSTS.has(host) ||
    url.username ||
    url.password ||
    url.port
  ) {
    return null;
  }

  let videoId: string | null = null;

  if (host === "youtu.be") {
    videoId = url.pathname.split("/").filter(Boolean)[0] ?? null;
  } else if (url.pathname === "/watch") {
    videoId = url.searchParams.get("v");
  } else {
    const videoPath = url.pathname.match(/^\/(?:embed|shorts|live)\/([^/]+)/);
    videoId = videoPath?.[1] ?? null;
  }

  const hasVideoId = videoId !== null && VIDEO_ID_PATTERN.test(videoId);
  const playlistId = url.searchParams.get("list");
  const isPlaylistPath = ["/playlist", "/watch", "/embed/videoseries"].includes(url.pathname);
  const hasPlaylistId =
    isPlaylistPath &&
    playlistId !== null &&
    PLAYLIST_ID_PATTERN.test(playlistId);

  if (!hasVideoId && !hasPlaylistId) {
    return null;
  }

  return {
    href: originalUrl,
    videoId: hasVideoId ? videoId : null,
  };
}

export function validateYouTubeUrl(value: string): string | null {
  return parseYouTubeUrl(value)?.href ?? null;
}

export function getYouTubeThumbnailUrl(value: string): string | null {
  const parsed = parseYouTubeUrl(value);

  if (!parsed?.videoId) {
    return null;
  }

  return `https://img.youtube.com/vi/${parsed.videoId}/hqdefault.jpg`;
}
