import { Link } from "react-router-dom";
import type { ArticleCardData } from "@/components/ArticleCard";

type Props = {
  article: ArticleCardData;
  index?: number;
};

export const ArticleListCard = ({ article: a, index = 0 }: Props) => (
  <Link
    to={a.href}
    className="group block hover-lift"
    data-reveal
    style={{ transitionDelay: `${Math.min(index * 60, 480)}ms` }}
  >
    <article className="flex gap-4 overflow-hidden rounded-xl bg-card p-3 shadow-md ring-1 ring-black/5 transition-shadow duration-300 group-hover:shadow-lg">
      <div className="min-w-0 flex-1">
        {a.category && (
          <p className="text-[10px] uppercase tracking-widest text-accent">{a.category}</p>
        )}
        <h3 className="mt-1 font-serif text-base leading-snug line-clamp-3 transition-colors group-hover:text-burgundy-rich">
          {a.title}
        </h3>
        <p className="mt-1 hidden font-sans text-xs leading-relaxed text-muted-foreground line-clamp-2 sm:block">
          {a.excerpt}
        </p>
        {a.date && (
          <p className="mt-2 font-sans text-[10px] uppercase tracking-widest text-muted-foreground">
            {a.date}
          </p>
        )}
      </div>
      <div className="article-image aspect-square h-24 w-24 shrink-0 overflow-hidden bg-muted sm:h-28 sm:w-28">
        <img
          src={a.image}
          alt={a.title}
          loading="lazy"
          width={224}
          height={224}
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
      </div>
    </article>
  </Link>
);
