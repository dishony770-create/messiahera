import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Layout } from "@/components/layout/Layout";
import { Seo } from "@/components/Seo";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/use-auth";
import { getStripeEnvironment } from "@/lib/stripe";
import { toast } from "sonner";
import { Settings } from "lucide-react";

const DonateManage = () => {
  const { user, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!authLoading && user?.email) setEmail(user.email);
  }, [authLoading, user]);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      toast.error("Please sign in first to manage your donation.");
      navigate("/auth?redirect=/donate/manage");
      return;
    }
    setLoading(true);
    try {
      const { data, error } = await supabase.functions.invoke("create-portal-session", {
        body: {
          email,
          environment: getStripeEnvironment(),
          returnUrl: `${window.location.origin}/donate/manage`,
        },
      });
      if (error || !data?.url) {
        throw new Error((error as any)?.message || "No recurring donation found for this email.");
      }
      window.location.href = data.url;
    } catch (err: any) {
      toast.error(err.message || "Could not open management page");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Layout>
      <Seo title="Manage Your Donation" description="Update or cancel your monthly donation." canonicalPath="/donate/manage" noindex />
      <section className="container py-20 md:py-28">
        <div className="mx-auto max-w-md text-center">
          <Settings className="mx-auto h-10 w-10 text-burgundy" strokeWidth={1.25} />
          <h1 className="mt-6 font-serif text-4xl">Manage your donation</h1>
          <div className="gold-divider mx-auto mt-6 w-24" />
          <p className="mt-6 font-sans text-sm text-foreground/70">
            For your security, please sign in with the email you used at checkout. We'll then take you to a secure page where you can update your card or cancel a monthly donation.
          </p>
          {!authLoading && !user ? (
            <div className="mt-8 space-y-3 text-center">
              <Button asChild size="lg" className="w-full bg-burgundy text-burgundy-foreground hover:bg-burgundy/90">
                <Link to="/auth?redirect=/donate/manage">Sign in to continue</Link>
              </Button>
              <p className="text-xs text-foreground/60">Use the same email address as your donation.</p>
            </div>
          ) : (
            <form onSubmit={submit} className="mt-8 space-y-4 text-left">
              <div>
                <Label htmlFor="email">Email</Label>
                <Input id="email" type="email" required maxLength={255} value={email} onChange={(e) => setEmail(e.target.value)} />
              </div>
              <Button type="submit" disabled={loading || authLoading} size="lg" className="w-full bg-burgundy text-burgundy-foreground hover:bg-burgundy/90">
                {loading ? "Looking up…" : "Continue to secure portal"}
              </Button>
            </form>
          )}
        </div>
      </section>
    </Layout>
  );
};

export default DonateManage;
