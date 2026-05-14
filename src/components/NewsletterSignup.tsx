import { useState } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "@/hooks/use-toast";

interface NewsletterSignupProps {
  variant?: "footer" | "popup";
  onSuccess?: () => void;
}

export const NewsletterSignup = ({ variant = "footer", onSuccess }: NewsletterSignupProps) => {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = email.trim();
    if (!trimmed || trimmed.length > 255 || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(trimmed)) {
      toast({ title: "Please enter a valid email", variant: "destructive" });
      return;
    }
    setLoading(true);
    try {
      const { data, error } = await supabase.functions.invoke("subscribe-newsletter", {
        body: { email: trimmed.toLowerCase() },
      });
      if (error) throw error;
      if ((data as any)?.error) throw new Error((data as any).error);

      try {
        localStorage.setItem("ml_newsletter_subscribed", "1");
      } catch {
        /* ignore */
      }

      toast({
        title: "You're subscribed",
        description: "Check your inbox for a welcome email.",
      });
      setEmail("");
      onSuccess?.();
    } catch (err) {
      toast({
        title: "Could not subscribe",
        description: err instanceof Error ? err.message : "Please try again.",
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
          placeholder="your@email.com"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          aria-label="Email address"
          className="h-11"
        />
        <Button
          type="submit"
          disabled={loading}
          className="btn-royal h-11 w-full border-0 font-sans text-sm uppercase tracking-widest hover:text-burgundy-foreground"
        >
          {loading ? "Subscribing…" : "Subscribe"}
        </Button>
      </form>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="flex gap-2">
      <Input
        type="email"
        required
        placeholder="your@email.com"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        aria-label="Email address"
        className="border-primary-foreground/20 bg-primary-foreground/10 text-primary-foreground placeholder:text-primary-foreground/50 focus-visible:ring-gold-rich"
      />
      <Button
        type="submit"
        disabled={loading}
        className="btn-royal border-0 px-4 text-burgundy-foreground hover:text-burgundy-foreground"
      >
        {loading ? "…" : "Join"}
      </Button>
    </form>
  );
};
