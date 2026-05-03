import { Layout } from "@/components/layout/Layout";
import { Card } from "@/components/ui/card";

const laws = [
  { num: "I", title: "Belief in One G-d", desc: "[PLACEHOLDER: A short explanation of the prohibition of idolatry and the affirmation of the One Creator.]" },
  { num: "II", title: "Prohibition of Blasphemy", desc: "[PLACEHOLDER: A short explanation of honoring the Name of G-d.]" },
  { num: "III", title: "Prohibition of Murder", desc: "[PLACEHOLDER: A short explanation of the sanctity of human life.]" },
  { num: "IV", title: "Prohibition of Theft", desc: "[PLACEHOLDER: A short explanation of honesty in property and business.]" },
  { num: "V", title: "Prohibition of Forbidden Relations", desc: "[PLACEHOLDER: A short explanation of family purity.]" },
  { num: "VI", title: "The Limb of a Living Creature", desc: "[PLACEHOLDER: A short explanation of mercy toward animals.]" },
  { num: "VII", title: "Establish Courts of Justice", desc: "[PLACEHOLDER: A short explanation of building a just society.]" },
];

const SevenLaws = () => {
  return (
    <Layout>
      <section className="container py-20 md:py-28">
        <div className="mx-auto max-w-3xl text-center">
          <p className="text-xs uppercase tracking-[0.4em] text-accent">For All Humanity</p>
          <h1 className="mt-4 font-serif text-5xl md:text-7xl">The Seven Laws</h1>
          <p className="mt-2 font-serif text-2xl italic text-burgundy">Given at Sinai to the Children of Noah</p>
          <div className="gold-divider mx-auto mt-8 w-32" />
          <p className="mt-8 font-serif text-lg leading-relaxed text-foreground/80">
            [PLACEHOLDER: An elegant introduction to the Seven Noahide Laws — what they are, why they were given, and their relevance to every human being today.]
          </p>
        </div>

        <div className="mx-auto mt-16 grid max-w-5xl gap-6 md:grid-cols-2">
          {laws.map((l) => (
            <Card key={l.num} className="border-border bg-card p-8 shadow-soft transition-shadow hover:shadow-elegant">
              <div className="flex items-start gap-5">
                <span className="font-serif text-5xl text-accent">{l.num}</span>
                <div>
                  <h3 className="font-serif text-2xl text-primary">{l.title}</h3>
                  <p className="mt-3 font-sans text-sm leading-relaxed text-muted-foreground">{l.desc}</p>
                </div>
              </div>
            </Card>
          ))}
        </div>

        <div className="mx-auto mt-20 max-w-3xl text-center">
          <h2 className="font-serif text-3xl text-primary">How to Live as a Noahide</h2>
          <div className="gold-divider mx-auto mt-4 w-16" />
          <p className="mt-6 font-serif text-lg leading-relaxed text-foreground/80">
            [PLACEHOLDER: A welcoming, practical guide for those drawn to the Seven Laws — daily practice, blessings, community, recommended reading.]
          </p>
        </div>
      </section>
    </Layout>
  );
};

export default SevenLaws;
