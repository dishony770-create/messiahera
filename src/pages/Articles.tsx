import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { Layout } from "@/components/layout/Layout";
import { Seo } from "@/components/Seo";
import { useAllArticles } from "@/hooks/use-all-articles";
import "@/styles/library.css";

const ALL = "__all__";

const Articles = () => {
  const { t } = useTranslation("articles");
  const { all } = useAllArticles();
  const [topic, setTopic] = useState(ALL);
  const [q, setQ] = useState("");

  const chips = useMemo(() => {
    const counts = new Map<string, number>();
    all.forEach((a) => {
      if (a.category) counts.set(a.category, (counts.get(a.category) ?? 0) + 1);
    });
    return [[ALL, all.length] as const, ...Array.from(counts.entries())];
  }, [all]);

  const query = q.trim().toLowerCase();
  const filtered = all.filter((a) => {
    if (topic !== ALL && a.category !== topic) return false;
    if (query && !`${a.title} ${a.headline} ${a.excerpt} ${a.category}`.toLowerCase().includes(query)) return false;
    return true;
  });

  const reset = () => {
    setTopic(ALL);
    setQ("");
  };

  const countText =
    filtered.length === 0
      ? ""
      : (filtered.length === 1 ? t("countOne") : t("countMany", { n: filtered.length })) +
        (topic !== ALL ? ` ${t("countIn", { topic })}` : "");

  return (
    <Layout>
      <Seo
        title="Articles — Read & Reflect"
        description="Essays, stories, and weekly inspiration on the Era of Redemption, the Rebbe King Messiah, and the Seven Noahide Laws."
        canonicalPath="/articles"
        jsonLd={{
          "@context": "https://schema.org",
          "@type": "CollectionPage",
          name: "Articles — Read & Reflect",
          inLanguage: "en-US",
        }}
      />
      <section className="lib">
        <div className="mx-auto max-w-[1120px]">
          <header className="lib__head">
            <h1 className="lib__title">{t("libTitle")}</h1>
            <p className="lib__sub">{t("libSub")}</p>
            <div className="lib__orn" aria-hidden="true"><i /></div>
          </header>

          <div className="lib__toolbar">
            <ul className="lib__chips" aria-label={t("filterBy")}>
              {chips.map(([name, count]) => (
                <li key={name}>
                  <button
                    type="button"
                    className="lib__chip"
                    aria-pressed={topic === name}
                    onClick={() => setTopic(name)}
                  >
                    {name === ALL ? t("all") : name}
                    <small>{count}</small>
                  </button>
                </li>
              ))}
            </ul>
            <div className="lib__search">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7" /><path d="M20 20l-3.5-3.5" /></svg>
              <input
                type="search"
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder={t("search")}
                aria-label={t("search")}
                autoComplete="off"
              />
            </div>
          </div>

          <p className="lib__count" aria-live="polite">{countText}</p>

          <div className="lib__grid">
            {filtered.map((a) => {
              const hasImg = a.image && !a.image.includes("placeholder");
              return (
                <Link key={a.id} className="lib-card" to={a.href}>
                  {hasImg ? (
                    <div className="lib-card__thumb">
                      <img src={a.image} alt="" loading="lazy" />
                    </div>
                  ) : (
                    <div className="lib-card__thumb is-empty">
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M4 5.5C4 4.7 4.7 4 5.5 4H11v15H5.5A1.5 1.5 0 0 0 4 20.5v-15z" /><path d="M20 5.5c0-.8-.7-1.5-1.5-1.5H13v15h5.5a1.5 1.5 0 0 1 1.5 1.5v-15z" /></svg>
                    </div>
                  )}
                  <div className="lib-card__body">
                    {a.category && <span className="lib-card__topic">{a.category}</span>}
                    <h2 className="lib-card__title line-clamp-2">{a.title}</h2>
                    {a.excerpt && <p className="lib-card__excerpt">{a.excerpt}</p>}
                    <div className="lib-card__meta">
                      {a.date && <span>{a.date}</span>}
                      {typeof a.readingMinutes === "number" && (
                        <span>{a.readingMinutes} {t("minRead")}</span>
                      )}
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>

          <div className={`lib__empty${all.length > 0 && filtered.length === 0 ? " is-visible" : ""}`}>
            <h2>{t("emptyTitle")}</h2>
            <p>{t("emptyText")}</p>
            <button type="button" onClick={reset}>{t("showAll")}</button>
          </div>
        </div>
      </section>
    </Layout>
  );
};

export default Articles;
