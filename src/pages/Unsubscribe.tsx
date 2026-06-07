import { useEffect, useState } from "react";
import { useSearchParams, Link } from "react-router-dom";
import { Loader2, MailX, CheckCircle2, AlertTriangle } from "lucide-react";
import { useTranslation } from "react-i18next";
import { Layout } from "@/components/layout/Layout";
import { Seo } from "@/components/Seo";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";

const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL as string;
const SUPABASE_ANON_KEY = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY as string;

type State =
  | { kind: "loading" }
  | { kind: "ready"; email?: string }
  | { kind: "already" }
  | { kind: "submitting" }
  | { kind: "done" }
  | { kind: "invalid"; message: string };

const Unsubscribe = () => {
  const { t } = useTranslation("pages");
  const [params] = useSearchParams();
  const token = params.get("token") ?? "";
  const [state, setState] = useState<State>({ kind: "loading" });

  useEffect(() => {
    let cancelled = false;
    if (!token) {
      setState({ kind: "invalid", message: t("unsubscribe.missingToken") });
      return;
    }
    (async () => {
      try {
        const url = `${SUPABASE_URL}/functions/v1/handle-email-unsubscribe?token=${encodeURIComponent(token)}`;
        const res = await fetch(url, { headers: { apikey: SUPABASE_ANON_KEY } });
        const data = await res.json().catch(() => ({}));
        if (cancelled) return;
        if (!res.ok) {
          setState({ kind: "invalid", message: data?.error ?? t("unsubscribe.invalidLink") });
          return;
        }
        if (data?.alreadyUnsubscribed || data?.already_unsubscribed || data?.used) {
          setState({ kind: "already" });
          return;
        }
        setState({ kind: "ready", email: data?.email });
      } catch {
        if (!cancelled) setState({ kind: "invalid", message: t("unsubscribe.couldNotValidate") });
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [token, t]);

  const confirm = async () => {
    setState({ kind: "submitting" });
    try {
      const { data, error } = await supabase.functions.invoke("handle-email-unsubscribe", {
        body: { token },
      });
      if (error) throw error;
      if ((data as any)?.error) throw new Error((data as any).error);
      setState({ kind: "done" });
    } catch (e) {
      const msg = e instanceof Error ? e.message : t("unsubscribe.couldNotUnsubscribe");
      setState({ kind: "invalid", message: msg });
    }
  };

  return (
    <Layout>
      <Seo
        title={t("unsubscribe.seoTitle")}
        description={t("unsubscribe.seoDescription")}
        canonicalPath="/unsubscribe"
        noindex
      />
      <section className="relative py-24 md:py-32">
        <div className="container">
          <div className="mx-auto max-w-xl rounded-sm border border-border bg-card p-10 text-center shadow-elegant">
            {state.kind === "loading" && (
              <>
                <Loader2 className="mx-auto h-10 w-10 animate-spin text-burgundy" strokeWidth={1.25} />
                <p className="mt-6 font-serif text-lg italic text-foreground/80">
                  {t("unsubscribe.validating")}
                </p>
              </>
            )}

            {state.kind === "ready" && (
              <>
                <MailX className="mx-auto h-12 w-12 text-burgundy" strokeWidth={1.25} />
                <h1 className="mt-6 font-serif text-4xl">{t("unsubscribe.title")}</h1>
                <div className="gold-divider mx-auto mt-5 w-20" />
                <p className="mt-6 font-serif text-lg italic leading-relaxed text-foreground/80">
                  {state.email
                    ? t("unsubscribe.beforeWithEmail", { email: state.email })
                    : t("unsubscribe.beforeWithoutEmail")}
                </p>
                <Button
                  size="lg"
                  onClick={confirm}
                  className="btn-royal mt-8 border-0 text-burgundy-foreground hover:text-burgundy-foreground"
                >
                  {t("unsubscribe.confirm")}
                </Button>
              </>
            )}

            {state.kind === "submitting" && (
              <>
                <Loader2 className="mx-auto h-10 w-10 animate-spin text-burgundy" strokeWidth={1.25} />
                <p className="mt-6 font-serif text-lg italic text-foreground/80">
                  {t("unsubscribe.updating")}
                </p>
              </>
            )}

            {state.kind === "already" && (
              <>
                <CheckCircle2 className="mx-auto h-12 w-12 text-burgundy" strokeWidth={1.25} />
                <h1 className="mt-6 font-serif text-4xl">{t("unsubscribe.alreadyTitle")}</h1>
                <div className="gold-divider mx-auto mt-5 w-20" />
                <p className="mt-6 font-serif text-lg italic leading-relaxed text-foreground/80">
                  {t("unsubscribe.alreadyBody")}
                </p>
                <Button asChild variant="outline" size="lg" className="mt-8">
                  <Link to="/">{t("unsubscribe.backHome")}</Link>
                </Button>
              </>
            )}

            {state.kind === "done" && (
              <>
                <CheckCircle2 className="mx-auto h-12 w-12 text-burgundy" strokeWidth={1.25} />
                <h1 className="mt-6 font-serif text-4xl">{t("unsubscribe.doneTitle")}</h1>
                <div className="gold-divider mx-auto mt-5 w-20" />
                <p className="mt-6 font-serif text-lg italic leading-relaxed text-foreground/80">
                  {t("unsubscribe.doneBody")}
                </p>
                <Button asChild variant="outline" size="lg" className="mt-8">
                  <Link to="/">{t("unsubscribe.backHome")}</Link>
                </Button>
              </>
            )}

            {state.kind === "invalid" && (
              <>
                <AlertTriangle className="mx-auto h-12 w-12 text-destructive" strokeWidth={1.25} />
                <h1 className="mt-6 font-serif text-4xl">{t("unsubscribe.invalidTitle")}</h1>
                <div className="gold-divider mx-auto mt-5 w-20" />
                <p className="mt-6 font-sans text-sm text-muted-foreground">{state.message}</p>
                <Button asChild variant="outline" size="lg" className="mt-8">
                  <Link to="/contact">{t("unsubscribe.contactUs")}</Link>
                </Button>
              </>
            )}
          </div>
        </div>
      </section>
    </Layout>
  );
};

export default Unsubscribe;
