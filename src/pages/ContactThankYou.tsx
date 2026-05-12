import { Link, Navigate, useLocation } from "react-router-dom";
import { CheckCircle2, Mail, ArrowLeft } from "lucide-react";
import { Layout } from "@/components/layout/Layout";
import { Seo } from "@/components/Seo";
import { Button } from "@/components/ui/button";

type ThankYouState = {
  status?: "sent" | "saved";
  name?: string;
};

const ContactThankYou = () => {
  const location = useLocation();
  const state = (location.state ?? null) as ThankYouState | null;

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

  return (
    <Layout>
      <Seo
        title="Thank You — Message Received"
        description="Your message has been received. We'll get back to you soon."
        canonicalPath="/contact/thank-you"
        noindex
      />

      <section className="container py-24 md:py-32">
        <div className="mx-auto max-w-xl text-center">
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
              {safeName ? `${safeName}, your message has been received.` : "Your message has been received."}
            </p>

            <div className="gold-divider mx-auto mt-6 w-12" />

            <p className="mt-6 font-sans text-sm leading-relaxed text-muted-foreground">
              {sent
                ? "Your message was delivered successfully and saved in our records. We will respond by email as soon as possible."
                : "Your message was saved in our records. Email delivery is temporarily unavailable, but we have your note and will follow up by email shortly."}
            </p>

            <p
              className={`mt-4 inline-flex items-center gap-2 rounded-full px-3 py-1 text-xs uppercase tracking-widest ${
                sent
                  ? "bg-burgundy/10 text-burgundy"
                  : "bg-accent/15 text-accent"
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
          </div>

          <div className="mt-10 flex flex-wrap items-center justify-center gap-3">
            <Button
              asChild
              size="lg"
              className="bg-burgundy text-burgundy-foreground hover:bg-burgundy/90"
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
      </section>
    </Layout>
  );
};

export default ContactThankYou;
