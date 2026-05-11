import { useState } from "react";
import { Layout } from "@/components/layout/Layout";
import { Seo } from "@/components/Seo";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { cn } from "@/lib/utils";
import lawBelief from "@/assets/law-1-belief.jpg";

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
  body: string[];
  image: string;
  date: string;
};

const articles: Article[] = [
  {
    id: "belief-one-name-one",
    category: "Rebbe's Teachings",
    title: 'The L-rd Shall Be One, and His Name One',
    excerpt:
      "On the future revelation of the Almighty's unity — and why it transforms not only what we know, but how we experience every moment of life.",
    image: lawBelief,
    date: "Essay · Rebbe's Teachings",
    body: [
      '"...to call upon the Name of the L-rd," and it is said, "On that day the L-rd shall be One, and His Name One."',
      'At first glance, this prophecy is astonishing: can it be that only during the time of the Redemption "the L-rd shall be One, and His Name One"? After all, one of the foundations of our faith is the knowledge that the Creator is one and unique! The explanation is very simple: of course, even now the Almighty is One; the question is merely who believes in this!',
      "At present, the Jewish people carry the banner of faith. In the future, every created thing will attain this knowledge. Then, after the full revelation of the Almighty's presence, the nations of the world will also understand and feel this.",
      '**RASHI** reaches a similar conclusion to explain two different statements by our forefather Abraham (see Genesis 24:7). In one instance, Abraham calls the Almighty "the G-d of heaven," while in another, he calls Him "the G-d of heaven and the G-d of earth." Why is this so?',
      'The essence of what Abraham meant was this: "Now He is [recognized as] the G-d of heaven and the G-d of earth because I have made His Name familiar on the lips of men. But when He took me from my father\'s house, He was the G-d of heaven but not the G-d of earth, because people did not know Him, and His Name was not familiar [i.e., known] on earth." The same applies to our subject: during the Redemption, the glory of the Almighty and His authority throughout the world will be revealed; then it will be known to all that "the L-rd is One, and His Name One."',
      'The realization of this is more important than all levels of faith. The Lubavitcher Rebbe, King Moshiach, explains that as long as there remains anything in creation that does not fully identify with the exclusivity of the Almighty, it means that this exclusivity is not yet perfect. For exclusivity to be complete, it must be tangibly perceptible and evident in all aspects of creation. Therefore, the fact that everyone will know that "the L-rd is One, and His Name One" is particularly emphasized.',
      'The Talmud speaks of another change in consciousness that will result from the revelation of the Almighty\'s unity. Today, we identify events happening to us as partly good and partly bad. According to Jewish law, regarding things that appear good to us, we recite the blessing "...Who is good and does good," while regarding things that appear bad to us, the blessing is "...the True Judge." Even though the Creator is the essence of good, we perceive some events as evil because we lack the capacity to endure the full intensity of the Divine good within them. But during the Redemption, we will be able to perceive all this benevolence; therefore, nothing will be considered negative by us, and we will always recite the blessing "...Who is good and does good."',
      "**Sources:** RAMBAM's *Book of Commandments*, Positive Commandment #2; Talmud, Tractate *Pesachim* 50a and commentaries of RASHI and MAHARSHA there; *Likkutei Torah*, Portion of *Devarim* 4b; *Likkutei Sichos* Vol. 4, p. 1171, note 22.",
    ],
  },
];

// Renders **bold** and *italic* markers inline.
const renderInline = (text: string) => {
  const parts: React.ReactNode[] = [];
  const regex = /\*\*([^*]+)\*\*|\*([^*]+)\*/g;
  let last = 0;
  let m: RegExpExecArray | null;
  let key = 0;
  while ((m = regex.exec(text)) !== null) {
    if (m.index > last) parts.push(text.slice(last, m.index));
    if (m[1]) parts.push(<strong key={key++} className="font-semibold text-primary">{m[1]}</strong>);
    else if (m[2]) parts.push(<em key={key++}>{m[2]}</em>);
    last = m.index + m[0].length;
  }
  if (last < text.length) parts.push(text.slice(last));
  return parts;
};

const Articles = () => {
  const [active, setActive] = useState("All");
  const [openId, setOpenId] = useState<string | null>(null);
  const filtered = active === "All" ? articles : articles.filter((a) => a.category === active);
  const open = articles.find((a) => a.id === openId) ?? null;

  return (
    <Layout>
      <Seo
        title="Articles — Read &amp; Reflect"
        description="Essays, stories, and weekly inspiration on the Geulah, the Rebbe King Moshiach, the Seven Noahide Laws, and the Rebbe's teachings."
        canonicalPath="/articles"
        jsonLd={{
          "@context": "https://schema.org",
          "@type": "CollectionPage",
          name: "Articles — Read & Reflect",
          inLanguage: "en-US",
        }}
      />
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
              <div className="space-y-5 font-serif text-base leading-relaxed text-foreground/80">
                {open.body.map((p, i) => (
                  <p key={i}>{renderInline(p)}</p>
                ))}
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </Layout>
  );
};

export default Articles;
