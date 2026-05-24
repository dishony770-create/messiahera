import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import type { LucideIcon } from "lucide-react";

type Props = {
  label: string;
  value: number | string;
  hint?: string;
  icon?: LucideIcon;
  accent?: "gold" | "burgundy" | "muted";
};

export function KpiCard({ label, value, hint, icon: Icon, accent = "muted" }: Props) {
  const accents: Record<string, string> = {
    gold: "bg-[hsl(var(--gold-rich)/0.12)] text-[hsl(var(--gold-deep))]",
    burgundy: "bg-burgundy/10 text-burgundy",
    muted: "bg-muted text-muted-foreground",
  };
  return (
    <Card>
      <CardContent className="p-5">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-muted-foreground">
              {label}
            </p>
            <p className="mt-2 font-serif text-3xl tabular-nums">{value}</p>
            {hint && <p className="mt-1 text-xs text-muted-foreground">{hint}</p>}
          </div>
          {Icon && (
            <span className={cn("inline-flex h-9 w-9 items-center justify-center rounded-sm", accents[accent])}>
              <Icon className="h-4 w-4" />
            </span>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
