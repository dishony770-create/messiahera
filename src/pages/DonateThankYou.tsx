import { Link, useSearchParams } from "react-router-dom";
import { Layout } from "@/components/layout/Layout";
import { Seo } from "@/components/Seo";
import { Button } from "@/components/ui/button";
import { Heart, CheckCircle2 } from "lucide-react";

const DonateThankYou = () => {
  const [params] = useSearchParams();
  const sessionId = params.get("session_id");

  return (
    <Layout>
      <Seo title="Thank You — Donation Received" description="Your donation has been received." canonicalPath="/donate/thank-you" noindex />
      <section className="container py-24 md:py-32">
        <div className="mx-auto max-w-xl text-center">
          <CheckCircle2 className="mx-auto h-16 w-16 text-emerald-600" strokeWidth={1.25} />
          <h1 className="mt-6 font-serif text-5xl">Thank You</h1>
          <div className="gold-divider mx-auto mt-6 w-24" />
          <p className="mt-6 font-serif text-lg italic leading-relaxed text-foreground/80">
            Your donation is a partnership in spreading the message of Era of Redemption and the Seven Noahide Laws.
            <br />May the merit of this mitzvah hasten the Complete Redemption.
          </p>
          {sessionId && (
            <p className="mt-4 font-sans text-xs text-muted-foreground">
              Confirmation: {sessionId.slice(-12)}
            </p>
          )}
          <div className="mt-10 flex flex-col items-center gap-3 sm:flex-row sm:justify-center">
            <Link to="/">
              <Button variant="outline" size="lg">Back to home</Button>
            </Link>
            <Link to="/donate/manage">
              <Button variant="ghost" size="lg" className="text-sm">
                <Heart className="mr-2 h-4 w-4" />
                Manage your monthly donation
              </Button>
            </Link>
          </div>
        </div>
      </section>
    </Layout>
  );
};

export default DonateThankYou;
