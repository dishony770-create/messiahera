import { popupSubscribed } from "@/lib/newsletter-popup";
import { qualifiedSignupAttribution } from "@/lib/analytics";
import { useState } from "react";
import { useLocation } from "react-router-dom";
import { autoLink } from "@/components/AutoLink";
import { linkContext } from "@/lib/internal-links";
import { z } from "zod";
import { CheckCircle2, Mail, MessageCircleQuestion, Share2, Link2, ChevronDown } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { supabase } from "@/integrations/supabase/client";
import { qaCall } from "@/lib/qa";

const track = (event: string, props?: Record<string, unknown>) =>
  window.__lovableEvents?.track?.(event, props);

const emailSchema = z.string().trim().email("Please enter a valid email.").max(254);
const askSchema = z.object({
  question: z.string().trim().min(10, "Please write at least 10 characters.").max(1000),
  name: z.string().trim().min(1, "Please enter your name.").max(100),
  email: emailSchema,
});

const field = "h-12 rounded-xl bg-background focus-visible:ring-accent";
const pill = "h-12 rounded-full bg-accent px-7 text-accent-foreground hover:bg-accent/90";

/** Long answers are visually clamped; the full text stays in the page for crawlers. */
export function AnswerText({ text, slug }: { text: string; slug?: string }) {
  const long = text.length > 700;
  const [open, setOpen] = useState(!long);
  const { pathname } = useLocation();
  return (
    <div>
      <div
        className={`whitespace-pre-wrap break-words text-base leading-8 sm:text-lg ${open ? "" : "relative max-h-72 overflow-hidden after:absolute after:inset-x-0 after:bottom-0 after:h-20 after:bg-gradient-to-t after:from-card"}`}
      >
        {autoLink([text], linkContext(pathname))}
      </div>
      {!open && (
        <Button
          variant="outline"
          className="mt-4 rounded-full"
          onClick={() => {
            setOpen(true);
            track("project.full_explanation_expanded", { slug: slug ?? "" });
          }}
        >
          Read the full explanation <ChevronDown className="ml-2 h-4 w-4" />
        </Button>
      )}
    </div>
  );
}

export function ShareAnswer({ question, path }: { question: string; path: string }) {
  const [copied, setCopied] = useState(false);
  const url = `${window.location.origin}${path}`;
  return (
    <div className="mt-4 flex justify-end">
      <Button
        variant="outline"
        className="min-h-11 rounded-full border-accent/40 text-accent hover:bg-accent/10"
        onClick={async () => {
          const mobile = window.matchMedia("(pointer: coarse)").matches;
          if (mobile && navigator.share) {
            try { await navigator.share({ title: question, url }); } catch { /* cancelled */ }
            return;
          }
          await navigator.clipboard.writeText(url);
          setCopied(true);
          setTimeout(() => setCopied(false), 2500);
        }}
      >
        {copied ? <Link2 className="mr-2 h-4 w-4" /> : <Share2 className="mr-2 h-4 w-4" />}
        {copied ? "Link copied" : "Share this answer"}
      </Button>
    </div>
  );
}

function Done({ title, text }: { title: string; text: string }) {
  return (
    <div role="status" className="rounded-2xl bg-[hsl(var(--accent-tint))] p-6 text-center animate-scale-in motion-reduce:animate-none">
      <CheckCircle2 className="mx-auto mb-2 h-10 w-10 text-accent" aria-hidden="true" />
      <p className="mb-1 font-semibold">{title}</p>
      <p className="mb-0 text-sm text-muted-foreground">{text}</p>
    </div>
  );
}

function Subscribe() {
  const [email, setEmail] = useState("");
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  const [err, setErr] = useState("");
  if (done) return <Done title="Request received" text="New subscribers will receive updates. If you previously unsubscribed, this request does not change that preference." />;
  return (
    <form
      noValidate
      onSubmit={async (e) => {
        e.preventDefault();
        const v = emailSchema.safeParse(email);
        if (!v.success) return setErr(v.error.issues[0].message);
        setBusy(true); setErr("");
        const { data, error } = await supabase.functions.invoke("subscribe-newsletter", {
          body: { email: v.data, source_url: window.location.pathname.slice(0, 300), analytics: qualifiedSignupAttribution() },
        });
        setBusy(false);
        if (error || data?.error) return setErr("Could not subscribe. Please try again.");
        popupSubscribed();
        setDone(true);
        track("project.email_subscribed", { placement: "qa_answer" });
      }}
    >
      <div className="flex flex-col gap-3 sm:flex-row">
        <label className="sr-only" htmlFor="qa-sub-email">Email</label>
        <Input id="qa-sub-email" type="email" autoComplete="email" placeholder="you@example.com" maxLength={254}
          className={`${field} sm:flex-1`} value={email} onChange={(e) => setEmail(e.target.value)} />
        <Button type="submit" disabled={busy} className={pill}>
          <Mail className="mr-2 h-4 w-4" /> {busy ? "Subscribing…" : "Subscribe"}
        </Button>
      </div>
      {err && <p role="alert" className="mt-2 text-sm text-destructive">{err}</p>}
      <p className="mb-0 mt-3 text-xs text-muted-foreground">
        🔒 We only use your email to send new answers. Unsubscribe anytime with one click.
      </p>
    </form>
  );
}

function AskForm() {
  const [v, setV] = useState({ question: "", name: "", email: "" });
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  const [err, setErr] = useState("");
  if (done) return <Done title="Your question has been sent" text="The rabbi will review it. We'll email you when it's answered." />;
  return (
    <form
      noValidate
      className="space-y-3"
      onSubmit={async (e) => {
        e.preventDefault();
        const p = askSchema.safeParse(v);
        if (!p.success) return setErr(p.error.issues[0].message);
        setBusy(true); setErr("");
        try {
          await qaCall({ action: "submit", ...p.data });
          setDone(true);
          track("project.question_submitted", { placement: "answer_page" });
        } catch (x) {
          setErr(x instanceof Error ? x.message : "Could not send your question.");
        } finally { setBusy(false); }
      }}
    >
      <label className="block text-sm font-medium">
        Your question
        <Textarea required maxLength={1000} rows={3} className="mt-1.5 rounded-xl bg-background focus-visible:ring-accent"
          value={v.question} onChange={(e) => setV({ ...v, question: e.target.value })} />
      </label>
      <div className="grid gap-3 sm:grid-cols-2">
        <label className="text-sm font-medium">Your name
          <Input required maxLength={100} autoComplete="name" className={`mt-1.5 ${field}`}
            value={v.name} onChange={(e) => setV({ ...v, name: e.target.value })} />
        </label>
        <label className="text-sm font-medium">Your email
          <Input required type="email" maxLength={254} autoComplete="email" className={`mt-1.5 ${field}`}
            value={v.email} onChange={(e) => setV({ ...v, email: e.target.value })} />
        </label>
      </div>
      {err && <p role="alert" className="text-sm text-destructive">{err}</p>}
      <Button type="submit" disabled={busy} className={`${pill} w-full sm:w-auto`}>
        {busy ? "Sending…" : "Send my question"}
      </Button>
    </form>
  );
}

export function QaLeadCapture() {
  const [askOpen, setAskOpen] = useState(false);
  return (
    <div className="mt-6 grid gap-4">
      <section aria-labelledby="qa-sub-h" className="rounded-2xl border border-accent/30 bg-card p-5 shadow-soft sm:rounded-[20px] sm:p-7">
        <h2 id="qa-sub-h" className="mb-3 flex items-center gap-2 text-xl">
          <Mail className="h-5 w-5 text-accent" aria-hidden="true" /> Get new answers by email
        </h2>
        <Subscribe />
      </section>
      <section aria-labelledby="qa-ask-h" className="rounded-2xl border border-[hsl(var(--gold-shine)/0.45)] border-l-4 border-l-[hsl(var(--gold-rich))] bg-[hsl(var(--accent-tint))] p-5 sm:rounded-[20px] sm:p-7">
        <h2 id="qa-ask-h" className="mb-3 flex items-center gap-2 text-xl">
          <MessageCircleQuestion className="h-5 w-5 text-accent" aria-hidden="true" />
          Have a question we haven't answered?
        </h2>
        {askOpen ? <AskForm /> : (
          <Button variant="outline" className="min-h-11 rounded-full" onClick={() => setAskOpen(true)}>
            Ask it here
          </Button>
        )}
      </section>
    </div>
  );
}
