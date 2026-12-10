import { qualifiedSignupAttribution } from "@/lib/analytics";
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
import { Crown, Loader2, ScrollText, Sun } from "lucide-react";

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
    if (!sigRef.current || sigRef.current.isEmpty()) {
      toast.error(t("communityJoin.errors.sigEmpty"));
      return;
    }
    if (sigRef.current.pointCount() < 150) {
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
          analytics: qualifiedSignupAttribution(),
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
      <div className="container mx-auto max-w-3xl px-4 py-8 md:py-12">
        <article className="overflow-hidden rounded-md bg-card shadow-[0_18px_48px_hsl(var(--primary)/0.16)]">
          {/* Royal navy header */}
          <header className="bg-primary px-6 py-10 text-center md:px-10 md:py-12">
            <ScrollText className="mx-auto mb-4 h-10 w-10 text-gold-shine" strokeWidth={1.6} />
            <h1 className="font-serif text-3xl font-semibold leading-tight tracking-tight text-card md:text-5xl">
              {t("communityJoin.title")}
            </h1>
            <p className="mx-auto mt-4 max-w-xl text-card/75">
              {t("communityJoin.intro")}
            </p>
            <div className="mt-6 flex justify-center">
              <CommunityMembersCounter refreshKey={submitting ? 0 : 1} />
            </div>
          </header>

          <div className="px-5 py-8 md:px-11 md:py-10">
            {/* Declaration */}
            <section className="mb-10">
              <h2 className="flex items-center gap-4 text-center font-serif text-2xl font-semibold text-primary md:text-3xl">
                <span className="h-px w-8 flex-1 bg-gold-rich" aria-hidden />
                <span>{t("communityJoin.declarationTitle")}</span>
                <span className="h-px w-8 flex-1 bg-gold-rich" aria-hidden />
              </h2>

              <p className="mx-auto mt-6 max-w-xl text-center font-serif text-xl font-medium leading-snug text-primary md:text-2xl">
                {t("communityJoin.declarationLead")}
              </p>

              <div className="mt-8 grid gap-4 sm:grid-cols-2">
                <div className="rounded border border-gold-rich/30 border-t-[3px] border-t-gold-rich bg-background p-5 shadow-sm">
                  <Sun className="mb-3 h-9 w-9 text-gold-deep" strokeWidth={1.5} />
                  <p className="leading-relaxed text-foreground/90">
                    <strong className="text-primary">{t("communityJoin.card1Strong")}</strong>{" "}
                    {t("communityJoin.card1Text")}
                  </p>
                </div>
                <div className="rounded border border-gold-rich/30 border-t-[3px] border-t-gold-rich bg-background p-5 shadow-sm">
                  <Crown className="mb-3 h-9 w-9 text-gold-deep" strokeWidth={1.5} />
                  <p className="leading-relaxed text-foreground/90">
                    {t("communityJoin.card2Pre")}{" "}
                    <strong className="text-primary">{t("communityJoin.card2Strong")}</strong>{" "}
                    {t("communityJoin.card2Post")}
                  </p>
                </div>
              </div>

              <p className="mx-auto mt-8 max-w-xl text-center leading-relaxed text-foreground/90">
                {t("communityJoin.declarationP2")}
              </p>

              <ol className="mt-5 grid gap-3 sm:grid-cols-2">
                {commandments.map((c, i) => (
                  <li
                    key={c}
                    className="flex items-center gap-3.5 rounded bg-primary px-4 py-3.5 font-medium text-card last:sm:col-span-2"
                  >
                    <span
                      aria-hidden
                      className="grid h-9 w-9 flex-none place-items-center rounded-full border-[1.5px] border-gold-shine font-serif text-lg font-bold text-gold-shine"
                    >
                      {i + 1}
                    </span>
                    {c}
                  </li>
                ))}
              </ol>
            </section>

            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-5">
                <div className="grid gap-5 sm:grid-cols-2">
                  <FormField control={form.control} name="fullName" render={({ field }) => (
                    <FormItem>
                      <FormLabel className="font-semibold text-primary">{t("communityJoin.fullName")}</FormLabel>
                      <FormControl><Input {...field} maxLength={150} autoComplete="name" className="min-h-12" /></FormControl>
                      <FormMessage />
                    </FormItem>
                  )} />
                  <FormField control={form.control} name="fatherName" render={({ field }) => (
                    <FormItem>
                      <FormLabel className="font-semibold text-primary">{t("communityJoin.fatherName")}</FormLabel>
                      <FormControl><Input {...field} maxLength={150} className="min-h-12" /></FormControl>
                      <FormMessage />
                    </FormItem>
                  )} />
                  <FormField control={form.control} name="email" render={({ field }) => (
                    <FormItem className="sm:col-span-2">
                      <FormLabel className="font-semibold text-primary">{t("communityJoin.email")}</FormLabel>
                      <FormControl><Input type="email" inputMode="email" autoComplete="email" {...field} maxLength={255} className="min-h-12" /></FormControl>
                      <FormMessage />
                    </FormItem>
                  )} />
                  <FormField control={form.control} name="country" render={({ field }) => (
                    <FormItem>
                      <FormLabel className="font-semibold text-primary">{t("communityJoin.country")}</FormLabel>
                      <FormControl><Input {...field} autoComplete="country-name" className="min-h-12" /></FormControl>
                      <FormMessage />
                    </FormItem>
                  )} />
                  <FormField control={form.control} name="city" render={({ field }) => (
                    <FormItem>
                      <FormLabel className="font-semibold text-primary">{t("communityJoin.city")}</FormLabel>
                      <FormControl><Input {...field} autoComplete="address-level2" className="min-h-12" /></FormControl>
                      <FormMessage />
                    </FormItem>
                  )} />
                  <FormField control={form.control} name="phone" render={({ field }) => (
                    <FormItem className="sm:col-span-2">
                      <FormLabel className="font-semibold text-primary">{t("communityJoin.phone")}</FormLabel>
                      <FormControl><Input type="tel" inputMode="tel" autoComplete="tel" {...field} className="min-h-12" /></FormControl>
                      <FormMessage />
                    </FormItem>
                  )} />
                </div>

                <FormField control={form.control} name="acceptDeclaration" render={({ field }) => (
                  <FormItem className="flex flex-row items-start gap-3 rounded border border-gold-rich/30 bg-background p-4">
                    <FormControl>
                      <Checkbox
                        checked={!!field.value}
                        onCheckedChange={(v) => field.onChange(v === true ? true : undefined)}
                        className="mt-0.5 h-5 w-5"
                      />
                    </FormControl>
                    <div className="space-y-1 leading-snug">
                      <FormLabel className="cursor-pointer font-semibold text-primary">
                        {t("communityJoin.confirm")}
                      </FormLabel>
                      <FormMessage />
                    </div>
                  </FormItem>
                )} />

                <div>
                  <FormLabel className="mb-2 block font-semibold text-primary">{t("communityJoin.signature")}</FormLabel>
                  <SignaturePad ref={sigRef} onChange={() => setSigTouched((n) => n + 1)} />
                </div>

                <Button
                  type="submit"
                  disabled={submitting}
                  className="h-14 w-full bg-primary font-serif text-xl font-bold tracking-wide text-gold-shine shadow-md transition-all hover:bg-burgundy-rich hover:shadow-lg active:scale-[0.99]"
                >
                  {submitting ? (
                    <><Loader2 className="mr-2 h-5 w-5 animate-spin" /> {t("communityJoin.submitting")}</>
                  ) : t("communityJoin.submit")}
                </Button>
                <p className="text-center text-sm text-muted-foreground">
                  {t("communityJoin.afterRegistration")}
                </p>
                <span className="sr-only" aria-hidden>{sigTouched}</span>
              </form>
            </Form>
          </div>
        </article>
      </div>
    </Layout>
  );
};

export default CommunityJoin;
