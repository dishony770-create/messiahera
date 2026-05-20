import { renderInline } from "@/data/articles";

type Props = { source: string };

const imageRe = /^!\[([^\]]*)\]\(([^)\s]+)\)$/;

export const Markdown = ({ source }: Props) => {
  const blocks = source
    .replace(/\r\n/g, "\n")
    .split(/\n\s*\n/)
    .map((b) => b.trim())
    .filter(Boolean);
  return (
    <>
      {blocks.map((block, i) => {
        const img = imageRe.exec(block);
        if (img) {
          const caption = img[1]?.trim();
          const src = img[2];
          return (
            <figure key={i} className="not-prose my-8">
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
            <h2 key={i} className="mt-10 font-serif text-3xl text-burgundy-rich">
              {renderInline(block.replace(/^##\s+/, ""))}
            </h2>
          );
        }
        if (block.startsWith("# ")) {
          return (
            <h1 key={i} className="mt-10 font-serif text-4xl text-burgundy-rich">
              {renderInline(block.replace(/^#\s+/, ""))}
            </h1>
          );
        }
        return <p key={i}>{renderInline(block)}</p>;
      })}
    </>
  );
};
