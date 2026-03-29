import { DashboardLayout } from "@/components/DashboardLayout";
import { Loader2 } from "lucide-react";
import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/hooks/use-toast";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

const ALL_PLATFORMS = [
  "Twitter/X", "Reddit", "LinkedIn", "Hacker News", "Product Hunt",
  "GitHub", "Stack Overflow", "YouTube", "Discord", "Slack",
];

interface PlatformConn {
  id: string;
  platform: string;
  connected: boolean;
  handle: string | null;
}

export default function SettingsPage() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [connections, setConnections] = useState<PlatformConn[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;
    fetchConnections();
  }, [user]);

  async function fetchConnections() {
    setLoading(true);
    const { data, error } = await supabase
      .from("platform_connections")
      .select("*")
      .order("platform", { ascending: true });

    if (error) {
      console.error("Error fetching connections:", error);
      setLoading(false);
      return;
    }

    if (data && data.length === 0) {
      // Seed defaults
      const rows = ALL_PLATFORMS.map((p) => ({
        user_id: user!.id,
        platform: p,
        connected: false,
        handle: null,
      }));
      const { data: seeded } = await supabase
        .from("platform_connections")
        .insert(rows)
        .select();
      if (seeded) setConnections(seeded as PlatformConn[]);
    } else {
      setConnections((data ?? []) as PlatformConn[]);
    }
    setLoading(false);
  }

  async function toggleConnection(id: string) {
    const conn = connections.find((c) => c.id === id);
    if (!conn) return;

    setConnections((prev) =>
      prev.map((c) => (c.id === id ? { ...c, connected: !c.connected } : c))
    );

    const { error } = await supabase
      .from("platform_connections")
      .update({ connected: !conn.connected })
      .eq("id", id);

    if (error) {
      toast({ title: "Error", description: "Failed to update connection", variant: "destructive" });
      setConnections((prev) =>
        prev.map((c) => (c.id === id ? { ...c, connected: conn.connected } : c))
      );
    }
  }

  async function updateHandle(id: string, handle: string) {
    setConnections((prev) =>
      prev.map((c) => (c.id === id ? { ...c, handle } : c))
    );

    const { error } = await supabase
      .from("platform_connections")
      .update({ handle: handle || null })
      .eq("id", id);

    if (error) {
      toast({ title: "Error", description: "Failed to update handle", variant: "destructive" });
    }
  }

  return (
    <DashboardLayout>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-foreground">Settings</h1>
        <p className="text-sm text-muted-foreground">Platform connections and account settings</p>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-12">
          <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
        </div>
      ) : (
        <div>
          <h2 className="mb-4 text-lg font-semibold text-foreground">Platform Connections</h2>
          <div className="grid gap-3 sm:grid-cols-2">
            {connections.map((c) => (
              <div key={c.id} className="flex items-center justify-between rounded-lg border border-border bg-card p-4">
                <div className="flex-1">
                  <p className="text-sm font-medium text-foreground">{c.platform}</p>
                  <Input
                    placeholder="Handle / identifier"
                    value={c.handle ?? ""}
                    onChange={(e) => updateHandle(c.id, e.target.value)}
                    className="mt-1 h-7 text-xs bg-transparent border-none p-0 focus-visible:ring-0"
                  />
                </div>
                <Button
                  variant={c.connected ? "default" : "secondary"}
                  size="sm"
                  onClick={() => toggleConnection(c.id)}
                  className="ml-3"
                >
                  {c.connected ? "Connected" : "Connect"}
                </Button>
              </div>
            ))}
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}
