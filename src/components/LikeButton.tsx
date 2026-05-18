import { useEffect, useState } from "react";
import { Heart } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { cn } from "@/lib/utils";

type Props = {
  articleId: string;
  className?: string;
};

const storageKey = (id: string) => `liked:${id}`;

export const LikeButton = ({ articleId, className }: Props) => {
  const [likes, setLikes] = useState<number>(0);
  const [liked, setLiked] = useState<boolean>(false);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    setLiked(!!localStorage.getItem(storageKey(articleId)));
    let cancelled = false;
    supabase
      .from("article_likes")
      .select("likes")
      .eq("article_id", articleId)
      .maybeSingle()
      .then(({ data }) => {
        if (!cancelled) setLikes(Number(data?.likes ?? 0));
      });
    return () => {
      cancelled = true;
    };
  }, [articleId]);

  const toggle = async () => {
    if (busy) return;
    setBusy(true);
    const wasLiked = liked;
    // Optimistic update
    setLiked(!wasLiked);
    setLikes((n) => Math.max(0, n + (wasLiked ? -1 : 1)));
    const rpc = wasLiked ? "decrement_article_like" : "increment_article_like";
    const { data, error } = await supabase.rpc(rpc, { _article_id: articleId });
    if (error) {
      // Rollback
      setLiked(wasLiked);
      setLikes((n) => Math.max(0, n + (wasLiked ? 1 : -1)));
    } else {
      if (typeof data === "number") setLikes(data);
      if (wasLiked) localStorage.removeItem(storageKey(articleId));
      else localStorage.setItem(storageKey(articleId), "1");
    }
    setBusy(false);
  };

  return (
    <button
      type="button"
      onClick={toggle}
      aria-pressed={liked}
      aria-label={liked ? "בטל לייק" : "סמן לייק"}
      className={cn(
        "inline-flex items-center gap-2 rounded-full border border-border bg-card px-4 py-2 text-sm font-sans transition-all",
        "hover:shadow-md hover:border-burgundy-rich/40 disabled:opacity-60",
        liked && "border-burgundy-rich/60 bg-burgundy-rich/5 text-burgundy-rich",
        className,
      )}
      disabled={busy}
    >
      <Heart
        className={cn("h-4 w-4 transition-transform", liked && "fill-current scale-110")}
      />
      <span className="tabular-nums">{likes}</span>
    </button>
  );
};
