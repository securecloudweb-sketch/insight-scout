import { TrendingUp, Zap, Target, Clock, Loader2 } from "lucide-react";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";

interface Stats {
  total: number;
  highIntent: number;
  avgIcpMatch: number;
}

export function StatsBar() {
  const { user } = useAuth();
  const [stats, setStats] = useState<Stats | null>(null);

  useEffect(() => {
    if (!user) return;
    async function fetch() {
      const { data, error } = await supabase
        .from("signals")
        .select("intent_score, icp_match_score, archived")
        .eq("archived", false);

      if (error || !data) return;

      const total = data.length;
      const highIntent = data.filter((s) => (s.intent_score ?? 0) >= 80).length;
      const avgIcpMatch = total > 0
        ? Math.round(data.reduce((sum, s) => sum + (s.icp_match_score ?? 0), 0) / total)
        : 0;

      setStats({ total, highIntent, avgIcpMatch });
    }
    fetch();
  }, [user]);

  if (!stats) {
    return (
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="rounded-lg border border-border bg-card p-4 animate-pulse h-20" />
        ))}
      </div>
    );
  }

  const items = [
    { label: "Total Signals", value: String(stats.total), icon: Zap },
    { label: "High Intent (80+)", value: String(stats.highIntent), icon: TrendingUp },
    { label: "Avg ICP Match", value: `${stats.avgIcpMatch}%`, icon: Target },
    { label: "Platforms Active", value: "—", icon: Clock },
  ];

  return (
    <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
      {items.map((s) => (
        <div key={s.label} className="rounded-lg border border-border bg-card p-4">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs text-muted-foreground">{s.label}</span>
            <s.icon className="h-4 w-4 text-muted-foreground" />
          </div>
          <span className="text-2xl font-bold text-foreground">{s.value}</span>
        </div>
      ))}
    </div>
  );
}
