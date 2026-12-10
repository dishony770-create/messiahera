import { qualifiedSignupAttribution } from "@/lib/analytics";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "@/hooks/use-toast";

interface NewsletterSignupProps {
  variant?: "footer" | "popup";
  onSuccess?: () => void;
}

export const NewsletterSignup = ({ variant = "footer", onSuccess }: NewsletterSignupProps) => {
  const { t } = useTranslation("pages");
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = email.trim();
    if (!trimmed || trimmed.length > 255 || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(trimmed)) {
      toast({ title: t("newsletterUi.invalidEmail"), variant: "destructive" });
      return;
    }
    setLoading(true);
    try {
      const { data, error } = await supabase.functions.invoke("subscribe-newsletter", {
        body: { email: trimmed.toLowerCase(), analytics: qualifiedSignupAttribution() },
      });
      if (error) throw error;
      if ((data as any)?.error) throw new Error((data as any).error);

      try {
        localStorage.setItem("ml_newsletter_subscribed", "1");
      } catch {
        /* ignore */
      }

      toast({
        title: t("newsletterUi.successTitle"),
        description: t("newsletterUi.successBody"),
      });
      setEmail("");
      onSuccess?.();
    } catch (err) {
      toast({
        title: t("newsletterUi.errorTitle"),
        description: err instanceof Error ? err.message : t("newsletterUi.errorRetry"),
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  if (variant === "popup") {
    return (
      <form onSubmit={handleSubmit} className="flex flex-col gap-3">
        <Input
          type="email"
          required
          placeholder={t("newsletterUi.emailPlaceholder")}
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          aria-label={t("contact.email")}
          className="h-11"
        />
        <Button
          type="submit"
          disabled={loading}
          className="btn-royal h-11 w-full border-0 font-sans text-sm uppercase tracking-widest hover:text-burgundy-foreground"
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
