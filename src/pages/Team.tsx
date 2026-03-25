import { DashboardLayout } from "@/components/DashboardLayout";
import { User } from "lucide-react";

const members = [
  { name: "Sarah Chen", role: "Sales Lead", signalsAssigned: 12, responded: 8, converted: 3, avatar: "SC" },
  { name: "Marcus Reed", role: "SDR", signalsAssigned: 24, responded: 19, converted: 5, avatar: "MR" },
  { name: "Emily Park", role: "Growth", signalsAssigned: 8, responded: 6, converted: 2, avatar: "EP" },
  { name: "David Kim", role: "Founder", signalsAssigned: 5, responded: 5, converted: 4, avatar: "DK" },
];

export default function Team() {
  return (
    <DashboardLayout>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-foreground">Team</h1>
        <p className="text-sm text-muted-foreground">Manage team assignments and track performance</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {members.map((m) => (
          <div key={m.name} className="rounded-lg border border-border bg-card p-5">
            <div className="mb-4 flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/10 text-sm font-bold text-primary">
                {m.avatar}
              </div>
              <div>
                <p className="text-sm font-medium text-foreground">{m.name}</p>
                <p className="text-xs text-muted-foreground">{m.role}</p>
              </div>
            </div>
            <div className="space-y-2">
              <div className="flex justify-between text-xs">
                <span className="text-muted-foreground">Assigned</span>
                <span className="font-mono text-foreground">{m.signalsAssigned}</span>
              </div>
              <div className="flex justify-between text-xs">
                <span className="text-muted-foreground">Responded</span>
                <span className="font-mono text-foreground">{m.responded}</span>
              </div>
              <div className="flex justify-between text-xs">
                <span className="text-muted-foreground">Converted</span>
                <span className="font-mono text-primary">{m.converted}</span>
              </div>
              <div className="h-1.5 rounded-full bg-secondary">
                <div
                  className="h-full rounded-full bg-primary"
                  style={{ width: `${(m.converted / m.signalsAssigned) * 100}%` }}
                />
              </div>
              <p className="text-[10px] text-muted-foreground text-right">
                {Math.round((m.converted / m.signalsAssigned) * 100)}% conversion
              </p>
            </div>
          </div>
        ))}
      </div>
    </DashboardLayout>
  );
}
