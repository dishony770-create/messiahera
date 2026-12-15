import { Fragment, type ReactNode } from "react";
import { Link } from "react-router-dom";
import { linkSegments, type LinkContext } from "@/lib/internal-links";

export const AUTO_LINK_CLASS =
  "font-medium text-primary underline decoration-sky/60 decoration-1 underline-offset-4 transition-colors hover:decoration-primary focus-visible:rounded-sm";

/** Turns the first mention of each key term in plain text pieces into a link; other nodes pass through. */
export function autoLink(nodes: ReactNode[], ctx: LinkContext): ReactNode[] {
  return nodes.map((node, i) =>
    typeof node !== "string" ? (
      node
    ) : (
      <Fragment key={`al-${i}`}>
        {linkSegments(node, ctx).map((s, j) =>
          typeof s === "string" ? (
            s
          ) : (
            <Link key={j} to={s.href} className={AUTO_LINK_CLASS}>
              {s.text}
            </Link>
          ),
        )}
      </Fragment>
    ),
  );
}
