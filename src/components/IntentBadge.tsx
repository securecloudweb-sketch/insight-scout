import { cn } from "@/lib/utils";

interface IntentBadgeProps {
  score: number;
  size?: "sm" | "md" | "lg";
}

function getIntentLevel(score: number) {
  if (score >= 90) return { label: "Critical", className: "bg-intent-critical/15 text-intent-critical border-intent-critical/30" };
  if (score >= 75) return { label: "High", className: "bg-intent-high/15 text-intent-high border-intent-high/30" };
  if (score >= 50) return { label: "Medium", className: "bg-intent-medium/15 text-intent-medium border-intent-medium/30" };
  return { label: "Low", className: "bg-intent-low/15 text-intent-low border-intent-low/30" };
}

export function IntentBadge({ score, size = "md" }: IntentBadgeProps) {
  const { className } = getIntentLevel(score);

  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full border font-mono font-bold",
        className,
        size === "sm" && "px-2 py-0.5 text-xs",
        size === "md" && "px-2.5 py-1 text-sm",
        size === "lg" && "px-3 py-1.5 text-base"
      )}
    >
      {score}
    </span>
  );
}

export function UrgencyDot({ urgency }: { urgency: string }) {
  const colorMap: Record<string, string> = {
    Critical: "bg-intent-critical",
    High: "bg-intent-high",
    Medium: "bg-intent-medium",
    Low: "bg-intent-low",
  };
  return <span className={cn("inline-block h-2 w-2 rounded-full", colorMap[urgency] || "bg-muted")} />;
}
