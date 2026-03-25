import { DashboardLayout } from "@/components/DashboardLayout";
import { Bell, Mail, MessageSquare, Smartphone, Webhook } from "lucide-react";
import { useState } from "react";

interface AlertChannel {
  id: string;
  name: string;
  icon: React.ElementType;
  enabled: boolean;
  description: string;
  config?: string;
}

export default function Alerts() {
  const [channels, setChannels] = useState<AlertChannel[]>([
    { id: "slack", name: "Slack", icon: MessageSquare, enabled: true, description: "Push high-intent signals to #sales-signals", config: "#sales-signals" },
    { id: "email", name: "Email Digest", icon: Mail, enabled: true, description: "Daily summary of top signals at 9am" },
    { id: "browser", name: "Browser", icon: Bell, enabled: true, description: "Desktop notifications for critical alerts (score 90+)" },
    { id: "sms", name: "SMS", icon: Smartphone, enabled: false, description: "Urgent alerts for score 95+ signals" },
    { id: "webhook", name: "Webhooks", icon: Webhook, enabled: false, description: "POST to custom endpoints" },
  ]);

  const toggle = (id: string) => {
    setChannels((prev) =>
      prev.map((c) => (c.id === id ? { ...c, enabled: !c.enabled } : c))
    );
  };

  return (
    <DashboardLayout>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-foreground">Alerts & Notifications</h1>
        <p className="text-sm text-muted-foreground">Configure how and when you get notified</p>
      </div>

      <div className="space-y-3">
        {channels.map((ch) => (
          <div key={ch.id} className="flex items-center justify-between rounded-lg border border-border bg-card p-4">
            <div className="flex items-center gap-4">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-secondary">
                <ch.icon className="h-5 w-5 text-secondary-foreground" />
              </div>
              <div>
                <h3 className="text-sm font-medium text-foreground">{ch.name}</h3>
                <p className="text-xs text-muted-foreground">{ch.description}</p>
              </div>
            </div>
            <button
              onClick={() => toggle(ch.id)}
              className={`relative h-6 w-11 rounded-full transition-colors ${
                ch.enabled ? "bg-primary" : "bg-secondary"
              }`}
            >
              <span
                className={`absolute top-0.5 h-5 w-5 rounded-full bg-foreground transition-transform ${
                  ch.enabled ? "left-[22px]" : "left-0.5"
                }`}
              />
            </button>
          </div>
        ))}
      </div>

      {/* Alert rules */}
      <div className="mt-8">
        <h2 className="mb-4 text-lg font-semibold text-foreground">Alert Rules</h2>
        <div className="space-y-3">
          {[
            { condition: "Intent Score ≥ 90", action: "Slack + Browser notification", active: true },
            { condition: "Intent Score ≥ 80 AND Urgency = Critical", action: "All channels", active: true },
            { condition: "New signal from starred author", action: "Email notification", active: true },
            { condition: "Budget mention detected", action: "Slack + assign to Sales lead", active: false },
          ].map((rule, i) => (
            <div key={i} className="rounded-lg border border-border bg-card p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-foreground">
                    <span className="font-mono text-xs text-primary">IF</span> {rule.condition}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    <span className="font-mono text-primary">THEN</span> {rule.action}
                  </p>
                </div>
                <span className={`h-2 w-2 rounded-full ${rule.active ? "bg-primary" : "bg-muted-foreground"}`} />
              </div>
            </div>
          ))}
        </div>
      </div>
    </DashboardLayout>
  );
}
