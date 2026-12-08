import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

/** White rounded card with a gradient top bar and a tinted icon tile. */
export const FeatureCard = ({
  icon: Icon,
  title,
  tone = "sky",
  className,
  children,
}: {
  icon?: LucideIcon;
  title: ReactNode;
  tone?: "sky" | "purple";
  className?: string;
  children?: ReactNode;
}) => (
  <article className={cn("card-brand p-7 md:p-8", tone === "purple" && "card-alt", className)}>
    {Icon && (
      <span
        className={cn(
          "grid h-[52px] w-[52px] place-items-center rounded-2xl",
          tone === "sky" ? "bg-tint-sky text-sky-deep" : "bg-tint-purple text-primary",
        )}
      >
        <Icon className="h-6 w-6" aria-hidden />
      </span>
    )}
    <h3 className="mt-5 font-serif text-2xl font-semibold text-foreground">{title}</h3>
    {children && <div className="mt-3 text-base leading-7 text-muted-foreground">{children}</div>}
  </article>
);
