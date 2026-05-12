import { useState } from "react";
import { Link, Navigate, useLocation } from "react-router-dom";
import { CheckCircle2, Mail, ArrowLeft, Copy, Check } from "lucide-react";
import { Layout } from "@/components/layout/Layout";
import { Seo } from "@/components/Seo";
import { Button } from "@/components/ui/button";
import { submissionRef } from "@/lib/contact-ref";
import { toast } from "sonner";

type ThankYouState = {
  status?: "sent" | "saved";
  name?: string;
  id?: string | null;
};

const ContactThankYou = () => {
  const location = useLocation();
  const state = (location.state ?? null) as ThankYouState | null;
  const [copied, setCopied] = useState(false);

  // Block direct access — only reachable after a real submission
  if (!state || (state.status !== "sent" && state.status !== "saved")) {
    return <Navigate to="/contact" replace />;
  }

  const sent = state.status === "sent";
  // Sanitize name defensively (state comes from in-memory navigation but treat as untrusted)
  const safeName =
    typeof state.name === "string"
      ? state.name.replace(/[<>]/g, "").trim().slice(0, 100)
      : "";

  const ref = submissionRef(state.id);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(ref);
      setCopied(true);
      toast.success("Reference copied");
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error("Could not copy reference");
    }
  };

  return (
    <Layout>
      <Seo
        title="Thank You — Message Received"
        description="Your message has been received. We'll get back to you soon."
        canonicalPath="/contact/thank-you"
        noindex
      />

      <section className="relative overflow-hidden py-24 md:py-32">
        {/* Sparkle/halo backdrop */}
        <div aria-hidden className="bg-sparkle pointer-events-none absolute inset-0 opacity-70" />
        <div
          aria-hidden
          className="pointer-events-none absolute left-1/2 top-0 h-72 w-[36rem] -translate-x-1/2 rounded-full bg-[hsl(var(--gold-rich)/0.22)] blur-3xl"
        />

        <div className="container relative">
          <div className="mx-auto max-w-xl text-center animate-bloom-in">
          {sent ? (
            <CheckCircle2
              className="mx-auto h-14 w-14 text-burgundy"
              strokeWidth={1.25}
              aria-hidden
            />
          ) : (
            <Mail
              className="mx-auto h-14 w-14 text-burgundy"
              strokeWidth={1.25}
              aria-hidden
            />
          )}

          <h1 className="mt-6 font-serif text-5xl md:text-6xl">Thank you</h1>
          <div className="gold-divider mx-auto mt-6 w-24" />

          <div
            className="mt-8 rounded-sm border border-border bg-card p-8 shadow-elegant"
            role="status"
            aria-live="polite"
          >
            <p className="font-serif text-xl italic leading-relaxed text-foreground/90">
              {safeName
                ? `${safeName}, your message has been received.`
                : "Your message has been received."}
            </p>

            <div className="gold-divider mx-auto mt-6 w-12" />

            <p className="mt-6 font-sans text-sm leading-relaxed text-muted-foreground">
              {sent
                ? "Your message was delivered successfully and saved in our records. We will respond by email as soon as possible."
                : "Your message was saved in our records. Email delivery is temporarily unavailable, but we have your note and will follow up by email shortly."}
            </p>

            <p
              className={`mt-4 inline-flex items-center gap-2 rounded-full px-3 py-1 text-xs uppercase tracking-widest ${
                sent ? "bg-burgundy/10 text-burgundy" : "bg-accent/15 text-accent"
              }`}
            >
              <span
                className={`h-1.5 w-1.5 rounded-full ${
                  sent ? "bg-burgundy" : "bg-accent"
                }`}
                aria-hidden
              />
              {sent ? "Delivered" : "Saved"}
            </p>

            {state.id && (
              <div className="mt-8 border-t border-border/60 pt-6">
                <p className="font-sans text-[11px] uppercase tracking-[0.3em] text-muted-foreground">
                  Reference
                </p>
                <div className="mt-3 flex items-center justify-center gap-2">
                  <code className="rounded-sm border border-border bg-muted/40 px-3 py-1.5 font-mono text-sm tracking-widest text-foreground">
                    {ref}
                  </code>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={handleCopy}
                    aria-label="Copy reference"
                  >
                    {copied ? (
                      <Check className="h-4 w-4" />
                    ) : (
                      <Copy className="h-4 w-4" />
                    )}
                  </Button>
                </div>
                <p className="mt-3 font-sans text-xs text-muted-foreground">
                  Quote this code if you contact us about this message.
                </p>
              </div>
            )}
          </div>

          <div className="mt-10 flex flex-wrap items-center justify-center gap-3">
            <Button
              asChild
              size="lg"
              className="btn-royal border-0 text-burgundy-foreground hover:text-burgundy-foreground"
            >
              <Link to="/">
                <ArrowLeft className="mr-2 h-4 w-4" />
                Back to Home
              </Link>
            </Button>
            <Button asChild variant="outline" size="lg">
              <Link to="/contact">Send another message</Link>
            </Button>
          </div>
          </div>
        </div>
      </section>
    </Layout>
  );
};

export default ContactThankYou;
