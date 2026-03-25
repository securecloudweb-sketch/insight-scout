import { useState } from "react";
import { Filter, SlidersHorizontal } from "lucide-react";
import type { Platform, UrgencyLevel, IntentType } from "@/lib/mock-data";

const platforms: Platform[] = ["twitter", "reddit", "linkedin", "hackernews", "producthunt", "github", "stackoverflow", "youtube"];
const urgencies: UrgencyLevel[] = ["Critical", "High", "Medium", "Low"];

interface FilterBarProps {
  onFilterChange?: (filters: {
    platforms: Platform[];
    minScore: number;
    urgencies: UrgencyLevel[];
  }) => void;
}

export function FilterBar({ onFilterChange }: FilterBarProps) {
  const [minScore, setMinScore] = useState(0);
  const [selectedPlatforms, setSelectedPlatforms] = useState<Platform[]>([]);
  const [selectedUrgencies, setSelectedUrgencies] = useState<UrgencyLevel[]>([]);

  const togglePlatform = (p: Platform) => {
    const next = selectedPlatforms.includes(p)
      ? selectedPlatforms.filter((x) => x !== p)
      : [...selectedPlatforms, p];
    setSelectedPlatforms(next);
    onFilterChange?.({ platforms: next, minScore, urgencies: selectedUrgencies });
  };

  const toggleUrgency = (u: UrgencyLevel) => {
    const next = selectedUrgencies.includes(u)
      ? selectedUrgencies.filter((x) => x !== u)
      : [...selectedUrgencies, u];
    setSelectedUrgencies(next);
    onFilterChange?.({ platforms: selectedPlatforms, minScore, urgencies: next });
  };

  return (
    <div className="rounded-lg border border-border bg-card p-4 space-y-4">
      <div className="flex items-center gap-2 text-sm font-medium text-foreground">
        <SlidersHorizontal className="h-4 w-4" />
        Filters
      </div>

      {/* Min Score */}
      <div>
        <label className="mb-1.5 block text-xs text-muted-foreground">
          Min Intent Score: <span className="font-mono text-foreground">{minScore}</span>
        </label>
        <input
          type="range"
          min={0}
          max={100}
          value={minScore}
          onChange={(e) => {
            const v = Number(e.target.value);
            setMinScore(v);
            onFilterChange?.({ platforms: selectedPlatforms, minScore: v, urgencies: selectedUrgencies });
          }}
          className="w-full accent-primary"
        />
      </div>

      {/* Platforms */}
      <div>
        <p className="mb-1.5 text-xs text-muted-foreground">Platforms</p>
        <div className="flex flex-wrap gap-1.5">
          {platforms.map((p) => (
            <button
              key={p}
              onClick={() => togglePlatform(p)}
              className={`rounded-md px-2 py-1 text-xs font-medium transition-colors ${
                selectedPlatforms.includes(p)
                  ? "bg-primary text-primary-foreground"
                  : "bg-secondary text-secondary-foreground hover:bg-accent"
              }`}
            >
              {p}
            </button>
          ))}
        </div>
      </div>

      {/* Urgency */}
      <div>
        <p className="mb-1.5 text-xs text-muted-foreground">Urgency</p>
        <div className="flex flex-wrap gap-1.5">
          {urgencies.map((u) => (
            <button
              key={u}
              onClick={() => toggleUrgency(u)}
              className={`rounded-md px-2 py-1 text-xs font-medium transition-colors ${
                selectedUrgencies.includes(u)
                  ? "bg-primary text-primary-foreground"
                  : "bg-secondary text-secondary-foreground hover:bg-accent"
              }`}
            >
              {u}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
