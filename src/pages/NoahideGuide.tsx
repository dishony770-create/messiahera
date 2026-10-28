import { useEffect, useMemo, useRef, useState } from "react";
import { useChat } from "@ai-sdk/react";
import { DefaultChatTransport, type UIMessage } from "ai";
import ReactMarkdown from "react-markdown";
import { useTranslation } from "react-i18next";
import { ScrollText, Send, Square, RotateCcw } from "lucide-react";
import { Layout } from "@/components/layout/Layout";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";

const STORAGE_KEY = "noahide-guide-messages";

const T = {
  en: {
    title: "Your Noahide Guide",
    intro: "Ask anything about the Seven Noahide Laws, the Rebbe, Moshiach and the Redemption. Answers are AI-generated — for personal rulings, consult a rabbi.",
    placeholder: "Type your question…",
    reset: "New conversation",
    thinking: "Thinking…",
    suggestions: ["What are the Seven Noahide Laws?", "How can I start keeping them today?", "Who is the Lubavitcher Rebbe?", "What does Moshiach mean for all humanity?"],
  },
  he: {
    title: "המדריך האישי לבני נח",
    intro: "שאלו כל שאלה על שבע מצוות בני נח, הרבי, משיח והגאולה. התשובות נוצרות בבינה מלאכותית — לפסיקה אישית יש לפנות לרב.",
    placeholder: "כתבו את שאלתכם…",
    reset: "שיחה חדשה",
    thinking: "חושב…",
    suggestions: ["מהן שבע מצוות בני נח?", "איך מתחילים לקיים אותן כבר היום?", "מי הוא הרבי מליובאוויטש?", "מה המשמעות של משיח לכל האנושות?"],
  },
  fr: {
    title: "Votre guide noahide",
    intro: "Posez vos questions sur les Sept Lois Noahides, le Rabbi, Machia'h et la Délivrance. Réponses générées par IA — pour une décision personnelle, consultez un rabbin.",
    placeholder: "Écrivez votre question…",
    reset: "Nouvelle conversation",
    thinking: "Réflexion…",
    suggestions: ["Quelles sont les Sept Lois Noahides ?", "Comment commencer à les observer ?", "Qui est le Rabbi de Loubavitch ?", "Que signifie Machia'h pour l'humanité ?"],
  },
} as const;

const loadInitial = (): UIMessage[] => {
  if (typeof window === "undefined") return [];
  try { return JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]"); } catch { return []; }
};

const NoahideGuide = () => {
  const { i18n } = useTranslation();
  const lang = ((i18n.language || "en").slice(0, 2) as keyof typeof T) in T ? ((i18n.language || "en").slice(0, 2) as keyof typeof T) : "en";
  const t = T[lang];
  const [input, setInput] = useState("");
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const endRef = useRef<HTMLDivElement>(null);
  const initial = useMemo(loadInitial, []);

  const transport = useMemo(() => new DefaultChatTransport({
    api: `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/noahide-guide`,
    headers: {
      apikey: import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY,
      Authorization: `Bearer ${import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY}`,
    },
    body: () => ({ language: lang }),
  }), [lang]);

  const { messages, sendMessage, status, stop, setMessages } = useChat({
    id: "noahide-guide",
    messages: initial,
    transport,
    onError: (e) => toast.error(e.message || "Error"),
  });
  const busy = status === "submitted" || status === "streaming";

  useEffect(() => {
    if (status !== "ready" && status !== "error") return;
    localStorage.setItem(STORAGE_KEY, JSON.stringify(messages.slice(-40)));
  }, [messages, status]);
  useEffect(() => { endRef.current?.scrollIntoView({ behavior: "smooth", block: "end" }); }, [messages, status]);
  useEffect(() => { if (!busy) inputRef.current?.focus(); }, [busy]);

  const send = (text: string) => {
    const q = text.trim();
    if (!q || busy) return;
    sendMessage({ text: q });
    setInput("");
  };

  const reset = () => { stop(); setMessages([]); localStorage.removeItem(STORAGE_KEY); };

  return (
    <Layout>
      <section className="container mx-auto max-w-3xl px-4 py-8 md:py-12">
        <header className="mb-6 rounded-2xl bg-burgundy p-6 text-center text-burgundy-foreground shadow-elegant">
          <ScrollText className="mx-auto mb-2 h-8 w-8 text-accent" aria-hidden="true" />
          <h1 className="font-serif text-3xl font-bold text-accent md:text-4xl">{t.title}</h1>
          <p className="mx-auto mt-3 max-w-xl text-sm opacity-90 md:text-base">{t.intro}</p>
        </header>

        <div className="rounded-2xl border border-gold-rich/50 bg-card p-4 shadow-soft md:p-6" aria-live="polite">
          {messages.length === 0 && (
            <div className="grid gap-2 sm:grid-cols-2">
              {t.suggestions.map((s) => (
                <button key={s} onClick={() => send(s)} className="min-h-12 rounded-xl border-2 border-gold-rich/40 bg-background px-4 py-3 text-start text-sm font-medium transition hover:border-accent active:scale-[0.98]">
                  {s}
                </button>
              ))}
            </div>
          )}

          <div className="space-y-4">
            {messages.map((m) => (
              <div key={m.id} className={m.role === "user" ? "flex justify-end" : ""}>
                <div className={m.role === "user" ? "max-w-[85%] rounded-2xl bg-burgundy px-4 py-2 text-burgundy-foreground" : "prose prose-sm max-w-none text-foreground"}>
                  {m.parts.map((p, i) => p.type === "text" ? (
                    m.role === "user" ? <p key={i} className="whitespace-pre-wrap">{p.text}</p> : <ReactMarkdown key={i}>{p.text}</ReactMarkdown>
                  ) : null)}
                </div>
              </div>
            ))}
            {status === "submitted" && <p className="animate-pulse text-sm text-muted-foreground">{t.thinking}</p>}
            <div ref={endRef} />
          </div>
        </div>

        <form onSubmit={(e) => { e.preventDefault(); send(input); }} className="sticky bottom-3 mt-4 flex items-end gap-2 rounded-2xl border border-gold-rich/50 bg-card p-2 shadow-elegant">
          <textarea
            ref={inputRef}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); send(input); } }}
            placeholder={t.placeholder}
            aria-label={t.placeholder}
            rows={1}
            maxLength={2000}
            className="max-h-40 min-h-12 flex-1 resize-none bg-transparent px-3 py-3 text-base outline-none"
          />
          {busy ? (
            <Button type="button" size="icon" variant="outline" onClick={stop} aria-label="Stop" className="h-12 w-12"><Square className="h-5 w-5" /></Button>
          ) : (
            <Button type="submit" size="icon" disabled={!input.trim()} aria-label="Send" className="h-12 w-12"><Send className="h-5 w-5 rtl:-scale-x-100" /></Button>
          )}
        </form>
        {messages.length > 0 && (
          <div className="mt-3 text-center">
            <Button variant="ghost" size="sm" onClick={reset}><RotateCcw className="me-2 h-4 w-4" />{t.reset}</Button>
          </div>
        )}
      </section>
    </Layout>
  );
};

export default NoahideGuide;
