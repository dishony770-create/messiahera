import { renderInline } from "@/data/articles";

type Props = { source: string };

export const Markdown = ({ source }: Props) => {
  const blocks = source
    .replace(/\r\n/g, "\n")
    .split(/\n\s*\n/)
    .map((b) => b.trim())
    .filter(Boolean);
  return (
    <>
      {blocks.map((block, i) => {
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
