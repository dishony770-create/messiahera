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
        description="Reach out with questions, feedback, or to share your story. We'd love to hear from you on the journey toward the Geulah."
        canonicalPath="/contact"
        jsonLd={{
          "@context": "https://schema.org",
          "@type": "ContactPage",
          name: "Contact — Geulah",
          inLanguage: "en-US",
        }}
      />

      <section className="container py-20 md:py-28">
        <div className="mx-auto max-w-2xl text-center">
          <Mail className="mx-auto h-10 w-10 text-burgundy" strokeWidth={1.25} />
          <h1 className="mt-6 font-serif text-5xl md:text-6xl">Contact Us</h1>
          <div className="gold-divider mx-auto mt-6 w-24" />
          <p className="mt-6 font-serif text-lg italic leading-relaxed text-foreground/80">
            Questions, reflections, or a story to share — we'd love to hear from you.
          </p>
        </div>

        <div className="mx-auto mt-12 max-w-xl">
          <form
            onSubmit={handleSubmit(onSubmit)}
            className="space-y-5 rounded-sm border border-border bg-card p-8 shadow-elegant"
            noValidate
          >
            <div>
              <Label htmlFor="name" className="text-xs uppercase tracking-widest text-accent">
                Name
              </Label>
              <Input id="name" autoComplete="name" {...register("name")} className="mt-2" />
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
                className="mt-2"
              />
              {errors.email && (
                <p className="mt-1 text-xs text-destructive">{errors.email.message}</p>
              )}
            </div>

            <div>
              <Label htmlFor="subject" className="text-xs uppercase tracking-widest text-accent">
                Subject
              </Label>
              <Input id="subject" {...register("subject")} className="mt-2" />
              {errors.subject && (
                <p className="mt-1 text-xs text-destructive">{errors.subject.message}</p>
              )}
            </div>

            <div>
              <Label htmlFor="message" className="text-xs uppercase tracking-widest text-accent">
                Message
              </Label>
              <Textarea id="message" rows={6} {...register("message")} className="mt-2" />
              {errors.message && (
                <p className="mt-1 text-xs text-destructive">{errors.message.message}</p>
              )}
            </div>

            <Button
              type="submit"
              size="lg"
              disabled={submitting}
              className="w-full bg-burgundy text-burgundy-foreground hover:bg-burgundy/90"
            >
              <Send className="mr-2 h-4 w-4" />
              {submitting ? "Sending..." : "Send Message"}
            </Button>
          </form>
        </div>
      </section>
    </Layout>
  );
};

export default Contact;
