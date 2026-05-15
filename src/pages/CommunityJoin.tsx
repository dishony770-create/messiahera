import { useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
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
  fullName: z.string().trim().min(2, "שם קצר מדי").max(150),
  fatherName: z.string().trim().min(2, "שם אב חסר").max(150),
  email: z.string().trim().email("כתובת אימייל לא תקינה").max(255),
  country: z.string().trim().max(100).optional().or(z.literal("")),
  city: z.string().trim().max(100).optional().or(z.literal("")),
  phone: z.string().trim().max(40).optional().or(z.literal("")),
  acceptDeclaration: z.literal(true, {
    errorMap: () => ({ message: "יש לאשר את ההצהרה" }),
  }),
});

type FormValues = z.infer<typeof schema>;

const COMMANDMENTS = [
  "Not to worship idols.",
  "Not to blaspheme the Divine Name.",
  "Not to murder.",
  "Not to steal.",
  "Not to commit sexual immorality.",
  "Not to eat flesh taken from a living animal.",
  "To establish systems of justice.",
];

const CommunityJoin = () => {
  const navigate = useNavigate();
  const sigRef = useRef<SignaturePadHandle>(null);
  const [submitting, setSubmitting] = useState(false);
  const [sigTouched, setSigTouched] = useState(0);

  const form = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      fullName: "", fatherName: "", email: "", country: "", city: "", phone: "",
      acceptDeclaration: undefined as unknown as true,
    },
  });

  const onSubmit = async (values: FormValues) => {
    if (!sigRef.current || sigRef.current.isEmpty()) {
      toast.error("נא לחתום בתוך תיבת החתימה");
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
          signatureDataUrl: sigRef.current.toDataURL(),
          acceptDeclaration: true,
        },
      });
      if (error || (data as any)?.error) {
        const msg = (data as any)?.error || error?.message || "שגיאה בהרשמה";
        toast.error(msg);
        return;
      }
      toast.success("הצטרפת לקהילה! התעודה נשלחה למייל שלך.", { duration: 5000 });
      setTimeout(() => navigate("/donate?from=community-join"), 1800);
    } catch (e) {
      toast.error("שגיאה בלתי צפויה");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Layout>
      <Seo
        title="הצטרפות לקהילת בני נח | MoshiachLife"
        description="הצהרה רשמית והרשמה לקהילת בני נח – שבע מצוות בני נח, חתימה דיגיטלית ותעודת חבר."
        canonicalPath="/community/join"
      />
      <article dir="rtl" className="container mx-auto max-w-3xl px-4 py-12">
        <header className="mb-10 text-center">
          <ScrollText className="mx-auto mb-4 h-10 w-10 text-accent" />
          <h1 className="font-serif text-4xl font-semibold tracking-tight text-primary md:text-5xl">
            הצטרפות לקהילת בני נח
          </h1>
          <p className="mx-auto mt-3 max-w-xl text-muted-foreground">
            קבל עליך את שבע מצוות בני נח, חתום דיגיטלית, וקבל תעודה רשמית למייל.
          </p>
          <div className="mt-6 flex justify-center">
            <CommunityMembersCounter refreshKey={submitting ? 0 : 1} />
          </div>
        </header>

        {/* Declaration */}
        <section
          dir="ltr"
          className="mb-10 rounded-lg border border-accent/30 bg-card/40 p-6 text-left shadow-inner md:p-8"
        >
          <h2 className="font-serif text-2xl font-semibold text-primary">
            Declaration Before Heaven
          </h2>
          <p className="mt-4 leading-relaxed text-foreground/90">
            I accept before Almighty God and the Rabbinical Court of the Bnei Noach Community,
            which represents Him, the Seven Commandments of the Children of Noah. I renounce
            every form of idolatry and commit myself to striving each day to improve my
            observance of God’s laws, as an expression of both my material and spiritual growth.
            I also believe in the coming of the true Moshiach according to the Holy Torah, and
            I accept upon myself the kingship of the Lubavitcher Rebbe as King Moshiach.
          </p>
          <p className="mt-4 leading-relaxed text-foreground/90">
            I have learned and acknowledge the Seven Universal Commandments given by God to
            humanity, and I wish to make them the ethical and spiritual foundation of my life:
          </p>
          <ol className="mt-4 list-decimal space-y-1.5 pl-6 text-foreground/90">
            {COMMANDMENTS.map((c) => <li key={c}>{c}</li>)}
          </ol>
        </section>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            <div className="grid gap-4 md:grid-cols-2">
              <FormField control={form.control} name="fullName" render={({ field }) => (
                <FormItem>
                  <FormLabel>שם מלא *</FormLabel>
                  <FormControl><Input {...field} maxLength={150} /></FormControl>
                  <FormMessage />
                </FormItem>
              )} />
              <FormField control={form.control} name="fatherName" render={({ field }) => (
                <FormItem>
                  <FormLabel>שם האב המלא *</FormLabel>
                  <FormControl><Input {...field} maxLength={150} /></FormControl>
                  <FormMessage />
                </FormItem>
              )} />
              <FormField control={form.control} name="email" render={({ field }) => (
                <FormItem className="md:col-span-2">
                  <FormLabel>אימייל *</FormLabel>
                  <FormControl><Input type="email" dir="ltr" {...field} maxLength={255} /></FormControl>
                  <FormMessage />
                </FormItem>
              )} />
              <FormField control={form.control} name="country" render={({ field }) => (
                <FormItem>
                  <FormLabel>מדינה</FormLabel>
                  <FormControl><Input {...field} /></FormControl>
                  <FormMessage />
                </FormItem>
              )} />
              <FormField control={form.control} name="city" render={({ field }) => (
                <FormItem>
                  <FormLabel>עיר</FormLabel>
                  <FormControl><Input {...field} /></FormControl>
                  <FormMessage />
                </FormItem>
              )} />
              <FormField control={form.control} name="phone" render={({ field }) => (
                <FormItem className="md:col-span-2">
                  <FormLabel>טלפון</FormLabel>
                  <FormControl><Input type="tel" dir="ltr" {...field} /></FormControl>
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
                    אני מאשר/ת את כל ההצהרה לעיל ומקבל/ת עלי את שבע מצוות בני נח
                  </FormLabel>
                  <FormMessage />
                </div>
              </FormItem>
            )} />

            <div>
              <FormLabel className="mb-2 block">חתימה דיגיטלית *</FormLabel>
              <SignaturePad ref={sigRef} onChange={() => setSigTouched((n) => n + 1)} />
            </div>

            <Button
              type="submit"
              disabled={submitting}
              className="btn-royal h-12 w-full text-base uppercase tracking-widest hover:text-burgundy-foreground"
            >
              {submitting ? (
                <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> שולח…</>
              ) : "אני מצטרף/ת לקהילה"}
            </Button>
            <p className="text-center text-xs text-muted-foreground">
              לאחר ההרשמה תועבר לעמוד התרומות. תעודת חבר תישלח למייל שלך.
            </p>
            <span className="sr-only" aria-hidden>{sigTouched}</span>
          </form>
        </Form>
      </article>
    </Layout>
  );
};

export default CommunityJoin;
