import { useState, useMemo } from "react";
import { DashboardLayout } from "@/components/DashboardLayout";
import { StatsBar } from "@/components/StatsBar";
import { SignalCard } from "@/components/SignalCard";
import { FilterBar } from "@/components/FilterBar";
import { mockSignals } from "@/lib/mock-data";
import type { Platform, UrgencyLevel } from "@/lib/mock-data";

export default function Index() {
  const [signals, setSignals] = useState(mockSignals);
  const [filters, setFilters] = useState<{
    platforms: Platform[];
    minScore: number;
    urgencies: UrgencyLevel[];
  }>({ platforms: [], minScore: 0, urgencies: [] });

  const filtered = useMemo(() => {
    return signals
      .filter((s) => !s.archived)
      .filter((s) => s.analysis.intentScore >= filters.minScore)
      .filter((s) => filters.platforms.length === 0 || filters.platforms.includes(s.platform))
      .filter((s) => filters.urgencies.length === 0 || filters.urgencies.includes(s.analysis.urgency))
      .sort((a, b) => b.analysis.intentScore - a.analysis.intentScore);
  }, [signals, filters]);

  const toggleStar = (id: string) => {
    setSignals((prev) =>
      prev.map((s) => (s.id === id ? { ...s, starred: !s.starred } : s))
    );
  };

  return (
    <DashboardLayout>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-foreground">Signal Feed</h1>
        <p className="text-sm text-muted-foreground">
          Real-time intent signals across all monitored platforms
        </p>
      </div>

      <StatsBar />

      <div className="mt-6 grid gap-6 lg:grid-cols-[260px_1fr]">
        <div className="hidden lg:block">
          <FilterBar onFilterChange={setFilters} />
        </div>
        <div className="space-y-3">
          <p className="text-xs text-muted-foreground">
            {filtered.length} signal{filtered.length !== 1 ? "s" : ""} found
          </p>
          {filtered.map((signal) => (
            <SignalCard key={signal.id} signal={signal} onToggleStar={toggleStar} />
          ))}
          {filtered.length === 0 && (
            <div className="rounded-lg border border-border bg-card p-12 text-center">
              <p className="text-muted-foreground">No signals match your filters.</p>
            </div>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
}
