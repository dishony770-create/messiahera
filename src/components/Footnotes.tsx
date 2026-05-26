import { renderInline } from "@/data/articles";

export type Footnote = { id: string; text: string };

const footnoteDefRe = /^\[\^([^\]\s]+)\]:?\s+([\s\S]+)$/;

/**
 * Pull footnote definition blocks out of an article body.
 * A footnote definition is a paragraph that starts with `[^id]: text`.
 */
export const extractFootnotes = (
  blocks: string[],
): { content: string[]; notes: Footnote[] } => {
  const content: string[] = [];
  const notes: Footnote[] = [];
  for (const b of blocks) {
    const m = footnoteDefRe.exec(b.trim());
    if (m) {
      notes.push({ id: m[1], text: m[2].trim() });
    } else {
      content.push(b);
    }
  }
  return { content, notes };
};

export const isFootnoteDef = (block: string) =>
  footnoteDefRe.test(block.trim());

export const FootnotesList = ({ notes }: { notes: Footnote[] }) => {
  if (notes.length === 0) return null;
  return (
    <aside className="not-prose mt-16 border-t border-[hsl(var(--gold-rich)/0.4)] pt-6">
      <h3 className="text-xs uppercase tracking-[0.3em] text-accent">Notes</h3>
      <ol className="mt-4 space-y-3 font-sans text-sm leading-relaxed text-muted-foreground">
        {notes.map((n) => (
          <li
            key={n.id}
            id={`fn-${n.id}`}
            className="scroll-mt-24 rounded-sm pl-2 transition-colors"
          >
            <span className="mr-2 font-semibold text-accent">{n.id}.</span>
            <span>{renderInline(n.text)}</span>{" "}
            <a
              href={`#fnref-${n.id}`}
              onClick={(e) => {
                e.preventDefault();
                const el = document.getElementById(`fnref-${n.id}`);
                if (el) {
                  el.scrollIntoView({ behavior: "smooth", block: "center" });
                  el.classList.add("footnote-flash");
                  setTimeout(() => el.classList.remove("footnote-flash"), 1600);
                }
              }}
              className="ml-1 text-accent hover:text-burgundy-rich"
              aria-label={`Back to reference ${n.id}`}
            >
              ↩
            </a>
          </li>
        ))}
      </ol>
    </aside>
  );
};
