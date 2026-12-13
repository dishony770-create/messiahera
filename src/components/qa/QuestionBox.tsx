import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowUp, Sparkles, Loader2, ArrowUpRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { starterQuestions } from "@/lib/qa";
export function QuestionBox({
  initial = "",
  busy = false,
  onAsk,
}: {
  initial?: string;
  busy?: boolean;
  onAsk?: (question: string, source: "geula_ai" | "popular_chip") => void;
}) {
  const [question, setQuestion] = useState(initial);
  const [suggestions, setSuggestions] = useState(starterQuestions.map(question=>({question,label:question})));
  const [popular, setPopular] = useState(false);
  const navigate = useNavigate();
  useEffect(() => {
    setQuestion(initial);
  }, [initial]);
  useEffect(() => {
    let active = true;
    supabase
      .from("qa_items")
      .select("question,short_title,search_count")
      .eq("published", true)
      .order("search_count", { ascending: false })
      .order("created_at")
      .limit(3)
      .then(({ data }) => {
        if (active && data?.length === 3) {
          setSuggestions(data.map((i) => ({question:i.question,label:i.short_title?.trim() || i.question})));
          setPopular(data.every((i) => i.search_count > 0));
        }
      });
    return () => {
      active = false;
    };
  }, []);
  const ask = (q: string, source: "geula_ai" | "popular_chip" = "geula_ai") => {
    if (q.trim().length < 5 || busy) return;
    if (onAsk) onAsk(q.trim(), source);
    else navigate(`/qa?q=${encodeURIComponent(q.trim())}&source=${source}`);
  };
  return (
    <div
      lang="en"
      dir="ltr"
      className="qa-assistant mx-auto w-full max-w-3xl text-left tracking-normal"
    >
      <div className="mb-3 flex items-center justify-center gap-2">
        <span className="qa-avatar relative flex h-10 w-10 items-center justify-center rounded-full">
          <Sparkles className="relative h-4 w-4" aria-hidden="true" />
        </span>
        <span className="text-sm font-semibold text-foreground">Geula AI <span className="font-normal text-muted-foreground">· your guide</span></span>
      </div>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          ask(question);
        }}
        className="qa-input-shell group relative rounded-[2rem] p-[2px] transition-shadow"
      >
        <div className="qa-input-surface flex items-center gap-2 rounded-[1.9rem] py-2 pl-5 pr-2 sm:pl-6">
          <label className="min-w-0 flex-1">
            <span className="sr-only">Your question</span>
            <textarea
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  ask(question);
                }
              }}
              rows={1}
              maxLength={500}
              placeholder="Ask Geula anything..."
              className="block min-h-12 w-full resize-none bg-transparent py-3 text-base leading-relaxed text-foreground placeholder:text-muted-foreground focus:outline-none"
            />
          </label>
          <Button
            type="submit"
            disabled={busy || question.trim().length < 5}
            size="icon"
            aria-label="Ask question"
            title="Ask question"
            className="qa-send h-12 w-12 shrink-0 rounded-full transition-transform motion-safe:hover:scale-105"
          >
            {busy ? <Loader2 className="h-5 w-5 motion-safe:animate-spin" /> : <ArrowUp className="h-5 w-5" />}
          </Button>
        </div>
      </form>
      <div className="mt-4 text-center text-xs text-muted-foreground">
        {popular ? "Popular questions" : "Questions to explore"}
      </div>
      <div className="mt-2 flex flex-wrap justify-center gap-2">
        {suggestions.map((q) => (
          <Button
            key={q.question}
            variant="ghost"
            disabled={busy}
            onClick={() => ask(q.question, "popular_chip")}
            className="qa-suggestion h-auto min-h-12 max-w-full gap-2 whitespace-normal rounded-3xl border px-4 py-3 text-left text-xs font-normal leading-snug transition-all motion-safe:hover:-translate-y-0.5"
          >
            <span className="min-w-0 line-clamp-2">{q.label}</span>
            <ArrowUpRight className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          </Button>
        ))}
      </div>
    </div>
  );
}
