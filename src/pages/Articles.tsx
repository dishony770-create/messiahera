import { useState } from "react";
import { Layout } from "@/components/layout/Layout";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { cn } from "@/lib/utils";
import law1 from "@/assets/law-1-belief.jpg";
import law2 from "@/assets/law-2-blaspheme.jpg";
import law3 from "@/assets/law-3-murder.jpg";
import law4 from "@/assets/law-4-steal.jpg";
import law5 from "@/assets/law-5-family.jpg";
import law6 from "@/assets/law-6-animals.jpg";
import law7 from "@/assets/law-7-justice.jpg";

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

const articles: Article[] = [
  {
    id: "law-1",
    category: "7 Noahide Laws",
    title: "Belief in G-d",
    excerpt: "The foundation of all morality — recognizing the One Creator of Heaven and Earth.",
    body: "Every person is commanded to believe in the one G-d who created Heaven and Earth. This includes recognizing G-d as the only true power and rejecting all forms of idolatry. Belief in G-d is the foundation of the entire Noahide Code and the starting point for a moral and meaningful life.",
    image: law1,
    date: "The Seven Laws · I",
  },
  {
    id: "law-2",
    category: "7 Noahide Laws",
    title: "Do Not Blaspheme",
    excerpt: "Honoring the sanctity of G-d's Name in speech, in thought, and in life.",
    body: "It is forbidden to curse or speak disrespectfully about G-d. This includes any expression that dishonors His Holy Name. Even in challenging times, one must speak of G-d with reverence. This law protects the sanctity of our relationship with the Creator and reminds us to honor Him in word and thought.",
    image: law2,
    date: "The Seven Laws · II",
  },
  {
    id: "law-3",
    category: "7 Noahide Laws",
    title: "Do Not Murder",
    excerpt: "Every human life is sacred — created in the Divine Image.",
    body: "Taking the life of another is absolutely forbidden. Human life is sacred because every person is created in the Divine Image. This law not only prohibits murder but also teaches us to value life, pursue peace, and avoid causing harm to others in any form.",
    image: law3,
    date: "The Seven Laws · III",
  },
  {
    id: "law-4",
    category: "7 Noahide Laws",
    title: "Do Not Steal",
    excerpt: "Integrity, fairness, and respect for what belongs to others.",
    body: "Noahides are commanded not to steal, cheat, or take anything without permission. This law applies to both individuals and societies. It forms the basis of trust and fairness in human interaction and ensures that everyone's rights and property are respected.",
    image: law4,
    date: "The Seven Laws · IV",
  },
  {
    id: "law-5",
    category: "7 Noahide Laws",
    title: "Forbidden Relationships",
    excerpt: "Guarding the moral foundation of family and society.",
    body: "This law defines the boundaries of moral conduct. It strictly prohibits adultery, male-to-male relationships, and incestuous unions as defined by the Torah. By upholding these Divine standards, we protect the sanctity of the family unit and ensure a morally healthy and stable society.",
    image: law5,
    date: "The Seven Laws · V",
  },
  {
    id: "law-6",
    category: "7 Noahide Laws",
    title: "Do Not Eat the Limb of a Living Animal",
    excerpt: "Compassion for all creatures of the Creator.",
    body: "It is forbidden to eat meat taken from an animal while it is still alive. This law teaches fundamental compassion and respect for all creatures. While people are permitted to eat meat, they must never cause unnecessary cruelty to living beings.",
    image: law6,
    date: "The Seven Laws · VI",
  },
  {
    id: "law-7",
    category: "7 Noahide Laws",
    title: "Establish Courts of Justice",
    excerpt: "A just society is built on Divine law applied with fairness.",
    body: "Human society must create systems of justice. This includes setting up courts and appointing judges to apply these laws fairly and consistently. Through law and order, this command ensures peace, responsibility, and moral behavior across all communities and nations.",
    image: law7,
    date: "The Seven Laws · VII",
  },
];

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
