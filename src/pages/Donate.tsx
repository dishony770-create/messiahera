import { useState, useMemo } from "react";
import { Layout } from "@/components/layout/Layout";
import { Seo } from "@/components/Seo";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { Heart, Lock, ShieldCheck, X } from "lucide-react";
import { EmbeddedCheckoutProvider, EmbeddedCheckout } from "@stripe/react-stripe-js";
import { getStripe, getStripeEnvironment } from "@/lib/stripe";
import { supabase } from "@/integrations/supabase/client";
import { PaymentTestModeBanner } from "@/components/PaymentTestModeBanner";
import { toast } from "sonner";

type Currency = "ils" | "usd";
type Mode = "one_time" | "monthly";

const PRESETS: Record<Currency, { display: number; priceId: string }[]> = {
  ils: [
    { display: 50, priceId: "donation_monthly_ils_50" },
    { display: 100, priceId: "donation_monthly_ils_100" },
    { display: 250, priceId: "donation_monthly_ils_250" },
    { display: 500, priceId: "donation_monthly_ils_500" },
  ],
  usd: [
    { display: 15, priceId: "donation_monthly_usd_15" },
    { display: 30, priceId: "donation_monthly_usd_30" },
    { display: 75, priceId: "donation_monthly_usd_75" },
    { display: 150, priceId: "donation_monthly_usd_150" },
  ],
};

const Donate = () => {
  const [currency, setCurrency] = useState<Currency>("ils");
  const [mode, setMode] = useState<Mode>("one_time");
  const [selectedIdx, setSelectedIdx] = useState<number | null>(1);
  const [custom, setCustom] = useState("");
  const [email, setEmail] = useState("");
  const [name, setName] = useState("");
  const [loading, setLoading] = useState(false);
  const [clientSecret, setClientSecret] = useState<string | null>(null);

  const symbol = currency === "ils" ? "₪" : "$";
  const presets = PRESETS[currency];

  const handleSubmit = async () => {
    const customNum = parseFloat(custom);
    const presetAmount = selectedIdx !== null ? presets[selectedIdx].display : null;
    const amount = custom ? customNum : presetAmount;

    if (!amount || amount <= 0) {
      toast.error("בחר סכום תרומה");
      return;
    }

    if (mode === "monthly" && custom) {
      toast.error("לתרומה חודשית יש לבחור סכום מהאפשרויות");
      return;
    }

    setLoading(true);
    try {
      const body: any = {
        mode,
        currency,
        environment: getStripeEnvironment(),
        returnUrl: `${window.location.origin}/donate?status=success&session_id={CHECKOUT_SESSION_ID}`,
        ...(email && { donorEmail: email }),
        ...(name && { donorName: name }),
      };

      if (mode === "monthly") {
        body.priceId = presets[selectedIdx!].priceId;
      } else {
        body.amountInCents = Math.round(amount * 100);
      }

      const { data, error } = await supabase.functions.invoke("create-donation-checkout", { body });
      if (error || !data?.clientSecret) {
        throw new Error(error?.message || "שגיאה בפתיחת התשלום");
      }
      setClientSecret(data.clientSecret);
    } catch (e: any) {
      toast.error(e.message || "שגיאה ביצירת התשלום");
    } finally {
      setLoading(false);
    }
  };

  const checkoutOptions = useMemo(
    () => (clientSecret ? { fetchClientSecret: async () => clientSecret } : null),
    [clientSecret]
  );

  return (
    <Layout>
      <Seo
        title="תרומה — הדלק נר"
        description="תמכו בהפצת בשורת הגאולה ושבע מצוות בני נח. כל תרומה מקרבת את הגאולה השלמה."
        canonicalPath="/donate"
      />
      <PaymentTestModeBanner />
      <section className="container py-20 md:py-28" dir="rtl">
        <div className="mx-auto max-w-2xl text-center">
          <Heart className="mx-auto h-10 w-10 text-burgundy" strokeWidth={1.25} />
          <h1 className="mt-6 font-serif text-5xl md:text-6xl">תרומה</h1>
          <div className="gold-divider mx-auto mt-6 w-24" />
          <p className="mt-6 font-serif text-lg italic leading-relaxed text-foreground/80">
            הצטרפו לשליחות הקדושה של הפצת בשורת הגאולה ושבע מצוות בני נח לכל באי עולם.
          </p>
        </div>

        <div className="mx-auto mt-12 max-w-xl">
          <div className="rounded-sm border border-border bg-card p-8 shadow-elegant">
            {/* Currency */}
            <div className="flex justify-center gap-2 rounded-sm border border-border p-1">
              {(["ils", "usd"] as Currency[]).map((c) => (
                <button
                  key={c}
                  onClick={() => { setCurrency(c); setSelectedIdx(1); setCustom(""); }}
                  className={cn(
                    "flex-1 rounded-sm py-2 font-sans text-sm uppercase tracking-widest transition-colors",
                    currency === c ? "bg-primary text-primary-foreground" : "text-foreground/70"
                  )}
                >
                  {c === "ils" ? "שקל ₪" : "דולר $"}
                </button>
              ))}
            </div>

            {/* Mode */}
            <div className="mt-3 flex justify-center gap-2 rounded-sm border border-border p-1">
              <button
                onClick={() => setMode("one_time")}
                className={cn(
                  "flex-1 rounded-sm py-2 font-sans text-sm uppercase tracking-widest transition-colors",
                  mode === "one_time" ? "bg-primary text-primary-foreground" : "text-foreground/70"
                )}
              >
                חד-פעמי
              </button>
              <button
                onClick={() => { setMode("monthly"); setCustom(""); if (selectedIdx === null) setSelectedIdx(1); }}
                className={cn(
                  "flex-1 rounded-sm py-2 font-sans text-sm uppercase tracking-widest transition-colors",
                  mode === "monthly" ? "bg-primary text-primary-foreground" : "text-foreground/70"
                )}
              >
                חודשי
              </button>
            </div>

            <p className="mt-6 text-xs uppercase tracking-widest text-accent">בחר סכום</p>
            <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
              {presets.map((p, i) => (
                <button
                  key={p.priceId}
                  onClick={() => { setSelectedIdx(i); setCustom(""); }}
                  className={cn(
                    "rounded-sm border py-3 font-serif text-lg transition-all",
                    selectedIdx === i && !custom
                      ? "border-accent bg-accent text-accent-foreground"
                      : "border-border hover:border-accent"
                  )}
                >
                  {symbol}{p.display}
                </button>
              ))}
            </div>

            {mode === "one_time" && (
              <div className="mt-3">
                <Input
                  type="number"
                  min="1"
                  placeholder={`סכום אחר (${symbol})`}
                  value={custom}
                  onChange={(e) => { setCustom(e.target.value); setSelectedIdx(null); }}
                />
              </div>
            )}

            <div className="mt-6 space-y-3">
              <Input
                placeholder="שם מלא (אופציונלי)"
                value={name}
                onChange={(e) => setName(e.target.value)}
                maxLength={100}
              />
              <Input
                type="email"
                placeholder="אימייל (אופציונלי, לקבלה)"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                maxLength={255}
              />
            </div>

            <Button
              size="lg"
              disabled={loading}
              className="mt-6 w-full bg-burgundy text-burgundy-foreground hover:bg-burgundy/90"
              onClick={handleSubmit}
            >
              <Lock className="ml-2 h-4 w-4" />
              {loading ? "טוען..." : `תרום ${mode === "monthly" ? "חודשי" : "עכשיו"}`}
            </Button>

            <div className="mt-4 flex items-center justify-center gap-2 text-center font-sans text-xs text-muted-foreground">
              <ShieldCheck className="h-4 w-4" />
              <span>תשלום מאובטח · Stripe · כרטיסי אשראי, Apple Pay, Google Pay</span>
            </div>
          </div>
        </div>
      </section>

      {/* Embedded checkout modal */}
      {clientSecret && checkoutOptions && (
        <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-black/70 p-4">
          <div className="relative my-8 w-full max-w-xl rounded-sm bg-background shadow-elegant">
            <button
              onClick={() => setClientSecret(null)}
              className="absolute left-3 top-3 z-10 rounded-full bg-background p-2 shadow hover:bg-muted"
              aria-label="סגור"
            >
              <X className="h-4 w-4" />
            </button>
            <div className="p-2">
              <EmbeddedCheckoutProvider stripe={getStripe()} options={checkoutOptions}>
                <EmbeddedCheckout />
              </EmbeddedCheckoutProvider>
            </div>
          </div>
        </div>
      )}
    </Layout>
  );
};

export default Donate;
