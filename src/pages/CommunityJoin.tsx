import { useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useTranslation } from "react-i18next";
import { Layout } from "@/components/layout/Layout";
import { Seo } from "@/components/Seo";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Form, FormControl, FormField, FormItem, FormLabel, FormMessage,
} from "@/components/ui/form";
import { SignaturePad, type SignaturePadHandle } from "@/components/SignaturePad";
import { CommunityMembersCounter } from "@/components/CommunityMembersCounter";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { Loader2, ScrollText } from "lucide-react";

const schema = z.object({
  fullName: z.string().trim().min(2, "Name is too short").max(150),
  fatherName: z.string().trim().min(2, "Father's name is required").max(150),
  email: z.string().trim().email("Invalid email address").max(255),
  country: z.string().trim().max(100).optional().or(z.literal("")),
  city: z.string().trim().max(100).optional().or(z.literal("")),
  phone: z.string().trim().max(40).optional().or(z.literal("")),
  acceptDeclaration: z.literal(true, {
    errorMap: () => ({ message: "You must accept the declaration" }),
  }),
});

type FormValues = z.infer<typeof schema>;

const CommunityJoin = () => {
  const { t, i18n } = useTranslation("pages");
  const navigate = useNavigate();
  const sigRef = useRef<SignaturePadHandle>(null);
  const [submitting, setSubmitting] = useState(false);
  const [sigTouched, setSigTouched] = useState(0);

  const commandments = t("communityJoin.commandments", { returnObjects: true }) as string[];

  const form = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      fullName: "", fatherName: "", email: "", country: "", city: "", phone: "",
      acceptDeclaration: undefined as unknown as true,
    },
  });

  const errorMessageFor = (code?: string, fallback?: string) => {
    switch (code) {
      case "signature_missing":
      case "signature_empty":
        return t("communityJoin.errors.sigEmpty");
      case "signature_too_short":
        return t("communityJoin.errors.sigTooShort");
      case "signature_too_large":
        return t("communityJoin.errors.sigTooLarge");
      case "invalid_email":
        return t("communityJoin.errors.invalidEmail");
      case "invalid_name":
        return t("communityJoin.errors.invalidName");
      case "email_already_registered":
        return t("communityJoin.errors.emailAlreadyRegistered");
      case "server_error":
        return t("communityJoin.errors.serverError");
      default:
        return fallback || t("communityJoin.errors.registrationFailed");
    }
  };

  const onSubmit = async (values: FormValues) => {
    console.info("DBG onSubmit", { empty: sigRef.current?.isEmpty(), pts: sigRef.current?.pointCount() });
    if (!sigRef.current || sigRef.current.isEmpty()) {
      toast.error(t("communityJoin.errors.sigEmpty"));
      return;
    }
    if (sigRef.current.pointCount() < 12) {
      toast.error(t("communityJoin.errors.sigTooShort"));
      return;
    }
    const signatureDataUrl = sigRef.current.toCompressedDataURL();
    if (!signatureDataUrl || signatureDataUrl.length < 100) {
      toast.error(t("communityJoin.errors.sigEmpty"));
      return;
    }
    if (signatureDataUrl.length > 700000) {
      toast.error(t("communityJoin.errors.sigTooLarge"));
      return;
    }
    setSubmitting(true);
    try {
      const { data, error } = await supabase.functions.invoke("submit-community-membership", {
        body: {
          fullName: values.fullName,
          fatherName: values.fatherName,
          email: values.email,
          country: values.country || undefined,
          city: values.city || undefined,
          phone: values.phone || undefined,
          signatureDataUrl,
          acceptDeclaration: true,
        },
      });
      const payload = data as any;
      if (error || payload?.error) {
        const code = payload?.code as string | undefined;
        const msg = errorMessageFor(code, payload?.error || error?.message);
        // Email-already-registered is a soft outcome — certificate is re-sent, so acknowledge as info.
        if (code === "email_already_registered") {
          toast.success(msg, { duration: 6000 });
          setTimeout(() => navigate("/"), 2000);
        } else {
          toast.error(msg);
        }
        return;
      }
      toast.success(t("communityJoin.success"), { duration: 5000 });
      setTimeout(() => navigate("/"), 1800);
    } catch (e) {
      toast.error(t("communityJoin.errors.unexpected"));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Layout>
      <Seo
        title={t("communityJoin.seoTitle")}
        description={t("communityJoin.seoDescription")}
        canonicalPath="/community/join"
        type="website"
        jsonLd={{
          "@context": "https://schema.org",
          "@type": "WebPage",
          name: t("communityJoin.seoTitle"),
          description: t("communityJoin.seoDescription"),
          url: "https://messiahera.com/community/join",
          inLanguage: i18n.language,
          isPartOf: {
            "@type": "WebSite",
            name: "MESSIAHERA",
            url: "https://messiahera.com",
          },
        }}
      />
      <article className="container mx-auto max-w-3xl px-4 py-12">
        <header className="mb-10 text-center">
          <ScrollText className="mx-auto mb-4 h-10 w-10 text-accent" />
          <h1 className="font-serif text-4xl font-semibold tracking-tight text-primary md:text-5xl">
            {t("communityJoin.title")}
          </h1>
          <p className="mx-auto mt-3 max-w-xl text-muted-foreground">
            {t("communityJoin.intro")}
          </p>
          <div className="mt-6 flex justify-center">
            <CommunityMembersCounter refreshKey={submitting ? 0 : 1} />
          </div>
        </header>

        {/* Declaration */}
        <section className="mb-10 rounded-lg border border-accent/30 bg-card/40 p-6 text-left shadow-inner md:p-8">
          <h2 className="font-serif text-2xl font-semibold text-primary">
            {t("communityJoin.declarationTitle")}
          </h2>
          <p className="mt-4 leading-relaxed text-foreground/90">
            {t("communityJoin.declarationP1")}
          </p>
          <p className="mt-4 leading-relaxed text-foreground/90">
            {t("communityJoin.declarationP2")}
          </p>
          <ol className="mt-4 list-decimal space-y-1.5 pl-6 text-foreground/90">
            {commandments.map((c) => <li key={c}>{c}</li>)}
          </ol>
        </section>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit, (e) => console.info("DBG invalid", JSON.stringify(Object.keys(e))))} className="space-y-6">
            <div className="grid gap-4 md:grid-cols-2">
              <FormField control={form.control} name="fullName" render={({ field }) => (
                <FormItem>
                  <FormLabel>{t("communityJoin.fullName")}</FormLabel>
                  <FormControl><Input {...field} maxLength={150} /></FormControl>
                  <FormMessage />
                </FormItem>
              )} />
              <FormField control={form.control} name="fatherName" render={({ field }) => (
                <FormItem>
                  <FormLabel>{t("communityJoin.fatherName")}</FormLabel>
                  <FormControl><Input {...field} maxLength={150} /></FormControl>
                  <FormMessage />
                </FormItem>
              )} />
              <FormField control={form.control} name="email" render={({ field }) => (
                <FormItem className="md:col-span-2">
                  <FormLabel>{t("communityJoin.email")}</FormLabel>
                  <FormControl><Input type="email" {...field} maxLength={255} /></FormControl>
                  <FormMessage />
                </FormItem>
              )} />
              <FormField control={form.control} name="country" render={({ field }) => (
                <FormItem>
                  <FormLabel>{t("communityJoin.country")}</FormLabel>
                  <FormControl><Input {...field} /></FormControl>
                  <FormMessage />
                </FormItem>
              )} />
              <FormField control={form.control} name="city" render={({ field }) => (
                <FormItem>
                  <FormLabel>{t("communityJoin.city")}</FormLabel>
                  <FormControl><Input {...field} /></FormControl>
                  <FormMessage />
                </FormItem>
              )} />
              <FormField control={form.control} name="phone" render={({ field }) => (
                <FormItem className="md:col-span-2">
                  <FormLabel>{t("communityJoin.phone")}</FormLabel>
                  <FormControl><Input type="tel" {...field} /></FormControl>
                  <FormMessage />
                </FormItem>
              )} />
            </div>

            <FormField control={form.control} name="acceptDeclaration" render={({ field }) => (
              <FormItem className="flex flex-row items-start gap-3 rounded-md border border-accent/30 bg-card/30 p-4">
                <FormControl>
                  <Checkbox
                    checked={!!field.value}
                    onCheckedChange={(v) => field.onChange(v === true ? true : undefined)}
                    className="mt-0.5"
                  />
                </FormControl>
                <div className="space-y-1 leading-snug">
                  <FormLabel className="cursor-pointer font-medium text-foreground">
                    {t("communityJoin.confirm")}
                  </FormLabel>
                  <FormMessage />
                </div>
              </FormItem>
            )} />

            <div>
              <FormLabel className="mb-2 block">{t("communityJoin.signature")}</FormLabel>
              <SignaturePad ref={sigRef} onChange={() => setSigTouched((n) => n + 1)} />
            </div>

            <Button
              type="submit"
              disabled={submitting}
              className="btn-royal h-12 w-full text-base uppercase tracking-widest hover:text-burgundy-foreground"
            >
              {submitting ? (
                <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> {t("communityJoin.submitting")}</>
              ) : t("communityJoin.submit")}
            </Button>
            <p className="text-center text-xs text-muted-foreground">
              {t("communityJoin.afterRegistration")}
            </p>
            <span className="sr-only" aria-hidden>{sigTouched}</span>
          </form>
        </Form>
      </article>
    </Layout>
  );
};

export default CommunityJoin;
