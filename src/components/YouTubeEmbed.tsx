interface YouTubeEmbedProps {
  url: string;
  title?: string;
  className?: string;
}

/** Extracts a YouTube video ID from a wide variety of URL shapes. */
export function getYouTubeId(url: string): string | null {
  if (!url) return null;
  try {
    const u = new URL(url.trim());
    const host = u.hostname.replace(/^www\./, "");
    if (host === "youtu.be") return u.pathname.slice(1).split("/")[0] || null;
    if (host.endsWith("youtube.com") || host.endsWith("youtube-nocookie.com")) {
      if (u.pathname === "/watch") return u.searchParams.get("v");
      const parts = u.pathname.split("/").filter(Boolean);
      // /embed/ID, /shorts/ID, /live/ID, /v/ID
      if (["embed", "shorts", "live", "v"].includes(parts[0])) return parts[1] || null;
    }
    return null;
  } catch {
    // Maybe it's already just an ID
    return /^[a-zA-Z0-9_-]{11}$/.test(url.trim()) ? url.trim() : null;
  }
}

export const YouTubeEmbed = ({ url, title = "YouTube video", className = "" }: YouTubeEmbedProps) => {
  const id = getYouTubeId(url);
  if (!id) return null;
  const src = `https://www.youtube-nocookie.com/embed/${id}?autoplay=1&mute=1&playsinline=1&rel=0&modestbranding=1`;
  return (
    <div className={`relative w-full overflow-hidden ${className}`} style={{ aspectRatio: "16 / 9" }}>
      <iframe
        src={src}
        title={title}
        loading="lazy"
        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
        allowFullScreen
        referrerPolicy="strict-origin-when-cross-origin"
        className="absolute inset-0 h-full w-full border-0"
      />
    </div>
  );
};
