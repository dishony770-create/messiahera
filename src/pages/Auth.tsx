import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { Layout } from "@/components/layout/Layout";
import { Seo } from "@/components/Seo";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "@/hooks/use-toast";

const Auth = () => {
  const navigate = useNavigate();
  const { t } = useTranslation("pages");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const hash = window.location.hash;
    if (hash.includes("type=invite") || hash.includes("type=recovery")) {
      navigate("/reset-password" + hash, { replace: true });
    }
  }, [navigate]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const { error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) throw error;
      navigate("/admin");
    } catch (err) {
      toast({
        title: t("auth.authFailedTitle"),
        description: err instanceof Error ? err.message : t("auth.tryAgain"),
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Layout>
      <Seo title={t("auth.seoTitle")} description={t("auth.seoDescription")} noindex />
      <section className="container flex min-h-[60vh] items-center justify-center py-20">
        <div className="w-full max-w-md rounded-lg border border-border bg-card p-8 shadow-soft">
          <h1 className="font-serif text-3xl">{t("auth.title")}</h1>
          <p className="mt-2 font-sans text-sm text-muted-foreground">{t("auth.subtitle")}</p>
          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div>
              <Label htmlFor="email">{t("auth.email")}</Label>
              <Input id="email" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
            </div>
            <div>
              <Label htmlFor="password">{t("auth.password")}</Label>
              <Input
                id="password"
                type="password"
                required
                minLength={8}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>
            <Button type="submit" disabled={loading} className="w-full">
              {loading ? t("auth.working") : t("auth.signIn")}
            </Button>
          </form>
          <button
            type="button"
            onClick={async () => {
              if (!email) {
                toast({ title: t("auth.enterEmailFirst"), variant: "destructive" });
                return;
              }
              const { error } = await supabase.auth.resetPasswordForEmail(email, {
                redirectTo: `${window.location.origin}/reset-password`,
              });
              if (error) {
                toast({ title: t("auth.resetFailedTitle"), description: error.message, variant: "destructive" });
              } else {
                toast({ title: t("auth.resetSentTitle"), description: t("auth.resetSentBody") });
              }
            }}
            className="mt-4 w-full text-xs text-muted-foreground underline"
          >
            {t("auth.forgot")}
          </button>
          <p className="mt-6 text-center text-xs text-muted-foreground">
            {t("auth.invitationOnly")}
          </p>
        </div>
      </section>
    </Layout>
  );
};

export default Auth;
