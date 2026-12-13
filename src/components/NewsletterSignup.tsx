import { qualifiedSignupAttribution } from "@/lib/analytics";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { popupSubscribed } from "@/lib/newsletter-popup";
import { suggestedEmail } from "@/lib/community-join";
import { Check } from "lucide-react";
import { toast } from "@/hooks/use-toast";

interface NewsletterSignupProps {
  variant?: "footer" | "popup";
  onSuccess?: () => void;
}

export const NewsletterSignup = ({ variant = "footer", onSuccess }: NewsletterSignupProps) => {
  const { t } = useTranslation("pages");
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);
  const [inlineError, setInlineError] = useState("");
  const suggestion = suggestedEmail(email);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = email.trim();
    if (!trimmed || trimmed.length > 255 || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(trimmed)) {
      setInlineError(t("newsletterUi.invalidEmail"));
      if (variant !== "popup") toast({ title: t("newsletterUi.invalidEmail"), variant: "destructive" });
      return;
    }
    setLoading(true);
    setInlineError("");
    try {
      const { data, error } = await supabase.functions.invoke("subscribe-newsletter", {
        body: { email: trimmed.toLowerCase(), source_url: window.location.pathname.slice(0, 300), analytics: qualifiedSignupAttribution() },
      });
      if (error) throw error;
      if ((data as any)?.error) throw new Error((data as any).error);

      popupSubscribed();

      toast({
        title: t("newsletterUi.successTitle"),
        description: t("newsletterUi.successBody"),
      });
      setEmail("");
      setDone(true);
      onSuccess?.();
    } catch (err) {
      setInlineError(t("newsletterUi.errorRetry"));
      toast({
        title: t("newsletterUi.errorTitle"),
        description: err instanceof Error ? err.message : t("newsletterUi.errorRetry"),
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  if (variant === "popup" && done) return <div role="status" className="rounded-2xl bg-secondary p-5 text-center"><Check className="mx-auto mb-3 h-10 w-10 text-primary" /><p className="font-semibold">{t("newsletterUi.successTitle")}</p><p className="mt-2 text-sm leading-7 text-muted-foreground">{t("newsletterUi.successBody")}</p></div>;
  if (variant === "popup") {
    return (
      <form noValidate onSubmit={handleSubmit} className="flex flex-col gap-3">
        <Input
          id="popup-newsletter-email"
          type="email"
          autoComplete="email"
          maxLength={255}
          required
          placeholder={t("newsletterUi.emailPlaceholder")}
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          aria-label={t("contact.email")}
          className="h-12 rounded-full"
        />
        {suggestion && <button type="button" onClick={() => setEmail(suggestion)} className="min-h-11 text-sm text-primary underline">{t("communityJoin.emailSuggestion", {email: suggestion})}</button>}
        {inlineError && <p role="alert" className="text-sm text-destructive">{inlineError}</p>}
        <Button
          type="submit"
          disabled={loading}
          className="h-12 w-full rounded-full bg-accent text-accent-foreground hover:bg-accent/90"
        >
          {loading ? t("newsletterUi.subscribing") : t("newsletterUi.subscribe")}
        </Button>
      </form>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="flex gap-2">
      <Input
        type="email"
        required
        placeholder={t("newsletterUi.emailPlaceholder")}
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        aria-label={t("contact.email")}
        className="h-11 rounded-full border-border bg-background px-4 text-foreground placeholder:text-muted-foreground focus-visible:ring-[3px] focus-visible:ring-ring"
      />
      <Button
        type="submit"
        disabled={loading}
        className="h-11 rounded-full border-0 bg-accent px-5 font-semibold text-accent-foreground hover:bg-accent hover:brightness-95"
      >
        {loading ? t("newsletterUi.loadingShort") : t("newsletterUi.joinShort")}
      </Button>
    </form>
  );
};
