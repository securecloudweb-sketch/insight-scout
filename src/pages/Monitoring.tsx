import { useState } from "react";
import { DashboardLayout } from "@/components/DashboardLayout";
import { Plus, Search, Trash2, Play, Pause } from "lucide-react";

interface SavedQuery {
  id: string;
  name: string;
  query: string;
  platforms: string[];
  active: boolean;
  signalsFound: number;
}

const initialQueries: SavedQuery[] = [
  {
    id: "1",
    name: "CRM Alternatives",
    query: '"looking for CRM" OR "alternatives to Salesforce" OR "switching from HubSpot"',
    platforms: ["twitter", "reddit", "linkedin"],
    active: true,
    signalsFound: 47,
  },
  {
    id: "2",
    name: "Project Management Pain",
    query: '"project management tool" AND ("outgrown" OR "too expensive" OR "need better")',
    platforms: ["twitter", "reddit", "hackernews"],
    active: true,
    signalsFound: 31,
  },
  {
    id: "3",
    name: "Sales Automation",
    query: '"sales automation" OR "automate pipeline" OR "AI sales tool"',
    platforms: ["linkedin", "twitter"],
    active: false,
    signalsFound: 18,
  },
];

export default function Monitoring() {
  const [queries, setQueries] = useState(initialQueries);
  const [newQuery, setNewQuery] = useState("");
  const [newName, setNewName] = useState("");

  const toggleActive = (id: string) => {
    setQueries((prev) =>
      prev.map((q) => (q.id === id ? { ...q, active: !q.active } : q))
    );
  };

  const deleteQuery = (id: string) => {
    setQueries((prev) => prev.filter((q) => q.id !== id));
  };

  const addQuery = () => {
    if (!newQuery.trim() || !newName.trim()) return;
    setQueries((prev) => [
      ...prev,
      {
        id: Date.now().toString(),
        name: newName,
        query: newQuery,
        platforms: ["twitter", "reddit"],
        active: true,
        signalsFound: 0,
      },
    ]);
    setNewQuery("");
    setNewName("");
  };

  return (
    <DashboardLayout>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-foreground">Monitoring</h1>
        <p className="text-sm text-muted-foreground">
          Configure search queries and platform monitoring
        </p>
      </div>

      {/* Add new query */}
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
                  {q.signalsFound} signals
                </span>
              </div>
              <p className="font-mono text-xs text-muted-foreground">{q.query}</p>
              <div className="mt-1.5 flex gap-1">
                {q.platforms.map((p) => (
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
    </DashboardLayout>
  );
}
