import { Link } from "react-router-dom";

export type ArticleCardData = {
  id: string;
  href: string;
  title: string;
  excerpt: string;
  image: string;
  category?: string;
  date?: string;
};

type Props = {
  article: ArticleCardData;
  index?: number;
  showCategory?: boolean;
};

export const ArticleCard = ({ article: a, index = 0, showCategory = true }: Props) => (
  <Link
    to={a.href}
    className="group block hover-lift"
    data-reveal
    style={{ transitionDelay: `${Math.min(index * 60, 480)}ms` }}
  >
    <article className="flex h-full flex-col rounded-2xl border border-[hsl(var(--gold-rich)/0.3)] bg-card p-4 transition-colors duration-300 group-hover:border-[hsl(var(--gold-rich)/0.6)]">
      <div className="article-image aspect-[4/3] overflow-hidden bg-muted shadow-md ring-1 ring-black/5 transition-shadow duration-300 group-hover:shadow-lg">
        <img
          src={a.image}
          alt={a.title}
          loading="lazy"
          width={1024}
          height={768}
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
      </div>
      {showCategory && a.category && (
        <p className="mt-4 text-xs uppercase tracking-widest text-accent">{a.category}</p>
      )}
      <h2 className={`${showCategory && a.category ? "mt-2" : "mt-4"} font-serif text-2xl leading-snug transition-colors group-hover:text-burgundy-rich`}>
        {a.title}
      </h2>
      <p className="mt-2 font-sans text-sm leading-relaxed text-muted-foreground">{a.excerpt}</p>
      {a.date && (
        <p className="mt-3 font-sans text-xs uppercase tracking-widest text-muted-foreground">{a.date}</p>
      )}
    </article>
  </Link>
);
