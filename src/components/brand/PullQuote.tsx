import type { ReactNode } from "react";

/** Serif lead text with a large yellow opening quote mark. */
export const PullQuote = ({ children, cite }: { children: ReactNode; cite?: ReactNode }) => (
  <figure className="relative mx-auto max-w-3xl ps-10 md:ps-14">
    <span aria-hidden className="absolute -top-6 start-0 font-serif text-7xl leading-none text-accent md:text-8xl">“</span>
    <blockquote className="font-serif text-xl leading-snug text-foreground md:text-3xl">{children}</blockquote>
    {cite && <figcaption className="eyebrow mt-5">{cite}</figcaption>}
  </figure>
);
