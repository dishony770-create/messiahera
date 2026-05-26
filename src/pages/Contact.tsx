import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Mail, Send } from "lucide-react";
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
              onClick={(e) => {
                const phone = "19179140527";
                const text = "Hi, I'd like to get in touch.";
                const isMobile = /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent);
                const url = isMobile
                  ? `https://wa.me/${phone}?text=${encodeURIComponent(text)}`
                  : `https://web.whatsapp.com/send?phone=${phone}&text=${encodeURIComponent(text)}`;
                e.preventDefault();
                window.open(url, "_blank", "noopener,noreferrer");
              }}
              className="group flex items-center justify-between gap-4 rounded-sm border border-border bg-card/95 p-5 shadow-elegant backdrop-blur-sm transition-all hover:shadow-glow-gold"
            >
              <div className="flex items-center gap-4">
                <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[#25D366]/15 text-[#25D366] transition-transform group-hover:scale-110">
                  <svg viewBox="0 0 32 32" className="h-7 w-7" fill="currentColor" aria-hidden="true">
                    <path d="M16.001 3.2c-7.07 0-12.8 5.73-12.8 12.8 0 2.26.59 4.46 1.71 6.4L3.2 28.8l6.55-1.71a12.74 12.74 0 0 0 6.25 1.61h.01c7.07 0 12.8-5.73 12.8-12.8s-5.73-12.7-12.81-12.7zm0 23.36h-.01a10.55 10.55 0 0 1-5.38-1.47l-.39-.23-3.88 1.02 1.04-3.78-.25-.39a10.6 10.6 0 0 1-1.63-5.67c0-5.86 4.77-10.62 10.63-10.62 2.84 0 5.5 1.11 7.51 3.12a10.55 10.55 0 0 1 3.12 7.52c0 5.86-4.77 10.5-10.76 10.5zm5.83-7.95c-.32-.16-1.89-.93-2.18-1.04-.29-.11-.5-.16-.71.16-.21.32-.82 1.04-1 1.25-.18.21-.37.24-.69.08-.32-.16-1.35-.5-2.57-1.59-.95-.85-1.59-1.89-1.77-2.21-.18-.32-.02-.49.14-.65.14-.14.32-.37.48-.55.16-.18.21-.32.32-.53.11-.21.05-.4-.03-.55-.08-.16-.71-1.71-.97-2.34-.26-.62-.52-.53-.71-.54l-.6-.01c-.21 0-.55.08-.84.4-.29.32-1.1 1.08-1.1 2.63s1.13 3.06 1.29 3.27c.16.21 2.22 3.39 5.39 4.75.75.32 1.34.52 1.8.66.76.24 1.45.21 2 .13.61-.09 1.89-.77 2.16-1.52.27-.74.27-1.38.19-1.52-.08-.13-.29-.21-.61-.37z"/>
                  </svg>
                </span>
                <div>
                  <p className="font-serif text-lg text-burgundy">Chat with us on WhatsApp</p>
                  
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
