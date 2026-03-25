import { DashboardLayout } from "@/components/DashboardLayout";
import { ExternalLink } from "lucide-react";

const platforms = [
  { name: "Twitter/X", connected: true, handle: "@company" },
  { name: "Reddit", connected: true, handle: "r/startups, r/saas" },
  { name: "LinkedIn", connected: false },
  { name: "Hacker News", connected: true },
  { name: "Product Hunt", connected: false },
  { name: "GitHub", connected: true, handle: "org/repo" },
  { name: "Stack Overflow", connected: true },
  { name: "YouTube", connected: false },
];

export default function SettingsPage() {
  return (
    <DashboardLayout>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-foreground">Settings</h1>
        <p className="text-sm text-muted-foreground">Platform connections and account settings</p>
      </div>

      <div className="mb-8">
        <h2 className="mb-4 text-lg font-semibold text-foreground">Platform Connections</h2>
        <div className="grid gap-3 sm:grid-cols-2">
          {platforms.map((p) => (
            <div key={p.name} className="flex items-center justify-between rounded-lg border border-border bg-card p-4">
              <div>
                <p className="text-sm font-medium text-foreground">{p.name}</p>
                {p.handle && <p className="text-xs text-muted-foreground">{p.handle}</p>}
              </div>
              <button
                className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
                  p.connected
                    ? "bg-primary/10 text-primary hover:bg-primary/20"
                    : "bg-secondary text-secondary-foreground hover:bg-accent"
                }`}
              >
                {p.connected ? "Connected" : "Connect"}
              </button>
            </div>
          ))}
        </div>
      </div>

      <div>
        <h2 className="mb-4 text-lg font-semibold text-foreground">API & Integrations</h2>
        <div className="grid gap-3 sm:grid-cols-2">
          {["HubSpot CRM", "Salesforce", "Slack Notifications", "Zapier"].map((name) => (
            <div key={name} className="flex items-center justify-between rounded-lg border border-border bg-card p-4">
              <span className="text-sm font-medium text-foreground">{name}</span>
              <button className="inline-flex items-center gap-1 rounded-md bg-secondary px-3 py-1.5 text-xs font-medium text-secondary-foreground hover:bg-accent">
                Configure <ExternalLink className="h-3 w-3" />
              </button>
            </div>
          ))}
        </div>
      </div>
    </DashboardLayout>
  );
}
