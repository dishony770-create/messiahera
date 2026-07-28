import { useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useTranslation } from "react-i18next";
import { getYouTubeId } from "@/components/YouTubeEmbed";

export type CarouselVideo = {
  title?: string;
  youtube_url: string;
};

interface VideoCarouselProps {
  items: CarouselVideo[];
}

// Load the YouTube IFrame API once per page
let ytApiPromise: Promise<void> | null = null;
const loadYouTubeApi = (): Promise<void> => {
  if (typeof window === "undefined") return Promise.resolve();
  const w = window as unknown as { YT?: { Player: unknown }; onYouTubeIframeAPIReady?: () => void };
  if (w.YT && w.YT.Player) return Promise.resolve();
  if (ytApiPromise) return ytApiPromise;
  ytApiPromise = new Promise((resolve) => {
    const tag = document.createElement("script");
    tag.src = "https://www.youtube.com/iframe_api";
    tag.async = true;
    const prev = w.onYouTubeIframeAPIReady;
    w.onYouTubeIframeAPIReady = () => {
      prev?.();
      resolve();
    };
    document.head.appendChild(tag);
  });
  return ytApiPromise;
};

/**
 * Auto-advancing YouTube carousel that advances only when the current
 * video ends, then smoothly fades to the next one and starts it.
 */
export const VideoCarousel = ({ items }: VideoCarouselProps) => {
  const { t } = useTranslation("common");
  const valid = items.filter((v) => v && getYouTubeId(v.youtube_url));
  const [idx, setIdx] = useState(0);
  const [transitioning, setTransitioning] = useState(false);
  const playerRef = useRef<any>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const total = valid.length;
  const idxRef = useRef(0);
  idxRef.current = idx;

  const goTo = (target: number) => {
    if (total === 0) return;
    const safe = ((target % total) + total) % total;
    if (safe === idxRef.current) return;
    setTransitioning(true);
    // Wait for fade-out to complete, then swap source & fade back in
    window.setTimeout(() => {
      setIdx(safe);
      const id = getYouTubeId(valid[safe].youtube_url)!;
      const p = playerRef.current;
      if (p && typeof p.loadVideoById === "function") {
        try {
          p.loadVideoById({ videoId: id });
          // Ensure muted so autoplay is allowed on all browsers
          p.mute?.();
          p.playVideo?.();
        } catch {
          /* ignore */
        }
      }
      // Give the iframe a tick before fading back in
      window.setTimeout(() => setTransitioning(false), 60);
    }, 700);
  };

  const next = () => goTo(idxRef.current + 1);
  const prev = () => goTo(idxRef.current - 1);

  // Initialize the YT.Player once
  useEffect(() => {
    if (total === 0) return;
    let cancelled = false;
    let player: any = null;
    loadYouTubeApi().then(() => {
      if (cancelled) return;
      const w = window as any;
      const firstId = getYouTubeId(valid[0].youtube_url);
      if (!firstId || !containerRef.current) return;
      player = new w.YT.Player(containerRef.current, {
        // Privacy-enhanced domain: avoids third-party tracking cookies
        host: "https://www.youtube-nocookie.com",
        videoId: firstId,
        playerVars: {
          autoplay: 1,
          mute: 1,
          playsinline: 1,
          rel: 0,
          modestbranding: 1,
          controls: 1,
        },
        events: {
          onReady: (e: any) => {
            try {
              e.target.mute();
              e.target.playVideo();
            } catch {
              /* ignore */
            }
          },
          onStateChange: (e: any) => {
            // 0 = ended
            if (e.data === 0) {
              goTo(idxRef.current + 1);
            }
          },
        },
      });
      playerRef.current = player;
    });
    return () => {
      cancelled = true;
      try {
        playerRef.current?.destroy?.();
      } catch {
        /* ignore */
      }
      playerRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [total]);

  if (total === 0) return null;

  return (
    <div className="relative mx-auto max-w-5xl">
      <div
        className="relative overflow-hidden rounded-sm shadow-elegant ring-1 ring-accent/30"
        style={{ aspectRatio: "16 / 9" }}
      >
        <div
          className={`absolute inset-0 transition-all duration-700 ease-out ${
            transitioning ? "opacity-0 scale-[0.98] translate-y-2" : "opacity-100 scale-100 translate-y-0"
          }`}
        >
          {/* YT.Player replaces this div with an iframe */}
          <div ref={containerRef} className="h-full w-full" />
        </div>
      </div>

      {valid[idx]?.title && (
        <p
          className={`mt-4 text-center font-serif text-lg text-foreground/80 transition-opacity duration-500 ${
            transitioning ? "opacity-0" : "opacity-100"
          }`}
        >
          {valid[idx].title}
        </p>
      )}

      {total > 1 && (
        <div className="mt-6 flex items-center justify-center gap-4">
          <button
            type="button"
            onClick={prev}
            aria-label={t("previousVideo")}
            className="flex h-10 w-10 items-center justify-center rounded-full border border-accent/40 bg-card text-primary shadow-soft transition-all hover:scale-110 hover:border-accent hover:bg-accent hover:text-accent-foreground md:h-12 md:w-12"
          >
            <ChevronLeft className="h-4 w-4 md:h-5 md:w-5" />
          </button>

          <div className="flex items-center gap-2">
            {valid.map((_, i) => (
              <button
                key={i}
                type="button"
                onClick={() => goTo(i)}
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
            aria-label={t("nextVideo")}
            className="flex h-10 w-10 items-center justify-center rounded-full border border-accent/40 bg-card text-primary shadow-soft transition-all hover:scale-110 hover:border-accent hover:bg-accent hover:text-accent-foreground md:h-12 md:w-12"
          >
            <ChevronRight className="h-4 w-4 md:h-5 md:w-5" />
          </button>
        </div>
      )}
    </div>
  );
};
