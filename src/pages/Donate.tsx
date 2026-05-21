import { Layout } from "@/components/layout/Layout";
import { Seo } from "@/components/Seo";
import { Heart } from "lucide-react";

const Donate = () => {
  return (
    <Layout>
      <Seo
        title="Donate — Coming Soon"
        description="Donations will return soon via PayPal."
        canonicalPath="/donate"
      />
      <section className="container py-20 md:py-28">
        <div className="mx-auto max-w-2xl text-center">
          <Heart className="mx-auto h-10 w-10 text-burgundy" strokeWidth={1.25} />
          <h1 className="mt-6 font-serif text-5xl md:text-6xl">Donations Coming Soon</h1>
          <div className="gold-divider mx-auto mt-6 w-24" />
          <p className="mt-6 font-serif text-lg italic leading-relaxed text-foreground/80">
            We're transitioning to PayPal for donations. Please check back shortly — thank you for your patience and support.
          </p>
        </div>
      </section>
    </Layout>
  );
};

export default Donate;
