import { useLocation } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { renderInline } from "@/data/articles";
import { autoLink } from "@/components/AutoLink";
import { linkContext } from "@/lib/internal-links";
import { extractFootnotes, FootnotesList } from "@/components/Footnotes";

/** autoLinks: link the first mention of each key term (public English article pages only). */
type Props = { source: string; autoLinks?: boolean };

const imageRe = /^!\[([^\]]*)\]\(([^)\s]+)\)$/;

const parseCaption = (raw: string): { caption: string; position: "left" | "right" | "center" } => {
  const parts = raw.split("|").map((p) => p.trim());
  const last = parts[parts.length - 1]?.toLowerCase();
  if (last === "left" || last === "right" || last === "center") {
    return { caption: parts.slice(0, -1).join(" | ").trim(), position: last };
  }
  return { caption: raw.trim(), position: "center" };
};

export const Markdown = ({ source, autoLinks = false }: Props) => {
  const { pathname } = useLocation();
  const { i18n } = useTranslation();
  const links = linkContext(pathname, autoLinks && i18n.language.startsWith("en"));
  const blocks = source
    .replace(/\r\n/g, "\n")
    .split(/\n\s*\n/)
    .map((b) => b.trim())
    .filter(Boolean);
  const { content, notes } = extractFootnotes(blocks);
  return (
    <>
      {content.map((block, i) => {
        const img = imageRe.exec(block);
        if (img) {
          const { caption, position } = parseCaption(img[1] ?? "");
          const src = img[2];
          const wrapperClass =
            position === "left"
              ? "not-prose my-4 mx-auto w-full max-w-sm md:max-w-none md:w-72 lg:w-80 md:my-2 md:mb-4 md:mr-8 md:float-left"
              : position === "right"
              ? "not-prose my-4 mx-auto w-full max-w-sm md:max-w-none md:w-72 lg:w-80 md:my-2 md:mb-4 md:ml-8 md:float-right"
              : "not-prose my-8 mx-auto w-full max-w-md";
          return (
            <figure key={i} className={wrapperClass}>
              <div className="article-image-inline overflow-hidden border border-[hsl(var(--gold-rich)/0.25)] shadow-md">
                <img
                  src={src}
                  alt={caption || ""}
                  loading="lazy"
                  className="h-full w-full object-cover"
                />
              </div>
              {caption && (
                <figcaption className="mt-2 text-center font-serif text-xs italic leading-snug text-muted-foreground">
                  {caption}
                </figcaption>
              )}
            </figure>
          );
        }
        if (block.startsWith("## ")) {
          return (
            <h2 key={i} className="mt-14 mb-5 font-serif text-3xl md:text-4xl font-extrabold text-burgundy-rich">
              {renderInline(block.replace(/^##\s+/, ""))}
            </h2>
          );
        }
        if (block.startsWith("# ")) {
          return (
            <h1 key={i} className="mt-14 mb-6 font-serif text-4xl md:text-5xl font-extrabold text-burgundy-rich">
              {renderInline(block.replace(/^#\s+/, ""))}
            </h1>
          );
        }
        return <p key={i} className="mb-6 text-lg md:text-xl leading-[1.85] text-foreground/90">{autoLink(renderInline(block), links)}</p>;
      })}
      <div className="clear-both" />
      <FootnotesList notes={notes} />
    </>
  );
};
