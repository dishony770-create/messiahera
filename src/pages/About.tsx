import { Layout } from "@/components/layout/Layout";
import { Seo } from "@/components/Seo";

const About = () => {
  return (
    <Layout>
      <Seo
        title="About Us — A Vision for a Perfected World"
        description="Our mission is to share the universal message of the Redemption (Era of Redemption) and the Seven Noahide Laws with every person on Earth, inspired by the vision of the Lubavitcher Rebbe."
        canonicalPath="/about"
      />
      <section className="container py-20 md:py-28">
        <div className="mx-auto max-w-3xl text-center" data-reveal>
          <p className="text-xs uppercase tracking-[0.4em] text-accent">About Us</p>
          <h1 className="mt-4 animate-bloom-in font-serif text-5xl md:text-6xl">A Vision for a Perfected World</h1>
          <div className="gold-divider-ornate mx-auto mt-8 w-48" />
        </div>

        <div className="mx-auto mt-12 max-w-2xl space-y-10 font-serif text-lg leading-relaxed text-foreground/85">
          <div data-reveal>
            <h2 className="font-serif text-3xl text-burgundy">Our Mission</h2>
            <div className="gold-divider mt-3 w-16" />
            <p className="drop-cap mt-4">
              Our mission is to share the universal message of the Redemption (Geulah) and the Seven Noahide Laws with every person on Earth. We believe, as the Lubavitcher Rebbe, the King Messiah, teaches, that the world is on the threshold of a new era—an era of peace, wisdom, and Divine awareness. Through education and practical action, we aim to prepare humanity to welcome the King Messiah.
            </p>
          </div>

          <div data-reveal>
            <h2 className="font-serif text-3xl text-burgundy">The Prophet of Our Generation</h2>
            <div className="gold-divider mt-3 w-16" />
            <p className="mt-4">
              At the heart of our work is the vision of the Lubavitcher Rebbe, the King Messiah, Rabbi Menachem M. Schneerson. The Rebbe, the foremost Jewish leader and prophet of our time, dedicates his life to reaching every soul, Jewish and non-Jewish alike. He prophesies that our generation is the last generation of exile and the first generation of Redemption. His "Childhood Vision" of a world without war or suffering is becoming a reality before our eyes.
            </p>
          </div>

          <div data-reveal>
            <h2 className="font-serif text-3xl text-burgundy">What We Believe</h2>
            <div className="gold-divider mt-3 w-16" />
            <p className="mt-4">
              We believe that the world is a "balance scale," and every single person has the power to tip it toward good. G-d gave humanity a divine blueprint for morality: the Seven Noahide Laws. By observing these laws, every individual becomes a partner in creation, helping to transform the world into a home for the Divine.
            </p>
          </div>

          <div data-reveal>
            <h2 className="font-serif text-3xl text-burgundy">Join the Journey</h2>
            <div className="gold-divider mt-3 w-16" />
            <p className="mt-4">
              This site is a resource for those seeking meaning, purpose, and a connection to the unfolding Redemption. Whether you are here to learn about the Seven Noahide Laws, discover the Rebbe's teachings, or take upon yourself a new act of kindness—you are a vital part of this global transformation.
            </p>
            <p className="mt-6 text-center font-serif text-xl italic text-burgundy-rich">
              The time is now. One good deed will change the world forever.
            </p>
            <div className="mt-8 flex justify-center">
              <a
                href="/contact"
                className="btn-royal inline-flex items-center justify-center rounded-sm border-0 px-6 py-3 font-sans text-xs uppercase tracking-[0.3em] text-burgundy-foreground"
              >
                Get in touch
              </a>
            </div>
          </div>
        </div>
      </section>
    </Layout>
  );
};

export default About;
