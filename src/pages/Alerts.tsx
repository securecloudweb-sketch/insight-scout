import { DashboardLayout } from "@/components/DashboardLayout";
import { Bell, Plus, Trash2, Loader2 } from "lucide-react";
import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/hooks/use-toast";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";

interface AlertRule {
  id: string;
  name: string;
  min_intent_score: number;
  platforms: string[];
  urgencies: string[];
  intent_types: string[];
  notify_email: boolean;
  notify_browser: boolean;
  active: boolean;
}

const PLATFORM_OPTIONS = [
  "twitter", "reddit", "linkedin", "hackernews", "producthunt",
  "github", "stackoverflow", "discord", "slack", "youtube",
];

const URGENCY_OPTIONS = ["low", "medium", "high", "critical"];

export default function Alerts() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [rules, setRules] = useState<AlertRule[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!user) return;
    fetchRules();
  }, [user]);

  async function fetchRules() {
    setLoading(true);
    const { data, error } = await supabase
      .from("alert_rules")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) {
      console.error("Error fetching alert rules:", error);
    } else {
      setRules((data ?? []) as AlertRule[]);
    }
    setLoading(false);
  }

  async function addRule() {
    if (!user) return;
    setSaving(true);
    const { data, error } = await supabase
      .from("alert_rules")
      .insert({
        user_id: user.id,
        name: "New Alert Rule",
        min_intent_score: 80,
        platforms: [],
        urgencies: [],
        intent_types: [],
        notify_email: true,
        notify_browser: false,
        active: true,
      })
      .select()
      .single();

    if (error) {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    } else if (data) {
      setRules((prev) => [data as AlertRule, ...prev]);
      toast({ title: "Rule created" });
    }
    setSaving(false);
  }

  async function deleteRule(id: string) {
    const { error } = await supabase.from("alert_rules").delete().eq("id", id);
    if (error) {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    } else {
      setRules((prev) => prev.filter((r) => r.id !== id));
      toast({ title: "Rule deleted" });
    }
  }

  async function updateRule(id: string, updates: Partial<AlertRule>) {
    setRules((prev) => prev.map((r) => (r.id === id ? { ...r, ...updates } : r)));

    const { error } = await supabase
      .from("alert_rules")
      .update(updates as any)
      .eq("id", id);

    if (error) {
      toast({ title: "Error", description: error.message, variant: "destructive" });
      fetchRules(); // revert
    }
  }

  function toggleArrayItem(arr: string[], item: string): string[] {
    return arr.includes(item) ? arr.filter((a) => a !== item) : [...arr, item];
  }

  return (
    <DashboardLayout>
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Alerts & Rules</h1>
          <p className="text-sm text-muted-foreground">
            Configure rules to get notified when high-intent signals appear
          </p>
        </div>
        <Button onClick={addRule} disabled={saving} size="sm">
          <Plus className="mr-1.5 h-4 w-4" />
          Add Rule
        </Button>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-12">
          <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
        </div>
      ) : rules.length === 0 ? (
        <div className="rounded-lg border border-border bg-card p-12 text-center">
          <Bell className="mx-auto mb-3 h-8 w-8 text-muted-foreground" />
          <p className="text-muted-foreground">No alert rules yet. Create one to get started.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {rules.map((rule) => (
            <div key={rule.id} className="rounded-lg border border-border bg-card p-5 space-y-4">
              {/* Header */}
              <div className="flex items-center justify-between">
                <Input
                  value={rule.name}
                  onChange={(e) => updateRule(rule.id, { name: e.target.value })}
                  className="max-w-xs bg-transparent border-none text-foreground font-medium text-sm p-0 h-auto focus-visible:ring-0"
                />
                <div className="flex items-center gap-3">
                  <Switch
                    checked={rule.active}
                    onCheckedChange={(v) => updateRule(rule.id, { active: v })}
                  />
                  <button
                    onClick={() => deleteRule(rule.id)}
                    className="text-muted-foreground hover:text-destructive transition-colors"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>

              {/* Score threshold */}
              <div>
                <label className="text-xs text-muted-foreground block mb-1">
                  Min Intent Score: {rule.min_intent_score}
                </label>
                <input
                  type="range"
                  min={0}
                  max={100}
                  value={rule.min_intent_score}
                  onChange={(e) => updateRule(rule.id, { min_intent_score: Number(e.target.value) })}
                  className="w-full accent-primary"
                />
              </div>

              {/* Platform filters */}
              <div>
                <label className="text-xs text-muted-foreground block mb-1.5">Platforms (empty = all)</label>
                <div className="flex flex-wrap gap-1.5">
                  {PLATFORM_OPTIONS.map((p) => (
                    <button
                      key={p}
                      onClick={() => updateRule(rule.id, { platforms: toggleArrayItem(rule.platforms, p) })}
                      className={`rounded-md px-2 py-0.5 text-xs border transition-colors ${
                        rule.platforms.includes(p)
                          ? "bg-primary text-primary-foreground border-primary"
                          : "border-border text-muted-foreground hover:border-primary/50"
                      }`}
                    >
                      {p}
                    </button>
                  ))}
                </div>
              </div>

              {/* Urgency filters */}
              <div>
                <label className="text-xs text-muted-foreground block mb-1.5">Urgency (empty = all)</label>
                <div className="flex flex-wrap gap-1.5">
                  {URGENCY_OPTIONS.map((u) => (
                    <button
                      key={u}
                      onClick={() => updateRule(rule.id, { urgencies: toggleArrayItem(rule.urgencies, u) })}
                      className={`rounded-md px-2 py-0.5 text-xs border capitalize transition-colors ${
                        rule.urgencies.includes(u)
                          ? "bg-primary text-primary-foreground border-primary"
                          : "border-border text-muted-foreground hover:border-primary/50"
                      }`}
                    >
                      {u}
                    </button>
                  ))}
                </div>
              </div>

              {/* Notification channels */}
              <div className="flex gap-6">
                <label className="flex items-center gap-2 text-xs text-muted-foreground">
                  <Switch
                    checked={rule.notify_email}
                    onCheckedChange={(v) => updateRule(rule.id, { notify_email: v })}
                  />
                  Email
                </label>
                <label className="flex items-center gap-2 text-xs text-muted-foreground">
                  <Switch
                    checked={rule.notify_browser}
                    onCheckedChange={(v) => updateRule(rule.id, { notify_browser: v })}
                  />
                  Browser
                </label>
              </div>
            </div>
          ))}
        </div>
      )}
    </DashboardLayout>
  );
}
