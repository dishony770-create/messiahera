import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowUp, MessageCircle } from "lucide-react";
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
      <form
        onSubmit={(e) => {
          e.preventDefault();
          ask(question);
        }}
        className="flex items-end gap-2 rounded-lg border-2 border-accent/40 bg-card p-3 shadow-soft focus-within:border-accent sm:p-4"
      >
        <MessageCircle
          aria-hidden="true"
          className="mb-3 hidden h-5 w-5 shrink-0 text-accent sm:block"
        />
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
            rows={2}
            maxLength={500}
            placeholder="What would you like to ask?"
            className="block w-full resize-none bg-transparent py-1 text-base leading-relaxed text-foreground placeholder:text-muted-foreground focus:outline-none"
          />
        </label>
        <Button
          type="submit"
          disabled={busy || question.trim().length < 5}
          size="icon"
          aria-label="Ask question"
          title="Ask question"
          className="h-12 w-12 shrink-0"
        >
          <ArrowUp className="h-5 w-5" />
        </Button>
      </form>
      <div className="mt-3 text-xs text-muted-foreground">
        {popular ? "Popular questions" : "Questions to explore"}
      </div>
      <div className="mt-1 grid gap-1 sm:grid-cols-3">
        {suggestions.map((q) => (
          <Button
            key={q}
            variant="ghost"
            disabled={busy}
            onClick={() => ask(q)}
            className="h-auto min-h-12 justify-start whitespace-normal border-b border-border/60 px-2 py-2 text-left text-xs font-normal leading-relaxed text-foreground hover:bg-secondary sm:border-b-0"
          >
            <span>{q}</span>
          </Button>
        ))}
      </div>
    </div>
  );
}
