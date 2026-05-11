import { useState } from "react";
import { Layout } from "@/components/layout/Layout";
import { Seo } from "@/components/Seo";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";
import { Heart } from "lucide-react";

const amounts = [18, 36, 100, 360, 1000];

const Donate = () => {
  const [selected, setSelected] = useState<number | null>(36);
  const [custom, setCustom] = useState("");
  const [recurring, setRecurring] = useState(false);

  return (
    <Layout>
      <Seo
        title="Donate — Light a Candle"
        description="Support the spreading of the Rebbe's message of Geulah and the Seven Noahide Laws. Every contribution brings the Redemption closer."
        canonicalPath="/donate"
      />
      <section className="container py-20 md:py-28">
        <div className="mx-auto max-w-2xl text-center">
          <Heart className="mx-auto h-10 w-10 text-burgundy" strokeWidth={1.25} />
          <h1 className="mt-6 font-serif text-5xl md:text-6xl">Make a Donation</h1>
          <div className="gold-divider mx-auto mt-6 w-24" />
          <p className="mt-6 font-serif text-lg italic leading-relaxed text-foreground/80">
            [PLACEHOLDER: A short, heartfelt paragraph inviting the visitor to partner with the mission.]
          </p>
        </div>

        <div className="mx-auto mt-12 max-w-xl">
          <div className="rounded-sm border border-border bg-card p-8 shadow-elegant">
            <div className="flex justify-center gap-2 rounded-sm border border-border p-1">
              <button
                onClick={() => setRecurring(false)}
                className={cn(
                  "flex-1 rounded-sm py-2 font-sans text-sm uppercase tracking-widest transition-colors",
                  !recurring ? "bg-primary text-primary-foreground" : "text-foreground/70"
                )}
              >
                One-time
              </button>
              <button
                onClick={() => setRecurring(true)}
                className={cn(
                  "flex-1 rounded-sm py-2 font-sans text-sm uppercase tracking-widest transition-colors",
                  recurring ? "bg-primary text-primary-foreground" : "text-foreground/70"
                )}
              >
                Monthly
              </button>
            </div>

            <p className="mt-6 text-xs uppercase tracking-widest text-accent">Choose an amount</p>
            <div className="mt-3 grid grid-cols-3 gap-2 sm:grid-cols-5">
              {amounts.map((a) => (
                <button
                  key={a}
                  onClick={() => { setSelected(a); setCustom(""); }}
                  className={cn(
                    "rounded-sm border py-3 font-serif text-lg transition-all",
                    selected === a && !custom
                      ? "border-accent bg-accent text-accent-foreground"
                      : "border-border hover:border-accent"
                  )}
                >
                  ${a}
                </button>
              ))}
            </div>

            <div className="mt-3">
              <Input
                type="number"
                placeholder="Other amount ($)"
                value={custom}
                onChange={(e) => { setCustom(e.target.value); setSelected(null); }}
              />
            </div>

            <div className="mt-6 space-y-3">
              <Input placeholder="Full name" />
              <Input type="email" placeholder="Email address" />
              <Textarea placeholder="Dedication (optional) — in honor or memory of…" rows={3} />
            </div>

            <Button
              size="lg"
              className="mt-6 w-full bg-burgundy text-burgundy-foreground hover:bg-burgundy/90"
              onClick={() => alert("[PLACEHOLDER: Stripe checkout will be wired in Phase 3]")}
            >
              Donate {recurring ? "Monthly" : "Now"}
            </Button>

            <p className="mt-4 text-center font-sans text-xs text-muted-foreground">
              Secure checkout powered by Stripe · Cards, Apple Pay & Google Pay
            </p>
          </div>
        </div>
      </section>
    </Layout>
  );
};

export default Donate;
