import { Star, ExternalLink, MessageSquare, Heart, Share2 } from "lucide-react";
import { cn } from "@/lib/utils";
import type { Signal } from "@/lib/mock-data";
import { platformNames } from "@/lib/mock-data";
import { IntentBadge, UrgencyDot } from "./IntentBadge";
import { PlatformIcon } from "./PlatformIcon";

function timeAgo(ts: string) {
  const diff = Date.now() - new Date(ts).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  return `${Math.floor(hrs / 24)}d ago`;
}

export function SignalCard({
  signal,
  onToggleStar,
  onClick,
}: {
  signal: Signal;
  onToggleStar?: (id: string) => void;
  onClick?: () => void;
}) {
  const { analysis } = signal;

  return (
    <article
      className="group relative cursor-pointer rounded-lg border border-border bg-card p-4 transition-colors hover:border-primary/30 hover:bg-accent/30"
      onClick={onClick}
    >
      {/* Header */}
      <div className="mb-3 flex items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          <PlatformIcon platform={signal.platform} />
          <div>
            <p className="text-sm font-medium text-foreground">{signal.author.username}</p>
            <p className="text-xs text-muted-foreground">
              {platformNames[signal.platform]} · {timeAgo(signal.timestamp)}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <IntentBadge score={analysis.intentScore} />
          <button
            onClick={(e) => { e.stopPropagation(); onToggleStar?.(signal.id); }}
            className="text-muted-foreground transition-colors hover:text-intent-medium"
          >
            <Star className={cn("h-4 w-4", signal.starred && "fill-intent-medium text-intent-medium")} />
          </button>
        </div>
      </div>

      {/* Content */}
      <p className="mb-3 text-sm leading-relaxed text-foreground/90 line-clamp-3">
        {signal.content}
      </p>

      {/* Analysis tags */}
      <div className="mb-3 flex flex-wrap gap-1.5">
        <span className="inline-flex items-center gap-1 rounded-md bg-secondary px-2 py-0.5 text-xs text-secondary-foreground">
          <UrgencyDot urgency={analysis.urgency} />
          {analysis.urgency}
        </span>
        <span className="rounded-md bg-secondary px-2 py-0.5 text-xs text-secondary-foreground">
          {analysis.intentType}
        </span>
        <span className="rounded-md bg-secondary px-2 py-0.5 text-xs text-secondary-foreground">
          {analysis.buyingStage}
        </span>
        {analysis.budgetSignals && (
          <span className="rounded-md bg-primary/10 px-2 py-0.5 text-xs text-primary">
            💰 {analysis.budgetSignals}
          </span>
        )}
      </div>

      {/* Pain points */}
      {analysis.painPoints.length > 0 && (
        <div className="mb-3">
          <p className="mb-1 text-[10px] font-medium uppercase tracking-wider text-muted-foreground">
            Pain Points
          </p>
          <div className="flex flex-wrap gap-1">
            {analysis.painPoints.map((p) => (
              <span key={p} className="rounded bg-destructive/10 px-1.5 py-0.5 text-[11px] text-destructive">
                {p}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* AI recommendation */}
      <div className="mb-3 rounded-md bg-primary/5 px-3 py-2">
        <p className="text-[10px] font-medium uppercase tracking-wider text-primary mb-1">AI Recommendation</p>
        <p className="text-xs text-foreground/80">{analysis.engagementAngle}</p>
      </div>

      {/* Footer */}
      <div className="flex items-center justify-between text-muted-foreground">
        <div className="flex items-center gap-3 text-xs">
          <span className="flex items-center gap-1"><Heart className="h-3 w-3" /> {signal.engagement.likes}</span>
          <span className="flex items-center gap-1"><MessageSquare className="h-3 w-3" /> {signal.engagement.comments}</span>
          <span className="flex items-center gap-1"><Share2 className="h-3 w-3" /> {signal.engagement.shares}</span>
        </div>
        <a
          href={signal.url}
          target="_blank"
          rel="noopener noreferrer"
          onClick={(e) => e.stopPropagation()}
          className="flex items-center gap-1 text-xs transition-colors hover:text-primary"
        >
          View <ExternalLink className="h-3 w-3" />
        </a>
      </div>
    </article>
  );
}
