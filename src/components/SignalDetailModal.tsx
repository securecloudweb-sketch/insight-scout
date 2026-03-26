import { useState } from "react";
import { X, ExternalLink, Sparkles, Loader2, MessageSquare, Heart, Share2, Copy, Check } from "lucide-react";
import { cn } from "@/lib/utils";
import type { Signal } from "@/lib/mock-data";
import { platformNames } from "@/lib/mock-data";
import { IntentBadge, UrgencyDot } from "./IntentBadge";
import { PlatformIcon } from "./PlatformIcon";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";

const responseTemplates: Record<string, string[]> = {
  "Ready-to-Buy": [
    "Hey! I noticed you're actively looking for a solution. We built [Product] specifically for teams like yours — happy to set up a quick demo if you'd like to see how it compares.",
    "Great question! We've helped several companies in your situation cut costs by 40%+. Would love to share some case studies — want me to DM you?",
  ],
  "Pain Point": [
    "Totally feel your pain — we hear this a lot. We built [Product] to solve exactly this. Here's a quick comparison of how we stack up: [link]",
    "That's a really common challenge. We've put together a guide on solving [specific pain] — might be helpful: [link]",
  ],
  "Comparison": [
    "Great comparison question! We've actually put together a detailed breakdown of [Competitor A] vs [Competitor B] vs us: [link]. Happy to answer any specific questions.",
    "I've used several of those tools — each has its strengths. For your use case (team of X, need Y), I'd suggest looking at [Product] because [reason].",
  ],
  "Research": [
    "Interesting question! Here's what I've seen work well for teams your size: [insight]. Happy to share more detail if you're interested.",
    "We've compiled a comprehensive guide on this topic that might help with your research: [link]",
  ],
  "Recommendation Request": [
    "I'd highly recommend checking out [Product] — it's designed for exactly this use case. Here's a quick overview: [link]",
    "Based on what you're describing, [Product] could be a great fit. We offer a free trial so you can test it out: [link]",
  ],
  Question: [
    "Great question! Here's what we've found works best: [answer]. We also have a detailed guide here: [link]",
    "Happy to help with this! The short answer is [answer]. Let me know if you'd like me to go deeper on any aspect.",
  ],
};

interface SignalDetailModalProps {
  signal: Signal;
  open: boolean;
  onClose: () => void;
}

export function SignalDetailModal({ signal, open, onClose }: SignalDetailModalProps) {
  const { toast } = useToast();
  const [reanalyzing, setReanalyzing] = useState(false);
  const [analysis, setAnalysis] = useState(signal.analysis);
  const [copiedIdx, setCopiedIdx] = useState<number | null>(null);

  if (!open) return null;

  const templates = responseTemplates[analysis.intentType] ?? responseTemplates["Research"];

  const reanalyze = async () => {
    setReanalyzing(true);
    try {
      const { data, error } = await supabase.functions.invoke("classify-intent", {
        body: {
          content: signal.content,
          author_username: signal.author.username,
          author_bio: signal.author.bio,
          author_followers: signal.author.followers,
          platform: signal.platform,
          engagement: signal.engagement,
        },
      });

      if (error) throw error;
      if (data.error) {
        toast({ title: "AI Error", description: data.error, variant: "destructive" });
        return;
      }

      const a = data.analysis;
      const capitalize = (s: string) => s ? s.charAt(0).toUpperCase() + s.slice(1) : "";
      const formatType = (s: string) =>
        s.split("_").map((w: string) => w.charAt(0).toUpperCase() + w.slice(1)).join(" ").replace("To ", "-to-");

      const updated = {
        intentScore: a.intent_score ?? analysis.intentScore,
        intentType: (formatType(a.intent_type ?? "") || analysis.intentType) as Signal["analysis"]["intentType"],
        urgency: (capitalize(a.urgency ?? "") || analysis.urgency) as Signal["analysis"]["urgency"],
        buyingStage: (capitalize(a.buying_stage ?? "") || analysis.buyingStage) as Signal["analysis"]["buyingStage"],
        painPoints: a.pain_points ?? analysis.painPoints,
        timelineIndicators: a.timeline_indicators ?? analysis.timelineIndicators,
        budgetSignals: a.budget_signals ?? analysis.budgetSignals,
        companyContext: a.company_context ?? analysis.companyContext,
        icpMatchScore: a.icp_match_score ?? analysis.icpMatchScore,
        keyQuotes: a.key_quotes ?? analysis.keyQuotes,
        sentiment: (capitalize(a.sentiment ?? "") || analysis.sentiment) as Signal["analysis"]["sentiment"],
        recommendedAction: a.recommended_action ?? analysis.recommendedAction,
        engagementAngle: a.engagement_angle ?? analysis.engagementAngle,
      };

      setAnalysis(updated);

      // Persist to DB
      await supabase
        .from("signals")
        .update({
          intent_score: updated.intentScore,
          intent_type: a.intent_type as any,
          urgency: a.urgency as any,
          buying_stage: a.buying_stage as any,
          pain_points: updated.painPoints,
          timeline_indicators: updated.timelineIndicators,
          budget_signals: updated.budgetSignals ?? null,
          company_context: updated.companyContext ?? null,
          icp_match_score: updated.icpMatchScore,
          key_quotes: updated.keyQuotes,
          sentiment: a.sentiment,
          recommended_action: updated.recommendedAction,
          engagement_angle: updated.engagementAngle,
        })
        .eq("id", signal.id);

      toast({ title: "Re-analyzed", description: `New intent score: ${updated.intentScore}` });
    } catch (err: any) {
      console.error("Reanalyze error:", err);
      toast({ title: "Error", description: err.message ?? "Failed to re-analyze", variant: "destructive" });
    } finally {
      setReanalyzing(false);
    }
  };

  const copyTemplate = (text: string, idx: number) => {
    navigator.clipboard.writeText(text);
    setCopiedIdx(idx);
    setTimeout(() => setCopiedIdx(null), 2000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70" onClick={onClose}>
      <div
        className="relative mx-4 max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-lg border border-border bg-card p-6 shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Close */}
        <button onClick={onClose} className="absolute right-4 top-4 rounded-sm p-1 text-muted-foreground hover:text-foreground">
          <X className="h-4 w-4" />
        </button>

        {/* Header */}
        <div className="mb-4 flex items-start gap-3">
          <PlatformIcon platform={signal.platform} />
          <div className="flex-1">
            <p className="text-sm font-medium text-foreground">{signal.author.username}</p>
            <p className="text-xs text-muted-foreground">
              {platformNames[signal.platform]} · {signal.author.bio ?? ""}
              {signal.author.followers > 0 && ` · ${signal.author.followers.toLocaleString()} followers`}
            </p>
          </div>
          <IntentBadge score={analysis.intentScore} size="lg" />
        </div>

        {/* Content */}
        <div className="mb-4 rounded-md bg-secondary/50 p-4">
          <p className="text-sm leading-relaxed text-foreground">{signal.content}</p>
        </div>

        {/* Engagement */}
        <div className="mb-4 flex items-center gap-4 text-xs text-muted-foreground">
          <span className="flex items-center gap-1"><Heart className="h-3 w-3" /> {signal.engagement.likes}</span>
          <span className="flex items-center gap-1"><MessageSquare className="h-3 w-3" /> {signal.engagement.comments}</span>
          <span className="flex items-center gap-1"><Share2 className="h-3 w-3" /> {signal.engagement.shares}</span>
          <a href={signal.url} target="_blank" rel="noopener noreferrer" className="ml-auto flex items-center gap-1 hover:text-primary">
            View original <ExternalLink className="h-3 w-3" />
          </a>
        </div>

        {/* Re-analyze button */}
        <button
          onClick={reanalyze}
          disabled={reanalyzing}
          className="mb-5 flex w-full items-center justify-center gap-2 rounded-md bg-primary/10 px-4 py-2.5 text-sm font-medium text-primary transition-colors hover:bg-primary/20 disabled:opacity-50"
        >
          {reanalyzing ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}
          {reanalyzing ? "Analyzing with AI..." : "Re-analyze with AI"}
        </button>

        {/* Analysis Grid */}
        <div className="mb-5 grid grid-cols-2 gap-3">
          <div className="rounded-md border border-border p-3">
            <p className="mb-1 text-[10px] font-medium uppercase tracking-wider text-muted-foreground">Intent Type</p>
            <p className="text-sm font-medium text-foreground">{analysis.intentType}</p>
          </div>
          <div className="rounded-md border border-border p-3">
            <p className="mb-1 text-[10px] font-medium uppercase tracking-wider text-muted-foreground">Urgency</p>
            <p className="flex items-center gap-1.5 text-sm font-medium text-foreground">
              <UrgencyDot urgency={analysis.urgency} /> {analysis.urgency}
            </p>
          </div>
          <div className="rounded-md border border-border p-3">
            <p className="mb-1 text-[10px] font-medium uppercase tracking-wider text-muted-foreground">Buying Stage</p>
            <p className="text-sm font-medium text-foreground">{analysis.buyingStage}</p>
          </div>
          <div className="rounded-md border border-border p-3">
            <p className="mb-1 text-[10px] font-medium uppercase tracking-wider text-muted-foreground">ICP Match</p>
            <p className="text-sm font-medium text-foreground">{analysis.icpMatchScore}%</p>
          </div>
          <div className="rounded-md border border-border p-3">
            <p className="mb-1 text-[10px] font-medium uppercase tracking-wider text-muted-foreground">Sentiment</p>
            <p className="text-sm font-medium text-foreground">{analysis.sentiment}</p>
          </div>
          <div className="rounded-md border border-border p-3">
            <p className="mb-1 text-[10px] font-medium uppercase tracking-wider text-muted-foreground">Budget Signals</p>
            <p className="text-sm font-medium text-foreground">{analysis.budgetSignals || "None detected"}</p>
          </div>
        </div>

        {/* Pain Points */}
        {analysis.painPoints.length > 0 && (
          <div className="mb-5">
            <p className="mb-2 text-[10px] font-medium uppercase tracking-wider text-muted-foreground">Pain Points</p>
            <div className="flex flex-wrap gap-1.5">
              {analysis.painPoints.map((p) => (
                <span key={p} className="rounded-md bg-destructive/10 px-2 py-1 text-xs text-destructive">{p}</span>
              ))}
            </div>
          </div>
        )}

        {/* Key Quotes */}
        {analysis.keyQuotes.length > 0 && (
          <div className="mb-5">
            <p className="mb-2 text-[10px] font-medium uppercase tracking-wider text-muted-foreground">Key Quotes</p>
            <div className="space-y-1.5">
              {analysis.keyQuotes.map((q, i) => (
                <blockquote key={i} className="border-l-2 border-primary/40 pl-3 text-sm italic text-foreground/80">
                  "{q}"
                </blockquote>
              ))}
            </div>
          </div>
        )}

        {/* Timeline Indicators */}
        {analysis.timelineIndicators.length > 0 && (
          <div className="mb-5">
            <p className="mb-2 text-[10px] font-medium uppercase tracking-wider text-muted-foreground">Timeline Indicators</p>
            <div className="flex flex-wrap gap-1.5">
              {analysis.timelineIndicators.map((t) => (
                <span key={t} className="rounded-md bg-intent-medium/10 px-2 py-1 text-xs text-intent-medium">{t}</span>
              ))}
            </div>
          </div>
        )}

        {/* AI Recommendation */}
        <div className="mb-5 rounded-md bg-primary/5 p-4">
          <p className="mb-1 text-[10px] font-medium uppercase tracking-wider text-primary">AI Recommendation</p>
          <p className="mb-2 text-sm font-medium text-foreground">{analysis.recommendedAction}</p>
          <p className="text-xs text-foreground/70">{analysis.engagementAngle}</p>
        </div>

        {/* Company Context */}
        {analysis.companyContext && (
          <div className="mb-5 rounded-md border border-border p-4">
            <p className="mb-1 text-[10px] font-medium uppercase tracking-wider text-muted-foreground">Company Context</p>
            <p className="text-sm text-foreground/80">{analysis.companyContext}</p>
          </div>
        )}

        {/* Response Templates */}
        <div>
          <p className="mb-2 text-[10px] font-medium uppercase tracking-wider text-muted-foreground">Response Templates</p>
          <div className="space-y-2">
            {templates.map((tmpl, idx) => (
              <div key={idx} className="group relative rounded-md border border-border bg-secondary/30 p-3">
                <p className="pr-8 text-xs leading-relaxed text-foreground/80">{tmpl}</p>
                <button
                  onClick={() => copyTemplate(tmpl, idx)}
                  className="absolute right-2 top-2 rounded p-1 text-muted-foreground opacity-0 transition-opacity group-hover:opacity-100 hover:text-foreground"
                >
                  {copiedIdx === idx ? <Check className="h-3.5 w-3.5 text-primary" /> : <Copy className="h-3.5 w-3.5" />}
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
