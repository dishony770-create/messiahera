import { useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { getYouTubeId } from "@/components/YouTubeEmbed";

export type CarouselVideo = {
  title?: string;
  youtube_url: string;
};

interface VideoCarouselProps {
  items: CarouselVideo[];
  /** Auto-advance interval in ms. Default 10000. */
  intervalMs?: number;
}

/**
 * Auto-advancing YouTube carousel.
 * - Plays current video muted & inline, advances every `intervalMs`.
 * - Smooth crossfade + subtle slide on transition.
 * - Preloads the next video iframe so the transition feels seamless.
 * - Pauses auto-advance on hover/focus.
 */
export const VideoCarousel = ({ items, intervalMs = 10000 }: VideoCarouselProps) => {
  const valid = items.filter((v) => v && getYouTubeId(v.youtube_url));
  const [idx, setIdx] = useState(0);
  const [paused, setPaused] = useState(false);
  const timerRef = useRef<number | null>(null);

  const total = valid.length;
  const next = () => setIdx((i) => (i + 1) % total);
  const prev = () => setIdx((i) => (i - 1 + total) % total);

  useEffect(() => {
    if (total < 2 || paused) return;
    timerRef.current = window.setTimeout(next, intervalMs);
    return () => {
      if (timerRef.current) window.clearTimeout(timerRef.current);
    };
  }, [idx, paused, total, intervalMs]);

  if (total === 0) return null;

  const nextIdx = (idx + 1) % total;
  const buildSrc = (url: string, active: boolean) => {
    const id = getYouTubeId(url);
    if (!id) return "";
    const base = `https://www.youtube-nocookie.com/embed/${id}`;
    const params = new URLSearchParams({
      autoplay: active ? "1" : "0",
      mute: "1",
      playsinline: "1",
      loop: "1",
      playlist: id,
      controls: "1",
      rel: "0",
      modestbranding: "1",
    });
    return `${base}?${params.toString()}`;
  };

  return (
    <div
      className="relative mx-auto max-w-5xl"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      <div
        className="relative overflow-hidden rounded-sm shadow-elegant ring-1 ring-accent/30"
        style={{ aspectRatio: "16 / 9" }}
      >
        {valid.map((v, i) => {
          const isActive = i === idx;
          const isNext = i === nextIdx;
          // Mount only active + next to keep DOM small while preserving smooth transitions
          if (!isActive && !isNext) return null;
          return (
            <div
              key={`${v.youtube_url}-${i}`}
              className={`absolute inset-0 transition-all duration-700 ease-out ${
                isActive
                  ? "opacity-100 translate-y-0 z-10"
                  : "opacity-0 translate-y-2 z-0 pointer-events-none"
              }`}
              aria-hidden={!isActive}
            >
              <iframe
                src={buildSrc(v.youtube_url, isActive)}
                title={v.title || `Video ${i + 1}`}
                loading="lazy"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                allowFullScreen
                referrerPolicy="strict-origin-when-cross-origin"
                className="h-full w-full border-0"
              />
            </div>
          );
        })}
      </div>

      {valid[idx]?.title && (
        <p className="mt-4 text-center font-serif text-lg text-foreground/80">
          {valid[idx].title}
        </p>
      )}

      {total > 1 && (
        <>
          <div className="mt-6 flex items-center justify-center gap-4">
            <button
              type="button"
              onClick={prev}
              aria-label="Previous video"
              className="flex h-10 w-10 items-center justify-center rounded-full border border-accent/40 bg-card text-primary shadow-soft transition-all hover:scale-110 hover:border-accent hover:bg-accent hover:text-accent-foreground md:h-12 md:w-12"
            >
              <ChevronLeft className="h-4 w-4 md:h-5 md:w-5" />
            </button>

            <div className="flex items-center gap-2">
              {valid.map((_, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => setIdx(i)}
                  aria-label={`Go to video ${i + 1}`}
                  className={`h-2 rounded-full transition-all ${
                    i === idx ? "w-6 bg-accent" : "w-2 bg-accent/40 hover:bg-accent/60"
                  }`}
                />
              ))}
            </div>

            <button
              type="button"
              onClick={next}
              aria-label="Next video"
              className="flex h-10 w-10 items-center justify-center rounded-full border border-accent/40 bg-card text-primary shadow-soft transition-all hover:scale-110 hover:border-accent hover:bg-accent hover:text-accent-foreground md:h-12 md:w-12"
            >
              <ChevronRight className="h-4 w-4 md:h-5 md:w-5" />
            </button>
          </div>
        </>
      )}
    </div>
  );
};
