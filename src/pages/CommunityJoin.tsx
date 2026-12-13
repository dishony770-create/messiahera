import { qualifiedSignupAttribution } from "@/lib/analytics";
import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useTranslation } from "react-i18next";
import { Layout } from "@/components/layout/Layout";
import { Seo } from "@/components/Seo";
import { Button } from "@/components/brand/Button";
import { acceptsAllCommandments, suggestedEmail, typedSignatureMatches, typedSignatureImage } from "@/lib/community-join";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Form, FormControl, FormField, FormItem, FormLabel, FormMessage,
} from "@/components/ui/form";
import { SignaturePad, type SignaturePadHandle } from "@/components/SignaturePad";
import { CommunityMembersCounter } from "@/components/CommunityMembersCounter";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { Check, Crown, Loader2, ScrollText, Sun } from "lucide-react";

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
  const [accepted, setAccepted] = useState<boolean[]>(Array(7).fill(false));
  const [typedMode, setTypedMode] = useState(false);
  const [typedName, setTypedName] = useState('');
  const [summary, setSummary] = useState('');
  const [success, setSuccess] = useState(false);
  const [website, setWebsite] = useState('');
  const allAccepted = acceptsAllCommandments(accepted);
  const acceptedCount = accepted.filter(Boolean).length;
  useEffect(() => {
    if (!success) return;
    const timer = setTimeout(() => navigate('/'), 8000);
    return () => clearTimeout(timer);
  }, [success, navigate]);

  const commandments = t("communityJoin.commandments", { returnObjects: true }) as string[];

  const form = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      fullName: "", fatherName: "", email: "", country: "", city: "", phone: "",
      acceptDeclaration: undefined as unknown as true,
    },
  });

  const watched = form.watch();
  const emailSuggestion = suggestedEmail(watched.email);
  const detailsReady = watched.fullName.trim().length >= 2 && watched.fatherName.trim().length >= 2 && z.string().email().safeParse(watched.email.trim()).success;
  const signatureReady = typedMode ? typedSignatureMatches(typedName, watched.fullName) : sigTouched > 0 && !!sigRef.current && !sigRef.current.isEmpty();
  const fail = (message: string, id: string) => {
    setSummary(message);
    const target = document.getElementById(id);
    target?.scrollIntoView({block: 'center', behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth'});
    target?.focus({preventScroll: true});
  };

  const errorMessageFor = (code?: string, fallback?: string) => {
    switch (code) {
      case "commandments_required": return t("communityJoin.acceptAllRequired");
      case "rate_limited": return t("communityJoin.tryLater");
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
    if (!allAccepted) { fail(t("communityJoin.acceptAllRequired"), 'commandments'); return; }
    setSummary('');
    if (!signatureReady) { fail(t("communityJoin.errors.sigEmpty"), 'signature-section'); return; }
    if (typedMode && !typedSignatureMatches(typedName, values.fullName)) { fail(t("communityJoin.typeNameHelp"), 'typed-signature'); return; }
    if (!typedMode && sigRef.current!.pointCount() < 150) {
      fail(t("communityJoin.errors.sigTooShort"), 'signature-section'); return;
    }
    const signatureDataUrl = typedMode ? typedSignatureImage(typedName) : sigRef.current!.toCompressedDataURL();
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
          acceptedCommandments: accepted,
          website,
          analytics: qualifiedSignupAttribution(),
        },
      });
      const payload = data as any;
      if (error || payload?.error) {
        const code = payload?.code as string | undefined;
        const msg = errorMessageFor(code, payload?.error || error?.message);
        setSummary(msg);
        toast.error(msg);
        return;
      }
      setSuccess(true);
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
      <div className="container mx-auto max-w-[780px] px-5 py-8 md:py-14">
        <article className="overflow-hidden rounded-3xl border border-border bg-card shadow-card">
          {/* Declaration header */}
          <header className="relative isolate overflow-hidden bg-band px-6 py-10 text-center text-primary-foreground md:px-10 md:py-12">
            <span aria-hidden className="pointer-events-none absolute -end-20 -top-24 -z-10 h-72 w-72 rounded-full bg-accent/40 blur-3xl" />
            <span aria-hidden className="pointer-events-none absolute -start-20 -bottom-24 -z-10 h-72 w-72 rounded-full bg-sky/40 blur-3xl" />
            <ScrollText className="mx-auto mb-4 h-10 w-10 text-primary-foreground" strokeWidth={1.6} />
            <h1 className="font-serif text-3xl font-semibold leading-tight tracking-tight text-card md:text-5xl">
              {t("communityJoin.title")}
            </h1>
            <p className="mx-auto mt-4 max-w-xl text-primary-foreground/95">
              {t("communityJoin.intro")}
            </p>
            <div className="mt-6 flex justify-center">
              <CommunityMembersCounter refreshKey={submitting ? 0 : 1} tone="band" />
            </div>
          </header>

          {success ? <div role="status" className="px-6 py-14 text-center">
            <span className="mx-auto mb-5 grid h-20 w-20 place-items-center rounded-full bg-primary text-primary-foreground"><Check className="h-10 w-10" /></span>
            <h2 className="font-serif text-3xl">{t("communityJoin.welcome")}</h2>
            <p className="mx-auto my-6 max-w-md leading-7 text-muted-foreground">{t("communityJoin.received")}</p>
            <Button onClick={() => navigate('/')}>{t("communityJoin.returnHome")}</Button>
          </div> : <>
          <div className="flex flex-wrap justify-center gap-2 border-b border-border bg-secondary px-4 py-4" aria-label={t("communityJoin.progress")}>
            {[{label: `${t("communityJoin.stepLaws")} ${acceptedCount}/7`, ready: allAccepted}, {label: t("communityJoin.stepDetails"), ready: detailsReady}, {label: t("communityJoin.stepSign"), ready: !!watched.acceptDeclaration && signatureReady}].map((step, i) => <span key={i} className={`inline-flex items-center gap-2 rounded-full border px-3 py-2 text-xs font-semibold ${step.ready ? 'border-primary/20 bg-tint-purple text-primary' : 'border-border bg-card text-muted-foreground'}`}><span aria-hidden className="grid h-5 w-5 place-items-center rounded-full bg-secondary text-primary">{step.ready ? <Check className="h-3 w-3" /> : i + 1}</span>{step.label}</span>)}
          </div>
          <div className="px-5 py-8 md:px-11 md:py-10">
            <p id="acceptance-help" className="mb-8 rounded-2xl border border-primary/20 bg-tint-purple p-5 text-center font-semibold leading-7 text-purple-deep">{t("communityJoin.acceptAllRequired")}</p>
            {/* Declaration */}
            <section className="mb-10">
              <h2 className="flex items-center gap-4 text-center font-serif text-2xl font-semibold text-primary md:text-3xl">
                <span className="h-px w-8 flex-1 bg-primary/20" aria-hidden />
                <span>{t("communityJoin.declarationTitle")}</span>
                <span className="h-px w-8 flex-1 bg-primary/20" aria-hidden />
              </h2>

              <p className="mx-auto mt-6 max-w-xl text-center font-serif text-xl font-medium leading-snug text-primary md:text-2xl">
                {t("communityJoin.declarationLead")}
              </p>

              <div className="mt-8 grid gap-4 sm:grid-cols-2">
                <div className="rounded-3xl border border-border bg-secondary p-5 shadow-card">
                  <Sun className="mb-3 h-9 w-9 text-sky-deep" strokeWidth={1.5} />
                  <p className="leading-relaxed text-foreground/90">
                    <strong className="text-primary">{t("communityJoin.card1Strong")}</strong>{" "}
                    {t("communityJoin.card1Text")}
                  </p>
                </div>
                <div className="rounded-3xl border border-border bg-secondary p-5 shadow-card">
                  <Crown className="mb-3 h-9 w-9 text-sky-deep" strokeWidth={1.5} />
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

              <fieldset id="commandments" tabIndex={-1} aria-describedby="acceptance-help" className="mt-5 rounded-2xl focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-ring">
                <legend className="sr-only">{t("communityJoin.stepLaws")}</legend>
                <div className="mb-3 flex flex-wrap items-center justify-between gap-2 text-sm">
                  <span role="status" className="text-muted-foreground">{t("communityJoin.acceptedCount", {count: acceptedCount})}</span>
                  <button type="button" disabled={submitting} onClick={() => setAccepted(Array(7).fill(!allAccepted))} className="min-h-11 rounded-full px-2 font-semibold text-primary underline focus-visible:ring-[3px] focus-visible:ring-ring">{t(allAccepted ? "communityJoin.clearAll" : "communityJoin.acceptAll")}</button>
                </div>
                <div className="grid gap-3 sm:grid-cols-2">
                  {commandments.map((commandment, i) => <label key={i} className={`relative flex min-h-[60px] cursor-pointer items-center gap-3 rounded-2xl border p-4 font-medium transition-colors motion-reduce:transition-none last:sm:col-span-2 ${accepted[i] ? 'border-primary bg-band text-primary-foreground' : 'border-primary/25 bg-card text-foreground hover:border-primary'}`}>
                    <input type="checkbox" checked={accepted[i]} disabled={submitting} onChange={e => setAccepted(previous => previous.map((value, index) => index === i ? e.target.checked : value))} className="peer absolute inset-0 z-10 h-full w-full cursor-pointer opacity-0" />
                    <span aria-hidden className="pointer-events-none absolute inset-0 rounded-2xl peer-focus-visible:ring-[3px] peer-focus-visible:ring-ring peer-focus-visible:ring-offset-2" />
                    <span aria-hidden className={`grid h-7 w-7 shrink-0 place-items-center rounded-full border-2 ${accepted[i] ? 'border-primary-foreground bg-primary-foreground text-primary' : 'border-primary text-primary'}`}>{accepted[i] ? <Check className="h-4 w-4" /> : i + 1}</span>
                    <span>{commandment}</span>
                  </label>)}
                </div>
              </fieldset>
            </section>

            <Form {...form}>
              <form noValidate onSubmit={form.handleSubmit(onSubmit, () => {
                const missing = [!allAccepted && t('communityJoin.stepLaws'), !detailsReady && t('communityJoin.stepDetails'), !watched.acceptDeclaration && t('communityJoin.stepSign'), !signatureReady && t('communityJoin.signature')].filter(Boolean).join(' · ');
                fail(t('communityJoin.stillNeeded', {items: missing}), !allAccepted ? 'commandments' : !detailsReady ? 'details-section' : 'signature-section');
              })} className="space-y-5">
                <div id="details-section" tabIndex={-1} className="grid gap-5 border-t border-border pt-7 sm:grid-cols-2">
                  <FormField control={form.control} name="fullName" render={({ field }) => (
                    <FormItem>
                      <FormLabel className="font-semibold text-primary">{t("communityJoin.fullName")}</FormLabel>
                      <FormControl><Input {...field} maxLength={150} autoComplete="name" className="min-h-12 rounded-full" /></FormControl>
                      <FormMessage />
                    </FormItem>
                  )} />
                  <FormField control={form.control} name="fatherName" render={({ field }) => (
                    <FormItem>
                      <FormLabel className="font-semibold text-primary">{t("communityJoin.fatherName")}</FormLabel>
                      <FormControl><Input {...field} maxLength={150} className="min-h-12 rounded-full" /></FormControl>
                      <FormMessage />
                    </FormItem>
                  )} />
                  <FormField control={form.control} name="email" render={({ field }) => (
                    <FormItem className="sm:col-span-2">
                      <FormLabel className="font-semibold text-primary">{t("communityJoin.email")}</FormLabel>
                      <FormControl><Input type="email" inputMode="email" autoComplete="email" {...field} maxLength={255} className="min-h-12 rounded-full" /></FormControl>
                      <FormMessage />
                      {emailSuggestion && <button type="button" onClick={() => form.setValue('email', emailSuggestion, {shouldValidate: true})} className="min-h-11 text-sm text-primary underline">{t("communityJoin.emailSuggestion", {email: emailSuggestion})}</button>}
                    </FormItem>
                  )} />
                  <FormField control={form.control} name="country" render={({ field }) => (
                    <FormItem>
                      <FormLabel className="font-semibold text-primary">{t("communityJoin.country")}</FormLabel>
                      <FormControl><Input {...field} autoComplete="country-name" className="min-h-12 rounded-full" /></FormControl>
                      <FormMessage />
                    </FormItem>
                  )} />
                  <FormField control={form.control} name="city" render={({ field }) => (
                    <FormItem>
                      <FormLabel className="font-semibold text-primary">{t("communityJoin.city")}</FormLabel>
                      <FormControl><Input {...field} autoComplete="address-level2" className="min-h-12 rounded-full" /></FormControl>
                      <FormMessage />
                    </FormItem>
                  )} />
                  <FormField control={form.control} name="phone" render={({ field }) => (
                    <FormItem className="sm:col-span-2">
                      <FormLabel className="font-semibold text-primary">{t("communityJoin.phone")}</FormLabel>
                      <FormControl><Input type="tel" inputMode="tel" autoComplete="tel" {...field} className="min-h-12 rounded-full" /></FormControl>
                      <FormMessage />
                    </FormItem>
                  )} />
                </div>

                <FormField control={form.control} name="acceptDeclaration" render={({ field }) => (
                  <FormItem className="flex flex-row items-start gap-3 rounded-2xl border border-border bg-secondary p-4">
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

                <div id="signature-section" tabIndex={-1}>
                  <p className="mb-2 block font-semibold text-primary">{t("communityJoin.signature")}</p>
                  <label className="mb-3 flex min-h-11 cursor-pointer items-center gap-3 text-sm text-primary">
                    <input type="checkbox" checked={typedMode} onChange={e => setTypedMode(e.target.checked)} className="h-5 w-5 accent-primary focus-visible:ring-[3px] focus-visible:ring-ring" />{t("communityJoin.typeInstead")}
                  </label>
                  {typedMode ? <div><label htmlFor="typed-signature" className="mb-2 block text-sm text-primary">{t("communityJoin.typeNameHelp")}</label><Input id="typed-signature" value={typedName} maxLength={150} onChange={e => setTypedName(e.target.value)} className="min-h-12 rounded-full font-serif" /></div> : <SignaturePad ref={sigRef} onChange={() => setSigTouched((n) => n + 1)} />}
                </div>
                <div hidden aria-hidden="true"><input tabIndex={-1} autoComplete="off" name="website" value={website} onChange={e => setWebsite(e.target.value)} /></div>
                {summary && <p role="alert" className="rounded-2xl border border-destructive/30 bg-destructive/5 p-4 text-sm text-destructive">{summary}</p>}
                {!allAccepted && <p className="text-center text-sm font-semibold text-primary">{t("communityJoin.acceptAllRequired")}</p>}

                <Button
                  type="submit"
                  disabled={submitting || !allAccepted}
                  variant="cta" className="h-14 w-full whitespace-normal text-lg"
                >
                  {submitting ? (
                    <><Loader2 className="me-2 h-5 w-5 animate-spin" /> {t("communityJoin.submitting")}</>
                  ) : t("communityJoin.submit")}
                </Button>
                <p className="text-center text-sm text-muted-foreground">
                  {t("communityJoin.registrationNote")}
                </p>
                <span className="sr-only" aria-hidden>{sigTouched}</span>
              </form>
            </Form>
          </div>
          </>}
        </article>
      </div>
    </Layout>
  );
};

export default CommunityJoin;
