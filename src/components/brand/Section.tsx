import { cn } from "@/lib/utils";

type Tone = "default" | "soft" | "band";

/** Page section with standard padding and a background tone. */
export const Section = ({
  tone = "default",
  className,
  containerClassName,
  children,
  ...rest
}: React.HTMLAttributes<HTMLElement> & { tone?: Tone; containerClassName?: string }) => (
  <section
    className={cn(
      "relative overflow-hidden py-14 md:py-24",
      tone === "default" && "bg-background",
      tone === "soft" && "bg-secondary",
      tone === "band" && "bg-band text-white",
      className,
    )}
    {...rest}
  >
    {tone === "band" && (
      <>
        <span aria-hidden className="pointer-events-none absolute -end-24 -top-24 h-72 w-72 rounded-full bg-accent/40 blur-3xl" />
        <span aria-hidden className="pointer-events-none absolute -bottom-24 -start-24 h-72 w-72 rounded-full bg-sky/40 blur-3xl" />
      </>
    )}
    <div className={cn("relative mx-auto max-w-[1080px] px-5", containerClassName)}>{children}</div>
  </section>
);
