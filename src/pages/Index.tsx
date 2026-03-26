import { useState, useMemo, useEffect } from "react";
import { DashboardLayout } from "@/components/DashboardLayout";
import { StatsBar } from "@/components/StatsBar";
import { SignalCard } from "@/components/SignalCard";
import { SignalDetailModal } from "@/components/SignalDetailModal";
import { FilterBar } from "@/components/FilterBar";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/hooks/use-toast";
import { mockSignals, type Platform, type UrgencyLevel, type Signal } from "@/lib/mock-data";
import { Loader2 } from "lucide-react";
import type { Tables } from "@/integrations/supabase/types";

function dbSignalToSignal(row: Tables<"signals">): Signal {
  return {
    id: row.id,
    platform: row.platform as Platform,
    author: {
      username: row.author_username,
      avatar: row.author_avatar ?? undefined,
      followers: row.author_followers ?? 0,
      bio: row.author_bio ?? undefined,
    },
    content: row.content,
    url: row.url ?? "",
    timestamp: row.timestamp,
    engagement: {
      likes: row.engagement_likes ?? 0,
      comments: row.engagement_comments ?? 0,
      shares: row.engagement_shares ?? 0,
    },
    analysis: {
      intentScore: row.intent_score ?? 0,
      intentType: (row.intent_type?.replace("_", " ").replace(/\b\w/g, (c) => c.toUpperCase()) ?? "Research") as Signal["analysis"]["intentType"],
      urgency: (row.urgency?.charAt(0).toUpperCase() + (row.urgency?.slice(1) ?? "")) as UrgencyLevel,
      buyingStage: (row.buying_stage?.charAt(0).toUpperCase() + (row.buying_stage?.slice(1) ?? "")) as Signal["analysis"]["buyingStage"],
      painPoints: row.pain_points ?? [],
      timelineIndicators: row.timeline_indicators ?? [],
      budgetSignals: row.budget_signals ?? undefined,
      companyContext: row.company_context ?? undefined,
      icpMatchScore: row.icp_match_score ?? 0,
      keyQuotes: row.key_quotes ?? [],
      recommendedAction: row.recommended_action ?? "Monitor",
      engagementAngle: row.engagement_angle ?? "",
      sentiment: (row.sentiment?.charAt(0).toUpperCase() + (row.sentiment?.slice(1) ?? "Neutral")) as Signal["analysis"]["sentiment"],
    },
    starred: row.starred ?? false,
    archived: row.archived ?? false,
    assignedTo: row.assigned_to ?? undefined,
  };
}

export default function Index() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [signals, setSignals] = useState<Signal[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedSignal, setSelectedSignal] = useState<Signal | null>(null);
  const [filters, setFilters] = useState<{
    platforms: Platform[];
    minScore: number;
    urgencies: UrgencyLevel[];
  }>({ platforms: [], minScore: 0, urgencies: [] });

  useEffect(() => {
    async function fetchSignals() {
      if (!user) return;
      setLoading(true);
      const { data, error } = await supabase
        .from("signals")
        .select("*")
        .order("intent_score", { ascending: false });

      if (error) {
        console.error("Error fetching signals:", error);
        // Fallback to mock data if no signals in DB
        setSignals(mockSignals);
      } else if (data.length === 0) {
        // Seed mock data into DB for first-time users
        await seedMockData();
      } else {
        setSignals(data.map(dbSignalToSignal));
      }
      setLoading(false);
    }

    async function seedMockData() {
      const rows = mockSignals.map((s) => ({
        user_id: user!.id,
        platform: s.platform as any,
        author_username: s.author.username,
        author_avatar: s.author.avatar ?? null,
        author_bio: s.author.bio ?? null,
        author_followers: s.author.followers,
        content: s.content,
        url: s.url,
        timestamp: s.timestamp,
        engagement_likes: s.engagement.likes,
        engagement_comments: s.engagement.comments,
        engagement_shares: s.engagement.shares,
        intent_score: s.analysis.intentScore,
        intent_type: s.analysis.intentType.toLowerCase().replace(/ /g, "_").replace("-", "_") as any,
        urgency: s.analysis.urgency.toLowerCase() as any,
        buying_stage: s.analysis.buyingStage.toLowerCase() as any,
        pain_points: s.analysis.painPoints,
        timeline_indicators: s.analysis.timelineIndicators,
        budget_signals: s.analysis.budgetSignals ?? null,
        company_context: s.analysis.companyContext ?? null,
        icp_match_score: s.analysis.icpMatchScore,
        key_quotes: s.analysis.keyQuotes,
        recommended_action: s.analysis.recommendedAction,
        engagement_angle: s.analysis.engagementAngle,
        sentiment: s.analysis.sentiment.toLowerCase(),
        starred: s.starred,
        archived: s.archived,
      }));

      const { error } = await supabase.from("signals").insert(rows);
      if (error) {
        console.error("Error seeding signals:", error);
        setSignals(mockSignals);
        return;
      }

      // Re-fetch after seeding
      const { data } = await supabase
        .from("signals")
        .select("*")
        .order("intent_score", { ascending: false });
      if (data) setSignals(data.map(dbSignalToSignal));
    }

    fetchSignals();
  }, [user]);

  const filtered = useMemo(() => {
    return signals
      .filter((s) => !s.archived)
      .filter((s) => s.analysis.intentScore >= filters.minScore)
      .filter((s) => filters.platforms.length === 0 || filters.platforms.includes(s.platform))
      .filter((s) => filters.urgencies.length === 0 || filters.urgencies.includes(s.analysis.urgency))
      .sort((a, b) => b.analysis.intentScore - a.analysis.intentScore);
  }, [signals, filters]);

  const toggleStar = async (id: string) => {
    const signal = signals.find((s) => s.id === id);
    if (!signal) return;

    setSignals((prev) =>
      prev.map((s) => (s.id === id ? { ...s, starred: !s.starred } : s))
    );

    const { error } = await supabase
      .from("signals")
      .update({ starred: !signal.starred })
      .eq("id", id);

    if (error) {
      toast({ title: "Error", description: "Failed to update star", variant: "destructive" });
      setSignals((prev) =>
        prev.map((s) => (s.id === id ? { ...s, starred: signal.starred } : s))
      );
    }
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
          {loading ? (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
            </div>
          ) : (
            <>
              <p className="text-xs text-muted-foreground">
                {filtered.length} signal{filtered.length !== 1 ? "s" : ""} found
              </p>
              {filtered.map((signal) => (
                <SignalCard
                  key={signal.id}
                  signal={signal}
                  onToggleStar={toggleStar}
                  onClick={() => setSelectedSignal(signal)}
                />
              ))}
              {filtered.length === 0 && (
                <div className="rounded-lg border border-border bg-card p-12 text-center">
                  <p className="text-muted-foreground">No signals match your filters.</p>
                </div>
              )}
            </>
          )}
        </div>
      </div>

      {selectedSignal && (
        <SignalDetailModal
          signal={selectedSignal}
          open={!!selectedSignal}
          onClose={() => setSelectedSignal(null)}
        />
      )}
    </DashboardLayout>
  );
}
