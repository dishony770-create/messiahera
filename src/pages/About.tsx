import { Layout } from "@/components/layout/Layout";
import { Seo } from "@/components/Seo";

const About = () => {
  return (
    <Layout>
      <Seo
        title="About — Our Mission"
        description="Who we are and why this site exists: a dignified guide to the Geulah, the Rebbe King Moshiach, and the Seven Noahide Laws — offered to all humanity."
        canonicalPath="/about"
      />
      <section className="container py-20 md:py-28">
        <div className="mx-auto max-w-3xl text-center">
          <p className="text-xs uppercase tracking-[0.4em] text-accent">Our Mission</p>
          <h1 className="mt-4 font-serif text-5xl md:text-6xl">About</h1>
          <div className="gold-divider mx-auto mt-8 w-32" />
        </div>

        <div className="mx-auto mt-12 max-w-2xl space-y-6 font-serif text-lg leading-relaxed text-foreground/85">
          <p>[PLACEHOLDER: Who is behind this site, why it exists, and the spirit in which it is offered to all humanity.]</p>
          <p>[PLACEHOLDER: A second paragraph about the vision and values that guide the work.]</p>
          <p>[PLACEHOLDER: How to get in touch.]</p>
        </div>
      </section>
    </Layout>
  );
};

export default About;
