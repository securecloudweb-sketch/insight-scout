import { DashboardLayout } from "@/components/DashboardLayout";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { useEffect, useState } from "react";
import { Loader2 } from "lucide-react";
import {
  AreaChart, Area, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, PieChart, Pie, Cell,
} from "recharts";

const COLORS = [
  "hsl(var(--primary))",
  "hsl(25, 95%, 53%)",
  "hsl(203, 89%, 53%)",
  "hsl(45, 93%, 47%)",
  "hsl(0, 72%, 51%)",
  "hsl(210, 76%, 42%)",
];

interface AnalyticsState {
  signalsOverTime: { date: string; signals: number; highIntent: number }[];
  platformBreakdown: { platform: string; signals: number }[];
  intentDistribution: { type: string; count: number }[];
  topPainPoints: { painPoint: string; count: number }[];
  totalSignals: number;
  avgScore: number;
  highIntentCount: number;
}

const PLATFORM_LABELS: Record<string, string> = {
  twitter: "Twitter/X",
  reddit: "Reddit",
  linkedin: "LinkedIn",
  hackernews: "Hacker News",
  producthunt: "Product Hunt",
  github: "GitHub",
  stackoverflow: "Stack Overflow",
  youtube: "YouTube",
  discord: "Discord",
  slack: "Slack",
  indiehackers: "Indie Hackers",
  devto: "Dev.to",
};

const INTENT_LABELS: Record<string, string> = {
  research: "Research",
  comparison: "Comparison",
  pain_point: "Pain Point",
  ready_to_buy: "Ready-to-Buy",
  question: "Question",
  recommendation_request: "Recommendation",
};

export default function Analytics() {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState<AnalyticsState | null>(null);

  useEffect(() => {
    if (!user) return;

    async function fetchAnalytics() {
      setLoading(true);
      const { data: signals, error } = await supabase
        .from("signals")
        .select("platform, intent_score, intent_type, urgency, pain_points, created_at, archived")
        .eq("archived", false);

      if (error || !signals) {
        console.error("Analytics fetch error:", error);
        setLoading(false);
        return;
      }

      // Signals over time (last 7 days)
      const now = new Date();
      const days: { date: string; signals: number; highIntent: number }[] = [];
      for (let i = 6; i >= 0; i--) {
        const d = new Date(now);
        d.setDate(d.getDate() - i);
        const dateStr = d.toLocaleDateString("en-US", { month: "short", day: "numeric" });
        const dayStart = new Date(d.getFullYear(), d.getMonth(), d.getDate());
        const dayEnd = new Date(dayStart);
        dayEnd.setDate(dayEnd.getDate() + 1);

        const daySignals = signals.filter((s) => {
          const t = new Date(s.created_at);
          return t >= dayStart && t < dayEnd;
        });

        days.push({
          date: dateStr,
          signals: daySignals.length,
          highIntent: daySignals.filter((s) => (s.intent_score ?? 0) >= 75).length,
        });
      }

      // Platform breakdown
      const platformCounts: Record<string, number> = {};
      signals.forEach((s) => {
        platformCounts[s.platform] = (platformCounts[s.platform] || 0) + 1;
      });
      const platformBreakdown = Object.entries(platformCounts)
        .map(([p, count]) => ({ platform: PLATFORM_LABELS[p] || p, signals: count }))
        .sort((a, b) => b.signals - a.signals);

      // Intent distribution
      const intentCounts: Record<string, number> = {};
      signals.forEach((s) => {
        if (s.intent_type) {
          intentCounts[s.intent_type] = (intentCounts[s.intent_type] || 0) + 1;
        }
      });
      const intentDistribution = Object.entries(intentCounts)
        .map(([t, count]) => ({ type: INTENT_LABELS[t] || t, count }))
        .sort((a, b) => b.count - a.count);

      // Top pain points
      const painCounts: Record<string, number> = {};
      signals.forEach((s) => {
        (s.pain_points ?? []).forEach((pp: string) => {
          painCounts[pp] = (painCounts[pp] || 0) + 1;
        });
      });
      const topPainPoints = Object.entries(painCounts)
        .map(([painPoint, count]) => ({ painPoint, count }))
        .sort((a, b) => b.count - a.count)
        .slice(0, 10);

      const totalSignals = signals.length;
      const avgScore = totalSignals > 0
        ? Math.round(signals.reduce((sum, s) => sum + (s.intent_score ?? 0), 0) / totalSignals)
        : 0;
      const highIntentCount = signals.filter((s) => (s.intent_score ?? 0) >= 75).length;

      setData({
        signalsOverTime: days,
        platformBreakdown,
        intentDistribution,
        topPainPoints,
        totalSignals,
        avgScore,
        highIntentCount,
      });
      setLoading(false);
    }

    fetchAnalytics();
  }, [user]);

  if (loading) {
    return (
      <DashboardLayout>
        <div className="flex items-center justify-center py-24">
          <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
        </div>
      </DashboardLayout>
    );
  }

  if (!data || data.totalSignals === 0) {
    return (
      <DashboardLayout>
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-foreground">Analytics</h1>
          <p className="text-sm text-muted-foreground">Signal trends and platform performance</p>
        </div>
        <div className="rounded-lg border border-border bg-card p-12 text-center">
          <p className="text-muted-foreground">No signals yet. Ingest some data to see analytics.</p>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-foreground">Analytics</h1>
        <p className="text-sm text-muted-foreground">Signal trends and platform performance</p>
      </div>

      {/* Stats cards */}
      <div className="mb-6 grid grid-cols-3 gap-4">
        <div className="rounded-lg border border-border bg-card p-4">
          <p className="text-xs text-muted-foreground">Total Signals</p>
          <p className="text-2xl font-bold text-foreground">{data.totalSignals}</p>
        </div>
        <div className="rounded-lg border border-border bg-card p-4">
          <p className="text-xs text-muted-foreground">Avg Intent Score</p>
          <p className="text-2xl font-bold text-foreground">{data.avgScore}</p>
        </div>
        <div className="rounded-lg border border-border bg-card p-4">
          <p className="text-xs text-muted-foreground">High Intent (75+)</p>
          <p className="text-2xl font-bold text-primary">{data.highIntentCount}</p>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Signals Over Time */}
        <div className="rounded-lg border border-border bg-card p-5 lg:col-span-2">
          <h2 className="mb-4 text-sm font-medium text-foreground">Signals Over Time (Last 7 Days)</h2>
          <ResponsiveContainer width="100%" height={260}>
            <AreaChart data={data.signalsOverTime}>
              <defs>
                <linearGradient id="colorSignals" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="hsl(142, 71%, 45%)" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="hsl(142, 71%, 45%)" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="colorHighIntent" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="hsl(25, 95%, 53%)" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="hsl(25, 95%, 53%)" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(220, 13%, 16%)" />
              <XAxis dataKey="date" tick={{ fontSize: 11, fill: "hsl(215, 15%, 50%)" }} />
              <YAxis tick={{ fontSize: 11, fill: "hsl(215, 15%, 50%)" }} />
              <Tooltip
                contentStyle={{
                  backgroundColor: "hsl(220, 13%, 9%)",
                  border: "1px solid hsl(220, 13%, 16%)",
                  borderRadius: "8px",
                  fontSize: 12,
                  color: "hsl(210, 20%, 92%)",
                }}
              />
              <Area type="monotone" dataKey="signals" stroke="hsl(142, 71%, 45%)" fill="url(#colorSignals)" strokeWidth={2} />
              <Area type="monotone" dataKey="highIntent" stroke="hsl(25, 95%, 53%)" fill="url(#colorHighIntent)" strokeWidth={2} />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        {/* Platform Breakdown */}
        <div className="rounded-lg border border-border bg-card p-5">
          <h2 className="mb-4 text-sm font-medium text-foreground">Platform Breakdown</h2>
          <ResponsiveContainer width="100%" height={260}>
            <BarChart data={data.platformBreakdown} layout="vertical">
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(220, 13%, 16%)" />
              <XAxis type="number" tick={{ fontSize: 11, fill: "hsl(215, 15%, 50%)" }} />
              <YAxis dataKey="platform" type="category" tick={{ fontSize: 11, fill: "hsl(215, 15%, 50%)" }} width={100} />
              <Tooltip
                contentStyle={{
                  backgroundColor: "hsl(220, 13%, 9%)",
                  border: "1px solid hsl(220, 13%, 16%)",
                  borderRadius: "8px",
                  fontSize: 12,
                  color: "hsl(210, 20%, 92%)",
                }}
              />
              <Bar dataKey="signals" fill="hsl(142, 71%, 45%)" radius={[0, 4, 4, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Intent Distribution */}
        <div className="rounded-lg border border-border bg-card p-5">
          <h2 className="mb-4 text-sm font-medium text-foreground">Intent Distribution</h2>
          <ResponsiveContainer width="100%" height={260}>
            <PieChart>
              <Pie
                data={data.intentDistribution}
                dataKey="count"
                nameKey="type"
                cx="50%"
                cy="50%"
                outerRadius={100}
                innerRadius={50}
                strokeWidth={0}
              >
                {data.intentDistribution.map((_, i) => (
                  <Cell key={i} fill={COLORS[i % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip
                contentStyle={{
                  backgroundColor: "hsl(220, 13%, 9%)",
                  border: "1px solid hsl(220, 13%, 16%)",
                  borderRadius: "8px",
                  fontSize: 12,
                  color: "hsl(210, 20%, 92%)",
                }}
              />
            </PieChart>
          </ResponsiveContainer>
          <div className="mt-2 flex flex-wrap justify-center gap-3">
            {data.intentDistribution.map((d, i) => (
              <div key={d.type} className="flex items-center gap-1.5 text-xs text-muted-foreground">
                <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: COLORS[i % COLORS.length] }} />
                {d.type}
              </div>
            ))}
          </div>
        </div>

        {/* Top Pain Points */}
        <div className="rounded-lg border border-border bg-card p-5 lg:col-span-2">
          <h2 className="mb-4 text-sm font-medium text-foreground">Top Pain Points</h2>
          {data.topPainPoints.length === 0 ? (
            <p className="text-sm text-muted-foreground">No pain points detected yet.</p>
          ) : (
            <div className="space-y-2">
              {data.topPainPoints.map((pp) => (
                <div key={pp.painPoint} className="flex items-center justify-between">
                  <span className="text-sm text-foreground truncate max-w-[80%]">{pp.painPoint}</span>
                  <span className="text-xs font-mono text-muted-foreground">{pp.count}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
}
