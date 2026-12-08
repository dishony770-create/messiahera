import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

/** Brand button. `cta` (yellow) is the single primary action per screen. */
export const brandButtonVariants = cva(
  "inline-flex min-h-12 items-center justify-center gap-2 whitespace-nowrap rounded-full px-7 py-3 text-base font-semibold transition-all duration-200 focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:pointer-events-none disabled:opacity-50 [&_svg]:size-4 [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        cta: "bg-accent text-accent-foreground shadow-[0_10px_24px_-10px_hsl(var(--accent)/0.8)] hover:-translate-y-0.5 hover:shadow-[0_16px_32px_-10px_hsl(var(--accent)/0.9)]",
        primary: "bg-primary text-primary-foreground hover:-translate-y-0.5 hover:bg-purple-deep",
        ghost: "border border-border bg-card text-foreground hover:-translate-y-0.5 hover:border-primary hover:text-primary",
      },
    },
    defaultVariants: { variant: "cta" },
  },
);

export interface BrandButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof brandButtonVariants> {
  asChild?: boolean;
}

export const Button = React.forwardRef<HTMLButtonElement, BrandButtonProps>(
  ({ className, variant, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : "button";
    return <Comp ref={ref} className={cn(brandButtonVariants({ variant }), className)} {...props} />;
  },
);
Button.displayName = "BrandButton";
