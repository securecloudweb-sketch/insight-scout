import { useState, useEffect } from "react";
import { DashboardLayout } from "@/components/DashboardLayout";
import { Plus, Trash2, Play, Pause, Loader2, Download } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import type { Tables } from "@/integrations/supabase/types";

type SavedQuery = Tables<"saved_queries">;

const defaultQueries = [
  {
    name: "CRM Alternatives",
    query: '"looking for CRM" OR "alternatives to Salesforce" OR "switching from HubSpot"',
    platforms: ["twitter", "reddit", "linkedin"] as any[],
  },
  {
    name: "Project Management Pain",
    query: '"project management tool" AND ("outgrown" OR "too expensive" OR "need better")',
    platforms: ["twitter", "reddit", "hackernews"] as any[],
  },
  {
    name: "Sales Automation",
    query: '"sales automation" OR "automate pipeline" OR "AI sales tool"',
    platforms: ["linkedin", "twitter"] as any[],
  },
];

export default function Monitoring() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [queries, setQueries] = useState<SavedQuery[]>([]);
  const [loading, setLoading] = useState(true);
  const [newQuery, setNewQuery] = useState("");
  const [newName, setNewName] = useState("");

  useEffect(() => {
    async function fetchQueries() {
      if (!user) return;
      setLoading(true);
      const { data, error } = await supabase
        .from("saved_queries")
        .select("*")
        .order("created_at", { ascending: false });

      if (error) {
        console.error("Error fetching queries:", error);
      } else if (data.length === 0) {
        // Seed defaults
        const rows = defaultQueries.map((q) => ({
          user_id: user.id,
          name: q.name,
          query: q.query,
          platforms: q.platforms,
          active: true,
          signals_found: Math.floor(Math.random() * 50),
        }));
        const { data: seeded } = await supabase.from("saved_queries").insert(rows).select();
        if (seeded) setQueries(seeded);
      } else {
        setQueries(data);
      }
      setLoading(false);
    }
    fetchQueries();
  }, [user]);

  const toggleActive = async (id: string) => {
    const q = queries.find((x) => x.id === id);
    if (!q) return;
    setQueries((prev) => prev.map((x) => (x.id === id ? { ...x, active: !x.active } : x)));
    const { error } = await supabase.from("saved_queries").update({ active: !q.active }).eq("id", id);
    if (error) {
      toast({ title: "Error", description: "Failed to toggle query", variant: "destructive" });
      setQueries((prev) => prev.map((x) => (x.id === id ? { ...x, active: q.active } : x)));
    }
  };

  const deleteQuery = async (id: string) => {
    setQueries((prev) => prev.filter((q) => q.id !== id));
    const { error } = await supabase.from("saved_queries").delete().eq("id", id);
    if (error) {
      toast({ title: "Error", description: "Failed to delete query", variant: "destructive" });
    }
  };

  const addQuery = async () => {
    if (!newQuery.trim() || !newName.trim() || !user) return;
    const row = {
      user_id: user.id,
      name: newName,
      query: newQuery,
      platforms: ["twitter", "reddit"] as any[],
      active: true,
      signals_found: 0,
    };
    const { data, error } = await supabase.from("saved_queries").insert(row).select().single();
    if (error) {
      toast({ title: "Error", description: "Failed to add query", variant: "destructive" });
      return;
    }
    setQueries((prev) => [data, ...prev]);
    setNewQuery("");
    setNewName("");
  };

  const [ingesting, setIngesting] = useState(false);
  const [subredditInput, setSubredditInput] = useState("SaaS, startups, sales");
  const [hnIngesting, setHnIngesting] = useState(false);
  const [hnQuery, setHnQuery] = useState("");

  const runRedditIngestion = async () => {
    if (!user) return;
    setIngesting(true);
    try {
      const subs = subredditInput.split(",").map((s) => s.trim()).filter(Boolean);
      const { data, error } = await supabase.functions.invoke("ingest-reddit", {
        body: { subreddits: subs, limit: 10 },
      });
      if (error) throw error;
      toast({
        title: "Reddit Ingestion Complete",
        description: `Ingested ${data.ingested} new signals, skipped ${data.skipped} duplicates.${data.errors ? ` Errors: ${data.errors.length}` : ""}`,
      });
    } catch (e: any) {
      toast({ title: "Ingestion Error", description: e.message, variant: "destructive" });
    }
    setIngesting(false);
  };

  const runHNIngestion = async () => {
    if (!user) return;
    setHnIngesting(true);
    try {
      const body: any = { limit: 15 };
      if (hnQuery.trim()) {
        body.mode = "search";
        body.query = hnQuery.trim();
      } else {
        body.mode = "top";
      }
      const { data, error } = await supabase.functions.invoke("ingest-hackernews", { body });
      if (error) throw error;
      toast({
        title: "Hacker News Ingestion Complete",
        description: `Ingested ${data.ingested} new signals, skipped ${data.skipped} duplicates.${data.errors ? ` Errors: ${data.errors.length}` : ""}`,
      });
    } catch (e: any) {
      toast({ title: "Ingestion Error", description: e.message, variant: "destructive" });
    }
    setHnIngesting(false);
  };

  return (
    <DashboardLayout>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-foreground">Monitoring</h1>
        <p className="text-sm text-muted-foreground">
          Configure search queries and platform monitoring
        </p>
      </div>

      {/* Reddit Ingestion */}
      <div className="mb-6 rounded-lg border border-primary/30 bg-card p-5">
        <h2 className="mb-3 text-sm font-medium text-foreground flex items-center gap-2">
          <Download className="h-4 w-4 text-primary" />
          Reddit Ingestion
        </h2>
        <p className="text-xs text-muted-foreground mb-3">
          Fetch posts from subreddits, classify intent with AI, and store as signals.
        </p>
        <div className="flex gap-3">
          <input
            type="text"
            placeholder="Subreddits (comma-separated)"
            value={subredditInput}
            onChange={(e) => setSubredditInput(e.target.value)}
            className="flex-1 rounded-md border border-input bg-background px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-ring"
          />
          <Button onClick={runRedditIngestion} disabled={ingesting} size="sm">
            {ingesting ? <Loader2 className="mr-1.5 h-4 w-4 animate-spin" /> : <Download className="mr-1.5 h-4 w-4" />}
            {ingesting ? "Ingesting…" : "Ingest"}
          </Button>
        </div>
      </div>

      {/* Hacker News Ingestion */}
      <div className="mb-6 rounded-lg border border-orange-500/30 bg-card p-5">
        <h2 className="mb-3 text-sm font-medium text-foreground flex items-center gap-2">
          <Download className="h-4 w-4 text-orange-500" />
          Hacker News Ingestion
        </h2>
        <p className="text-xs text-muted-foreground mb-3">
          Fetch top stories or search HN for intent signals. Uses the free HN Algolia API.
        </p>
        <div className="flex gap-3">
          <input
            type="text"
            placeholder="Search query (optional — leave empty for top stories)"
            value={hnQuery}
            onChange={(e) => setHnQuery(e.target.value)}
            className="flex-1 rounded-md border border-input bg-background px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-ring"
          />
          <Button onClick={runHNIngestion} disabled={hnIngesting} size="sm">
            {hnIngesting ? <Loader2 className="mr-1.5 h-4 w-4 animate-spin" /> : <Download className="mr-1.5 h-4 w-4" />}
            {hnIngesting ? "Ingesting…" : "Ingest HN"}
          </Button>
        </div>
      </div>
      <div className="mb-6 rounded-lg border border-border bg-card p-5">
        <h2 className="mb-3 text-sm font-medium text-foreground">New Search Query</h2>
        <div className="space-y-3">
          <input
            type="text"
            placeholder="Query name (e.g., CRM Alternatives)"
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-ring"
          />
          <input
            type="text"
            placeholder='Search query (e.g., "looking for CRM" OR "alternatives to")'
            value={newQuery}
            onChange={(e) => setNewQuery(e.target.value)}
            className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-ring"
          />
          <button
            onClick={addQuery}
            className="inline-flex items-center gap-2 rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
          >
            <Plus className="h-4 w-4" /> Add Query
          </button>
        </div>
      </div>

      {/* Saved queries */}
      {loading ? (
        <div className="flex items-center justify-center py-12">
          <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
        </div>
      ) : (
        <div className="space-y-3">
          {queries.map((q) => (
            <div
              key={q.id}
              className="flex items-center justify-between rounded-lg border border-border bg-card p-4"
            >
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-1">
                  <span className={`h-2 w-2 rounded-full ${q.active ? "bg-primary animate-pulse-glow" : "bg-muted-foreground"}`} />
                  <h3 className="text-sm font-medium text-foreground">{q.name}</h3>
                  <span className="rounded-md bg-secondary px-2 py-0.5 text-xs text-muted-foreground">
                    {q.signals_found ?? 0} signals
                  </span>
                </div>
                <p className="font-mono text-xs text-muted-foreground">{q.query}</p>
                <div className="mt-1.5 flex gap-1">
                  {(q.platforms ?? []).map((p) => (
                    <span key={p} className="rounded bg-secondary px-1.5 py-0.5 text-[10px] text-secondary-foreground">
                      {p}
                    </span>
                  ))}
                </div>
              </div>
              <div className="flex items-center gap-2 ml-4">
                <button
                  onClick={() => toggleActive(q.id)}
                  className="rounded-md p-2 text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
                >
                  {q.active ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
                </button>
                <button
                  onClick={() => deleteQuery(q.id)}
                  className="rounded-md p-2 text-muted-foreground transition-colors hover:bg-destructive/10 hover:text-destructive"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </DashboardLayout>
  );
}
