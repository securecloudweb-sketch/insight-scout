import { TrendingUp, Zap, Target, Clock } from "lucide-react";

const stats = [
  { label: "Total Signals", value: "258", change: "+12%", icon: Zap, up: true },
  { label: "High Intent (80+)", value: "47", change: "+23%", icon: TrendingUp, up: true },
  { label: "Avg ICP Match", value: "74%", change: "+5%", icon: Target, up: true },
  { label: "Avg Response Time", value: "8m", change: "-34%", icon: Clock, up: true },
];

export function StatsBar() {
  return (
    <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
      {stats.map((s) => (
        <div
          key={s.label}
          className="rounded-lg border border-border bg-card p-4"
        >
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs text-muted-foreground">{s.label}</span>
            <s.icon className="h-4 w-4 text-muted-foreground" />
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-2xl font-bold text-foreground">{s.value}</span>
            <span className="text-xs font-medium text-primary">{s.change}</span>
          </div>
        </div>
      ))}
    </div>
  );
}
