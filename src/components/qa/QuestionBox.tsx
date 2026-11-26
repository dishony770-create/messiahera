import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowUp, Sparkles } from "lucide-react";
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
  onAsk?: (question: string) => void;
}) {
  const [question, setQuestion] = useState(initial);
  const [suggestions, setSuggestions] = useState(starterQuestions);
  const [popular, setPopular] = useState(false);
  const navigate = useNavigate();
  useEffect(() => {
    setQuestion(initial);
  }, [initial]);
  useEffect(() => {
    let active = true;
    supabase
      .from("qa_items")
      .select("question,search_count")
      .eq("published", true)
      .order("search_count", { ascending: false })
      .order("created_at")
      .limit(3)
      .then(({ data }) => {
        if (active && data?.length === 3) {
          setSuggestions(data.map((i) => i.question));
          setPopular(data.every((i) => i.search_count > 0));
        }
      });
    return () => {
      active = false;
    };
  }, []);
  const ask = (q: string) => {
    if (q.trim().length < 5 || busy) return;
    if (onAsk) onAsk(q.trim());
    else navigate(`/qa?q=${encodeURIComponent(q.trim())}`);
  };
  return (
    <div
      lang="en"
      dir="ltr"
      className="mx-auto w-full max-w-3xl text-left tracking-normal"
    >
      <div className="mb-3 flex items-center justify-center gap-2">
        <span className="relative flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br from-primary to-accent text-primary-foreground shadow-soft">
          <span aria-hidden="true" className="absolute inset-0 animate-ping rounded-full bg-accent/30 [animation-duration:2.5s]" />
          <Sparkles className="relative h-4 w-4" aria-hidden="true" />
        </span>
        <span className="text-sm font-semibold text-foreground">Geula <span className="font-normal text-muted-foreground">· your AI guide</span></span>
      </div>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          ask(question);
        }}
        className="group relative rounded-full bg-gradient-to-r from-primary via-accent to-primary bg-[length:200%_100%] p-[2px] shadow-soft transition-shadow animate-[qa-flow_6s_linear_infinite] focus-within:shadow-lg"
      >
        <div className="flex items-center gap-2 rounded-full bg-card py-1.5 pl-5 pr-1.5">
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
              className="block w-full resize-none bg-transparent py-2 text-base leading-relaxed text-foreground placeholder:text-muted-foreground focus:outline-none"
            />
          </label>
          <Button
            type="submit"
            disabled={busy || question.trim().length < 5}
            size="icon"
            aria-label="Ask question"
            title="Ask question"
            className="h-11 w-11 shrink-0 rounded-full bg-gradient-to-br from-primary to-accent transition-transform hover:scale-110"
          >
            <ArrowUp className="h-5 w-5" />
          </Button>
        </div>
      </form>
      <div className="mt-4 text-center text-xs text-muted-foreground">
        {popular ? "Popular questions" : "Questions to explore"}
      </div>
      <div className="mt-2 flex flex-wrap justify-center gap-2">
        {suggestions.map((q) => (
          <Button
            key={q}
            variant="ghost"
            disabled={busy}
            onClick={() => ask(q)}
            className="h-auto min-h-11 whitespace-normal rounded-full border border-accent/40 bg-card px-4 py-2 text-left text-xs font-normal leading-snug text-foreground transition-all hover:-translate-y-0.5 hover:border-accent hover:bg-secondary"
          >
            <span>{q}</span>
          </Button>
        ))}
      </div>
    </div>
  );
}
