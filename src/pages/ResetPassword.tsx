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

const ResetPassword = () => {
  const { t } = useTranslation("pages");
  const navigate = useNavigate();
  const [ready, setReady] = useState(false);
  const [isInvite, setIsInvite] = useState(false);
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const hash = window.location.hash;
    setIsInvite(hash.includes("type=invite"));

    supabase.auth.getSession().then(({ data }) => {
      setReady(!!data.session);
    });
    const { data: sub } = supabase.auth.onAuthStateChange((_e, s) => {
      if (s) setReady(true);
    });
    return () => sub.subscription.unsubscribe();
  }, []);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (password !== confirm) {
      toast({ title: t("resetPassword.mismatch"), variant: "destructive" });
      return;
    }
    setLoading(true);
    try {
      const { error } = await supabase.auth.updateUser({ password });
      if (error) throw error;
      toast({
        title: isInvite ? t("resetPassword.welcomeTitle") : t("resetPassword.passwordUpdatedTitle"),
        description: isInvite ? t("resetPassword.welcomeDesc") : t("resetPassword.updatedDesc"),
      });
      navigate(isInvite ? "/admin" : "/auth");
    } catch (err) {
      toast({
        title: t("resetPassword.errorTitle"),
        description: err instanceof Error ? err.message : t("resetPassword.errorDesc"),
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Layout>
      <Seo
        title={isInvite ? t("resetPassword.seoTitleInvite") : t("resetPassword.seoTitleReset")}
        description={t("resetPassword.seoDescription")}
        noindex
      />
      <section className="container flex min-h-[60vh] items-center justify-center py-20">
        <div className="w-full max-w-md rounded-lg border border-border bg-card p-8 shadow-soft">
          <h1 className="font-serif text-3xl">
            {isInvite ? t("resetPassword.h1Invite") : t("resetPassword.h1Reset")}
          </h1>
          {!ready ? (
            <div className="mt-4 space-y-4">
              <p className="font-sans text-sm text-muted-foreground">
                {t("resetPassword.expired")}
              </p>
              <Button variant="outline" onClick={() => navigate("/auth")} className="w-full">
                {t("resetPassword.backSignin")}
              </Button>
            </div>
          ) : (
            <form onSubmit={submit} className="mt-6 space-y-4">
              <div>
                <Label htmlFor="password">{t("resetPassword.newPassword")}</Label>
                <Input id="password" type="password" required minLength={8} value={password} onChange={(e) => setPassword(e.target.value)} />
              </div>
              <div>
                <Label htmlFor="confirm">{t("resetPassword.confirmPassword")}</Label>
                <Input id="confirm" type="password" required minLength={8} value={confirm} onChange={(e) => setConfirm(e.target.value)} />
              </div>
              <Button type="submit" disabled={loading} className="w-full">
                {loading ? t("resetPassword.saving") : isInvite ? t("resetPassword.activate") : t("resetPassword.updateBtn")}
              </Button>
            </form>
          )}
        </div>
      </section>
    </Layout>
  );
};

export default ResetPassword;
