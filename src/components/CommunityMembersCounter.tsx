import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { supabase } from "@/integrations/supabase/client";
import { Users } from "lucide-react";

export const CommunityMembersCounter = ({ refreshKey = 0, tone = "default" }: { refreshKey?: number; tone?: "default" | "band" }) => {
  const { t } = useTranslation("common");
  const [count, setCount] = useState<number | null>(null);

  useEffect(() => {
    let active = true;
    (async () => {
      const { data } = await supabase.rpc("get_community_members_count");
      if (active) setCount(typeof data === "number" ? data : Number(data ?? 0));
    })();
    return () => {
      active = false;
    };
  }, [refreshKey]);

  return (
    <div className={`inline-flex items-center gap-3 rounded-full border px-5 py-2 backdrop-blur ${tone === "band" ? "border-primary-foreground/40 bg-primary-foreground/15 text-primary-foreground" : "border-accent/40 bg-card/60"}`}>
      <Users className={`h-4 w-4 ${tone === "band" ? "text-primary-foreground" : "text-accent"}`} />
      <span className={`font-sans text-xs uppercase tracking-widest ${tone === "band" ? "text-primary-foreground" : "text-muted-foreground"}`}>{t("communityMembers")}</span>
      <span className={`font-serif text-2xl font-semibold tabular-nums ${tone === "band" ? "text-primary-foreground" : "text-accent"}`}>
        {count === null ? "…" : count.toLocaleString()}
      </span>
    </div>
  );
};
