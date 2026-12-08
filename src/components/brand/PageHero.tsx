import type { ReactNode } from "react";

/** Centered page hero: eyebrow pill, H1 with a gradient-italic emphasis word, and the ◆ ornament. */
export const PageHero = ({
  eyebrow,
  title,
  emphasis,
  children,
}: {
  eyebrow?: ReactNode;
  title: ReactNode;
  emphasis?: ReactNode;
  children?: ReactNode;
}) => (
  <section className="relative overflow-hidden bg-background bg-hero-glow py-16 text-center md:py-28">
    <div className="reveal-up mx-auto max-w-[1080px] px-5">
      {eyebrow && (
        <span className="eyebrow inline-block rounded-full border border-border bg-card px-4 py-2">{eyebrow}</span>
      )}
      <h1 className="mt-6 font-serif text-4xl font-bold leading-[1.05] text-foreground md:text-6xl lg:text-7xl">
        {title}
        {emphasis && (
          <>
            {" "}
            <em className="bg-brand bg-clip-text pe-1 text-transparent">{emphasis}</em>
          </>
        )}
      </h1>
      <div aria-hidden className="mx-auto mt-8 flex max-w-xs items-center gap-3">
        <span className="h-px flex-1 bg-gradient-to-l from-sky to-transparent" />
        <span className="text-sm text-primary">◆</span>
        <span className="h-px flex-1 bg-gradient-to-r from-primary to-transparent" />
      </div>
      {children && <div className="mx-auto mt-8 max-w-2xl text-base leading-7 text-muted-foreground">{children}</div>}
    </div>
  </section>
);
