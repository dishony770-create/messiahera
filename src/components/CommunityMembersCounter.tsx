import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { supabase } from "@/integrations/supabase/client";
import { Users } from "lucide-react";

export const CommunityMembersCounter = ({ refreshKey = 0 }: { refreshKey?: number }) => {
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
    <div className="inline-flex items-center gap-3 rounded-full border border-accent/40 bg-card/60 px-5 py-2 backdrop-blur">
      <Users className="h-4 w-4 text-accent" />
      <span className="font-sans text-xs uppercase tracking-widest text-muted-foreground">{t("communityMembers")}</span>
      <span className="font-serif text-2xl font-semibold tabular-nums text-accent">
        {count === null ? "…" : count.toLocaleString()}
      </span>
    </div>
  );
};
