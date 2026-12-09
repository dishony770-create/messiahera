import { Link } from "react-router-dom";
import { Clock, Eye } from "lucide-react";
import { useTranslation } from "react-i18next";
import { getContentTypeLabel, type CmsContentType } from "@/lib/cms-articles";


export type ArticleCardData = {
  id: string;
  href: string;
  title: string;
  excerpt: string;
  image: string;
  category?: string;
  contentType?: string;
  date?: string;
  readingMinutes?: number;
  views?: number;
};

type Props = {
  article: ArticleCardData;
  index?: number;
  showCategory?: boolean;
  variant?: "legacy" | "brand";
};

export const ArticleCard = ({ article: a, index = 0, showCategory = true, variant = "legacy" }: Props) => {
  const { i18n } = useTranslation();

  const hasMeta = typeof a.readingMinutes === "number" || typeof a.views === "number";
  return (
    <Link
      to={a.href}
      className="group block hover-lift"
      data-reveal
      style={{ transitionDelay: `${Math.min(index * 60, 480)}ms` }}
    >
      <article className={variant === "brand" ? `card-brand flex h-full flex-col p-5 ${index % 2 ? "card-alt" : ""}` : "flex h-full flex-col rounded-2xl border border-[hsl(var(--gold-rich)/0.5)] bg-card p-4 shadow-soft transition-all duration-300 group-hover:border-[hsl(var(--gold-rich)/0.8)] group-hover:shadow-elegant"}>
        <div className={variant === "brand" ? "aspect-[3/2] overflow-hidden rounded-2xl bg-muted" : "article-image aspect-[4/3] overflow-hidden bg-muted shadow-md ring-1 ring-black/5 transition-shadow duration-300 group-hover:shadow-lg"}>
          <img
            src={a.image}
            alt={a.title}
            loading="lazy"
            width={1024}
            height={768}
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
        </div>
        {(showCategory && a.category) || a.contentType ? (
          <p className="mt-4 flex flex-wrap items-center gap-2 text-xs uppercase tracking-widest">
            {showCategory && a.category && <span className="text-accent">{a.category}</span>}
            {a.contentType && (
              <span className={variant === "brand" ? "rounded-full border border-border bg-tint-purple px-2 py-0.5 text-[10px] tracking-wider text-primary" : "rounded-full border border-[hsl(var(--gold-rich)/0.5)] bg-[hsl(var(--gold-rich)/0.1)] px-2 py-0.5 text-[10px] tracking-wider text-[hsl(var(--gold-deep))]"}>
                {getContentTypeLabel(a.contentType as CmsContentType, i18n.language)}
              </span>
            )}
          </p>
        ) : null}
        <h2 className={`${showCategory && a.category ? "mt-2" : "mt-4"} font-serif text-2xl leading-snug transition-colors group-hover:text-burgundy-rich`}>
          {a.title}
        </h2>
        <p className={`mt-2 font-sans text-sm leading-relaxed text-muted-foreground ${variant === "brand" ? "line-clamp-3" : ""}`}>{a.excerpt}</p>
        {(a.date || hasMeta) && (
          <div className="mt-auto pt-3">
            {a.date && (
              <p className="font-sans text-xs uppercase tracking-widest text-muted-foreground">{a.date}</p>
            )}
            {hasMeta && (
              <p className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 font-sans text-[11px] uppercase tracking-widest text-muted-foreground">
                {typeof a.readingMinutes === "number" && (
                  <span className="inline-flex items-center gap-1">
                    <Clock className="h-3 w-3" />
                    {a.readingMinutes} min read
                  </span>
                )}
                {typeof a.views === "number" && a.views > 0 && (
                  <span className="inline-flex items-center gap-1">
                    <Eye className="h-3 w-3" />
                    {a.views.toLocaleString()} views
                  </span>
                )}
              </p>
            )}
          </div>
        )}
      </article>
    </Link>
  );
};
