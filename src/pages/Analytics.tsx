import { DashboardLayout } from "@/components/DashboardLayout";
import { analyticsData } from "@/lib/mock-data";
import {
  AreaChart, Area, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, PieChart, Pie, Cell,
} from "recharts";

const COLORS = [
  "hsl(142, 71%, 45%)",
  "hsl(25, 95%, 53%)",
  "hsl(203, 89%, 53%)",
  "hsl(45, 93%, 47%)",
  "hsl(0, 72%, 51%)",
  "hsl(210, 76%, 42%)",
];

export default function Analytics() {
  return (
    <DashboardLayout>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-foreground">Analytics</h1>
        <p className="text-sm text-muted-foreground">Signal trends and platform performance</p>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Signals Over Time */}
        <div className="rounded-lg border border-border bg-card p-5 lg:col-span-2">
          <h2 className="mb-4 text-sm font-medium text-foreground">Signals Over Time</h2>
          <ResponsiveContainer width="100%" height={260}>
            <AreaChart data={analyticsData.signalsOverTime}>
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
            <BarChart data={analyticsData.platformBreakdown} layout="vertical">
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
                data={analyticsData.intentDistribution}
                dataKey="count"
                nameKey="type"
                cx="50%"
                cy="50%"
                outerRadius={100}
                innerRadius={50}
                strokeWidth={0}
              >
                {analyticsData.intentDistribution.map((_, i) => (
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
            {analyticsData.intentDistribution.map((d, i) => (
              <div key={d.type} className="flex items-center gap-1.5 text-xs text-muted-foreground">
                <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: COLORS[i % COLORS.length] }} />
                {d.type}
              </div>
            ))}
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
