import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Mail, Send, MessageCircle } from "lucide-react";
import { Layout } from "@/components/layout/Layout";
import { Seo } from "@/components/Seo";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { supabase } from "@/integrations/supabase/client";
import { submissionRef } from "@/lib/contact-ref";
import { toast } from "sonner";

const ContactSchema = z.object({
  name: z.string().trim().min(1, "Name is required").max(100),
  email: z.string().trim().email("Please enter a valid email").max(255),
  subject: z.string().trim().min(1, "Subject is required").max(200),
  message: z.string().trim().min(1, "Message is required").max(5000),
});

type ContactForm = z.infer<typeof ContactSchema>;

const Contact = () => {
  const navigate = useNavigate();
  const [submitting, setSubmitting] = useState(false);
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<ContactForm>({
    resolver: zodResolver(ContactSchema),
    defaultValues: { name: "", email: "", subject: "", message: "" },
  });

  const onSubmit = async (values: ContactForm) => {
    setSubmitting(true);
    try {
      const { data, error } = await supabase.functions.invoke("send-contact-email", {
        body: values,
      });
      if (error) throw error;
      const result = data as {
        success?: boolean;
        emailSent?: boolean;
        id?: string;
        error?: string;
      } | null;
      if (result?.error) throw new Error(result.error);

      const status: "sent" | "saved" = result?.emailSent ? "sent" : "saved";

      // Fire-and-forget confirmation email to the submitter (transactional).
      // Failures here must not block the success flow.
      if (result?.id) {
        supabase.functions
          .invoke("send-transactional-email", {
            body: {
              templateName: "contact-confirmation",
              recipientEmail: values.email,
              idempotencyKey: `contact-confirm-${result.id}`,
              templateData: {
                name: values.name,
                subject: values.subject,
                message: values.message,
                reference: submissionRef(result.id),
              },
            },
          })
          .catch((err) => {
            console.warn("contact-confirmation send failed:", err);
          });
      }

      reset();
      navigate("/contact/thank-you", {
        replace: true,
        state: { status, name: values.name, id: result?.id ?? null },
      });
    } catch (e: unknown) {
      const msg = e instanceof Error ? e.message : "Something went wrong. Please try again.";
      toast.error(msg);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Layout>
      <Seo
        title="Contact Us — Get in Touch"
        description="Reach out with questions, feedback, or to share your story. We'd love to hear from you on the journey toward the Era of Redemption."
        canonicalPath="/contact"
        jsonLd={{
          "@context": "https://schema.org",
          "@type": "ContactPage",
          name: "Contact — Era of Redemption",
          inLanguage: "en-US",
        }}
      />

      <section className="relative overflow-hidden py-20 md:py-28">
        {/* Decorative blurred blobs */}
        <div
          aria-hidden
          className="pointer-events-none absolute -left-32 top-10 h-72 w-72 rounded-full bg-[hsl(var(--gold-rich)/0.18)] blur-3xl"
        />
        <div
          aria-hidden
          className="pointer-events-none absolute -right-24 bottom-0 h-80 w-80 rounded-full bg-[hsl(var(--burgundy-rich)/0.18)] blur-3xl"
        />

        <div className="container relative">
          <div className="mx-auto max-w-2xl text-center" data-reveal>
            <Mail className="mx-auto h-10 w-10 text-burgundy animate-float" strokeWidth={1.25} />
            <h1 className="mt-6 font-serif text-5xl md:text-6xl">Contact Us</h1>
            <div className="gold-divider-ornate mx-auto mt-6 w-48" />
            <p className="mt-6 font-serif text-lg italic leading-relaxed text-foreground/80">
              Questions, reflections, or a story to share — we'd love to hear from you.
            </p>
          </div>

          <div className="mx-auto mt-12 max-w-xl" data-reveal>
            <a
              href="https://wa.me/19179140527?text=Hi%2C%20I%27d%20like%20to%20get%20in%20touch."
              target="_blank"
              rel="noopener noreferrer"
              className="group flex items-center justify-between gap-4 rounded-sm border border-border bg-card/95 p-5 shadow-elegant backdrop-blur-sm transition-all hover:shadow-glow-gold"
            >
              <div className="flex items-center gap-4">
                <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[#25D366]/10 text-[#25D366] transition-transform group-hover:scale-110">
                  <MessageCircle className="h-6 w-6" strokeWidth={1.75} />
                </span>
                <div>
                  <p className="font-serif text-lg text-burgundy">Chat with us on WhatsApp</p>
                  <p className="font-sans text-xs text-foreground/65">Quick, direct — no bots, no forms.</p>
                </div>
              </div>
              <span className="font-sans text-xs uppercase tracking-[0.25em] text-accent opacity-0 transition-opacity group-hover:opacity-100">
                Open →
              </span>
            </a>

            <div className="my-8 flex items-center gap-4" aria-hidden>
              <div className="h-px flex-1 bg-gradient-to-r from-transparent via-[hsl(var(--gold-rich)/0.4)] to-transparent" />
              <span className="font-sans text-[10px] uppercase tracking-[0.3em] text-accent">or send a message</span>
              <div className="h-px flex-1 bg-gradient-to-r from-transparent via-[hsl(var(--gold-rich)/0.4)] to-transparent" />
            </div>


            <form
              onSubmit={handleSubmit(onSubmit)}
              className="space-y-5 rounded-sm border border-border bg-card/95 p-8 shadow-elegant backdrop-blur-sm"
              noValidate
            >
              <div>
                <Label htmlFor="name" className="text-xs uppercase tracking-widest text-accent">
                  Name
                </Label>
                <Input
                  id="name"
                  autoComplete="name"
                  {...register("name")}
                  className="mt-2 transition-shadow focus-visible:shadow-glow-gold focus-visible:ring-[hsl(var(--gold-rich))]"
                />
                {errors.name && (
                  <p className="mt-1 text-xs text-destructive">{errors.name.message}</p>
                )}
              </div>

              <div>
                <Label htmlFor="email" className="text-xs uppercase tracking-widest text-accent">
                  Email
                </Label>
                <Input
                  id="email"
                  type="email"
                  autoComplete="email"
                  {...register("email")}
                  className="mt-2 transition-shadow focus-visible:shadow-glow-gold focus-visible:ring-[hsl(var(--gold-rich))]"
                />
                {errors.email && (
                  <p className="mt-1 text-xs text-destructive">{errors.email.message}</p>
                )}
              </div>

              <div>
                <Label htmlFor="subject" className="text-xs uppercase tracking-widest text-accent">
                  Subject
                </Label>
                <Input
                  id="subject"
                  {...register("subject")}
                  className="mt-2 transition-shadow focus-visible:shadow-glow-gold focus-visible:ring-[hsl(var(--gold-rich))]"
                />
                {errors.subject && (
                  <p className="mt-1 text-xs text-destructive">{errors.subject.message}</p>
                )}
              </div>

              <div>
                <Label htmlFor="message" className="text-xs uppercase tracking-widest text-accent">
                  Message
                </Label>
                <Textarea
                  id="message"
                  rows={6}
                  {...register("message")}
                  className="mt-2 transition-shadow focus-visible:shadow-glow-gold focus-visible:ring-[hsl(var(--gold-rich))]"
                />
                {errors.message && (
                  <p className="mt-1 text-xs text-destructive">{errors.message.message}</p>
                )}
              </div>

              <Button
                type="submit"
                size="lg"
                disabled={submitting}
                className="btn-royal w-full border-0 text-burgundy-foreground hover:text-burgundy-foreground"
              >
                <Send className="mr-2 h-4 w-4" />
                {submitting ? "Sending..." : "Send Message"}
              </Button>
            </form>
          </div>
        </div>
      </section>
    </Layout>
  );
};

export default Contact;
