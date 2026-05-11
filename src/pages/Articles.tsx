import { useState } from "react";
import { Layout } from "@/components/layout/Layout";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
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

type Article = {
  id: string;
  category: string;
  title: string;
  excerpt: string;
  body: string;
  image: string;
  date: string;
};

const articles: Article[] = [];

const Articles = () => {
  const [active, setActive] = useState("All");
  const [openId, setOpenId] = useState<string | null>(null);
  const filtered = active === "All" ? articles : articles.filter((a) => a.category === active);
  const open = articles.find((a) => a.id === openId) ?? null;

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
                  : "border-border bg-transparent text-foreground/70 hover:border-accent hover:text-accent",
              )}
            >
              {c}
            </button>
          ))}
        </div>

        <div className="mt-14 grid gap-10 md:grid-cols-2 lg:grid-cols-3">
          {filtered.map((a) => (
            <article key={a.id} className="group cursor-pointer" onClick={() => setOpenId(a.id)}>
              <div className="aspect-[4/3] overflow-hidden bg-muted">
                <img
                  src={a.image}
                  alt={a.title}
                  loading="lazy"
                  width={1024}
                  height={768}
                  className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
              </div>
              <p className="mt-4 text-xs uppercase tracking-widest text-accent">{a.category}</p>
              <h2 className="mt-2 font-serif text-2xl leading-snug transition-colors group-hover:text-burgundy">
                {a.title}
              </h2>
              <p className="mt-2 font-sans text-sm leading-relaxed text-muted-foreground">{a.excerpt}</p>
              <p className="mt-3 font-sans text-xs uppercase tracking-widest text-foreground/50">{a.date}</p>
            </article>
          ))}
        </div>
      </section>

      <Dialog open={open !== null} onOpenChange={(o) => !o && setOpenId(null)}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          {open && (
            <>
              <div className="-mx-6 -mt-6 aspect-[4/3] overflow-hidden">
                <img src={open.image} alt={open.title} className="h-full w-full object-cover" />
              </div>
              <DialogHeader>
                <p className="text-xs uppercase tracking-[0.3em] text-accent">{open.category}</p>
                <DialogTitle className="font-serif text-3xl text-primary">{open.title}</DialogTitle>
              </DialogHeader>
              <p className="font-serif text-base leading-relaxed text-foreground/80">{open.body}</p>
            </>
          )}
        </DialogContent>
      </Dialog>
    </Layout>
  );
};

export default Articles;
