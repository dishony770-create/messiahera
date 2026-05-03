import { useState } from "react";
import { Layout } from "@/components/layout/Layout";
import { cn } from "@/lib/utils";

const categories = [
  "All",
  "Geulah & Moshiach",
  "7 Noahide Laws",
  "Rebbe's Teachings",
  "Current Events",
  "Stories",
  "Weekly Essays",
];

const placeholderArticles = Array.from({ length: 8 }).map((_, i) => ({
  id: i,
  category: categories[(i % (categories.length - 1)) + 1],
  title: `[PLACEHOLDER: Article title ${i + 1}]`,
  excerpt: "[PLACEHOLDER: A short, elegant excerpt that draws the reader in. Edit in the admin panel.]",
  date: "Coming soon",
}));

const Articles = () => {
  const [active, setActive] = useState("All");
  const filtered = active === "All" ? placeholderArticles : placeholderArticles.filter((a) => a.category === active);

  return (
    <Layout>
      <section className="container py-20 md:py-28">
        <div className="text-center">
          <p className="text-xs uppercase tracking-[0.4em] text-accent">The Library</p>
          <h1 className="mt-4 font-serif text-5xl md:text-7xl">Articles</h1>
          <div className="gold-divider mx-auto mt-8 w-32" />
        </div>

        <div className="mt-12 flex flex-wrap justify-center gap-2">
          {categories.map((c) => (
            <button
              key={c}
              onClick={() => setActive(c)}
              className={cn(
                "rounded-sm border px-4 py-2 font-sans text-xs uppercase tracking-widest transition-all",
                active === c
                  ? "border-accent bg-accent text-accent-foreground"
                  : "border-border bg-transparent text-foreground/70 hover:border-accent hover:text-accent"
              )}
            >
              {c}
            </button>
          ))}
        </div>

        <div className="mt-14 grid gap-10 md:grid-cols-2 lg:grid-cols-3">
          {filtered.map((a) => (
            <article key={a.id} className="group cursor-pointer">
              <div className="aspect-[4/3] overflow-hidden bg-muted">
                <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-primary/10 to-accent/10 font-serif italic text-muted-foreground">
                  [PLACEHOLDER IMAGE]
                </div>
              </div>
              <p className="mt-4 text-xs uppercase tracking-widest text-accent">{a.category}</p>
              <h2 className="mt-2 font-serif text-2xl leading-snug transition-colors group-hover:text-burgundy">{a.title}</h2>
              <p className="mt-2 font-sans text-sm leading-relaxed text-muted-foreground">{a.excerpt}</p>
              <p className="mt-3 font-sans text-xs uppercase tracking-widest text-foreground/50">{a.date}</p>
            </article>
          ))}
        </div>
      </section>
    </Layout>
  );
};

export default Articles;
