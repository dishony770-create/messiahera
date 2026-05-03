import { Layout } from "@/components/layout/Layout";

const TheRebbe = () => {
  return (
    <Layout>
      <section className="container py-20 md:py-28">
        <div className="mx-auto max-w-3xl text-center">
          <p className="text-xs uppercase tracking-[0.4em] text-accent">The Leader of Our Generation</p>
          <h1 className="mt-4 font-serif text-5xl md:text-7xl">The Rebbe</h1>
          <p className="mt-2 font-serif text-2xl italic text-burgundy">King Moshiach</p>
          <div className="gold-divider mx-auto mt-8 w-32" />
        </div>

        <div className="mx-auto mt-16 grid max-w-5xl gap-12 md:grid-cols-[2fr_3fr]">
          <div className="aspect-[3/4] bg-muted">
            <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-primary/10 to-accent/10 font-serif italic text-muted-foreground">
              [PLACEHOLDER: Portrait of the Rebbe]
            </div>
          </div>
          <div className="space-y-6 font-serif text-lg leading-relaxed text-foreground/85">
            <h2 className="font-serif text-3xl text-primary">Biography</h2>
            <p>[PLACEHOLDER: A dignified biographical introduction — birth, lineage, leadership, vision. Edit this text in the admin panel.]</p>
            <p>[PLACEHOLDER: A second paragraph continuing the biography, his decades of leadership and the global movement he built.]</p>
            <p>[PLACEHOLDER: A third paragraph about his prophecy of the Redemption.]</p>
          </div>
        </div>

        <div className="mx-auto mt-20 max-w-3xl">
          <h2 className="font-serif text-3xl text-primary">Key Teachings</h2>
          <div className="gold-divider mt-4 w-16" />
          <ul className="mt-8 space-y-6 font-serif text-lg leading-relaxed text-foreground/85">
            <li>• [PLACEHOLDER: Teaching one — a short, profound statement.]</li>
            <li>• [PLACEHOLDER: Teaching two.]</li>
            <li>• [PLACEHOLDER: Teaching three.]</li>
            <li>• [PLACEHOLDER: Teaching four.]</li>
          </ul>
        </div>

        <div className="mx-auto mt-20 max-w-3xl">
          <h2 className="font-serif text-3xl text-primary">Prophecies & Miracles</h2>
          <div className="gold-divider mt-4 w-16" />
          <p className="mt-6 font-serif text-lg leading-relaxed text-foreground/85">
            [PLACEHOLDER: A section on the fulfilled prophecies and documented miracles — to be edited in the admin panel.]
          </p>
        </div>
      </section>
    </Layout>
  );
};

export default TheRebbe;
