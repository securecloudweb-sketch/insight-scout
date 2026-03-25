import { cn } from "@/lib/utils";
import type { Platform } from "@/lib/mock-data";

const platformColors: Record<Platform, string> = {
  twitter: "text-platform-twitter",
  reddit: "text-platform-reddit",
  linkedin: "text-platform-linkedin",
  hackernews: "text-platform-hackernews",
  producthunt: "text-platform-producthunt",
  github: "text-platform-github",
  stackoverflow: "text-platform-stackoverflow",
  youtube: "text-platform-youtube",
};

const platformLabels: Record<Platform, string> = {
  twitter: "𝕏",
  reddit: "r/",
  linkedin: "in",
  hackernews: "Y",
  producthunt: "PH",
  github: "GH",
  stackoverflow: "SO",
  youtube: "YT",
};

export function PlatformIcon({ platform, size = "md" }: { platform: Platform; size?: "sm" | "md" }) {
  return (
    <span
      className={cn(
        "inline-flex items-center justify-center rounded-md bg-secondary font-bold",
        platformColors[platform],
        size === "sm" ? "h-6 w-6 text-[10px]" : "h-8 w-8 text-xs"
      )}
    >
      {platformLabels[platform]}
    </span>
  );
}
