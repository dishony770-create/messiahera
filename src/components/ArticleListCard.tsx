import { Link } from "react-router-dom";
import { Clock, Eye } from "lucide-react";
import { useTranslation } from "react-i18next";
import type { ArticleCardData } from "@/components/ArticleCard";
import { getContentTypeLabel, type CmsContentType } from "@/lib/cms-articles";

type Props = {
  article: ArticleCardData;
  index?: number;
};

export const ArticleListCard = ({ article: a, index = 0 }: Props) => {
  const { i18n } = useTranslation();

  const hasMeta = typeof a.readingMinutes === "number" || typeof a.views === "number";
  return (
    <Link
      to={a.href}
      className="group block hover-lift"
      data-reveal
      style={{ transitionDelay: `${Math.min(index * 60, 480)}ms` }}
    >
      <article className="flex gap-4 overflow-hidden rounded-xl bg-card p-3 shadow-md ring-1 ring-black/5 transition-shadow duration-300 group-hover:shadow-lg">
        <div className="min-w-0 flex-1">
          {(a.category || a.contentType) && (
            <p className="flex flex-wrap items-center gap-1.5 text-[10px] uppercase tracking-widest">
              {a.category && <span className="text-accent">{a.category}</span>}
              {a.contentType && (
                <span className="rounded-full border border-[hsl(var(--gold-rich)/0.5)] bg-[hsl(var(--gold-rich)/0.1)] px-1.5 py-0.5 tracking-wider text-[hsl(var(--gold-deep))]">
                  {getContentTypeLabel(a.contentType as CmsContentType, i18n.language)}
                </span>
              )}
            </p>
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
          {hasMeta && (
            <p className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5 font-sans text-[10px] uppercase tracking-widest text-muted-foreground">
              {typeof a.readingMinutes === "number" && (
                <span className="inline-flex items-center gap-1">
                  <Clock className="h-3 w-3" />
                  {a.readingMinutes} min
                </span>
              )}
              {typeof a.views === "number" && a.views > 0 && (
                <span className="inline-flex items-center gap-1">
                  <Eye className="h-3 w-3" />
                  {a.views.toLocaleString()}
                </span>
              )}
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
};
