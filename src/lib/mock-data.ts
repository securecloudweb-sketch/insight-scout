export type IntentType = "Research" | "Comparison" | "Pain Point" | "Ready-to-Buy" | "Question" | "Recommendation Request";
export type UrgencyLevel = "Low" | "Medium" | "High" | "Critical";
export type BuyingStage = "Awareness" | "Consideration" | "Decision";
export type Platform = "twitter" | "reddit" | "linkedin" | "hackernews" | "producthunt" | "github" | "stackoverflow" | "youtube";

export interface Signal {
  id: string;
  platform: Platform;
  author: {
    username: string;
    avatar?: string;
    followers: number;
    bio?: string;
  };
  content: string;
  url: string;
  timestamp: string;
  engagement: { likes: number; comments: number; shares: number };
  analysis: {
    intentScore: number;
    intentType: IntentType;
    urgency: UrgencyLevel;
    buyingStage: BuyingStage;
    painPoints: string[];
    timelineIndicators: string[];
    budgetSignals?: string;
    companyContext?: string;
    icpMatchScore: number;
    keyQuotes: string[];
    recommendedAction: string;
    engagementAngle: string;
    sentiment: "Positive" | "Neutral" | "Negative" | "Frustrated";
  };
  starred: boolean;
  archived: boolean;
  assignedTo?: string;
}

export const mockSignals: Signal[] = [
  {
    id: "1",
    platform: "twitter",
    author: { username: "@sarah_techcto", followers: 12400, bio: "CTO at ScaleUp Inc. | B2B SaaS" },
    content: "We've been using Salesforce for 3 years but the costs are killing us. Looking for a more affordable CRM that handles enterprise workflows. Anyone have recommendations? Budget is ~$50k/year for 200 seats.",
    url: "https://twitter.com/sarah_techcto/status/123",
    timestamp: "2026-03-25T08:30:00Z",
    engagement: { likes: 47, comments: 23, shares: 8 },
    analysis: {
      intentScore: 94,
      intentType: "Ready-to-Buy",
      urgency: "High",
      buyingStage: "Decision",
      painPoints: ["High costs", "Enterprise workflow needs", "Scalability"],
      timelineIndicators: ["Active search now"],
      budgetSignals: "$50k/year for 200 seats",
      companyContext: "ScaleUp Inc., B2B SaaS, CTO-level decision maker",
      icpMatchScore: 92,
      keyQuotes: ["costs are killing us", "Looking for a more affordable CRM"],
      recommendedAction: "Engage immediately with ROI comparison",
      engagementAngle: "Share pricing calculator and migration guide",
      sentiment: "Frustrated",
    },
    starred: true,
    archived: false,
  },
  {
    id: "2",
    platform: "reddit",
    author: { username: "dev_marketer", followers: 890 },
    content: "Has anyone tried switching from HubSpot to something lighter? We're a 15-person startup and HubSpot feels like overkill. Need basic CRM + email automation. Currently paying $800/mo which seems insane for our size.",
    url: "https://reddit.com/r/startups/comments/abc",
    timestamp: "2026-03-25T07:15:00Z",
    engagement: { likes: 156, comments: 42, shares: 0 },
    analysis: {
      intentScore: 88,
      intentType: "Comparison",
      urgency: "Medium",
      buyingStage: "Consideration",
      painPoints: ["Overpaying for features", "Tool too complex", "Need simplicity"],
      timelineIndicators: ["Currently evaluating"],
      budgetSignals: "Currently paying $800/mo, seeking reduction",
      companyContext: "15-person startup",
      icpMatchScore: 78,
      keyQuotes: ["HubSpot feels like overkill", "$800/mo which seems insane"],
      recommendedAction: "Share comparison post highlighting simplicity",
      engagementAngle: "Empathize with over-tooling, suggest lightweight alternative",
      sentiment: "Frustrated",
    },
    starred: false,
    archived: false,
  },
  {
    id: "3",
    platform: "linkedin",
    author: { username: "James Morrison", followers: 5200, bio: "VP Sales @ TechCorp" },
    content: "Just wrapped up our Q1 review. Our sales team is spending 40% of their time on data entry instead of selling. We need to automate our pipeline management ASAP. Any suggestions for AI-powered sales tools?",
    url: "https://linkedin.com/posts/jamesmorrison/123",
    timestamp: "2026-03-25T09:00:00Z",
    engagement: { likes: 89, comments: 31, shares: 12 },
    analysis: {
      intentScore: 91,
      intentType: "Pain Point",
      urgency: "High",
      buyingStage: "Consideration",
      painPoints: ["Time wasted on data entry", "Low sales productivity", "Manual pipeline management"],
      timelineIndicators: ["ASAP", "Just wrapped Q1 review"],
      companyContext: "TechCorp, VP Sales, enterprise",
      icpMatchScore: 85,
      keyQuotes: ["40% of their time on data entry", "automate our pipeline management ASAP"],
      recommendedAction: "Engage with automation ROI data",
      engagementAngle: "Share case study of similar company reducing data entry by 80%",
      sentiment: "Frustrated",
    },
    starred: true,
    archived: false,
  },
  {
    id: "4",
    platform: "hackernews",
    author: { username: "pgfan2024", followers: 340 },
    content: "Ask HN: What project management tool do you use for a remote team of 50? We've outgrown Trello and need something with better reporting and resource allocation. Considering Asana, Monday, or Linear.",
    url: "https://news.ycombinator.com/item?id=456",
    timestamp: "2026-03-25T06:45:00Z",
    engagement: { likes: 67, comments: 89, shares: 0 },
    analysis: {
      intentScore: 72,
      intentType: "Research",
      urgency: "Medium",
      buyingStage: "Awareness",
      painPoints: ["Outgrown current tool", "Need better reporting", "Resource allocation"],
      timelineIndicators: ["Active research phase"],
      companyContext: "Remote team of 50",
      icpMatchScore: 65,
      keyQuotes: ["outgrown Trello", "better reporting and resource allocation"],
      recommendedAction: "Monitor and engage if they mention your category",
      engagementAngle: "Provide thoughtful comparison of mentioned tools",
      sentiment: "Neutral",
    },
    starred: false,
    archived: false,
  },
  {
    id: "5",
    platform: "stackoverflow",
    author: { username: "backend_dev99", followers: 120 },
    content: "How do you handle webhook management at scale? We're processing 10M+ events/day and our current solution with AWS SQS is becoming a maintenance nightmare. Looking for a managed service that handles retries, logging, and monitoring out of the box.",
    url: "https://stackoverflow.com/questions/789",
    timestamp: "2026-03-25T05:30:00Z",
    engagement: { likes: 34, comments: 15, shares: 0 },
    analysis: {
      intentScore: 81,
      intentType: "Pain Point",
      urgency: "Medium",
      buyingStage: "Consideration",
      painPoints: ["Maintenance overhead", "Scale challenges", "Need managed solution"],
      timelineIndicators: ["Currently experiencing pain"],
      companyContext: "High-scale infrastructure, 10M+ events/day",
      icpMatchScore: 70,
      keyQuotes: ["maintenance nightmare", "managed service"],
      recommendedAction: "Engage with technical solution",
      engagementAngle: "Offer technical comparison with their current stack",
      sentiment: "Negative",
    },
    starred: false,
    archived: false,
  },
  {
    id: "6",
    platform: "producthunt",
    author: { username: "launch_hunter", followers: 2100 },
    content: "Love the concept but the pricing is steep for early-stage startups. Are there alternatives that offer similar AI analytics but at a more accessible price point? We're bootstrapped and need to watch every dollar.",
    url: "https://producthunt.com/posts/xyz/comments",
    timestamp: "2026-03-24T22:00:00Z",
    engagement: { likes: 18, comments: 7, shares: 2 },
    analysis: {
      intentScore: 68,
      intentType: "Recommendation Request",
      urgency: "Low",
      buyingStage: "Awareness",
      painPoints: ["Pricing concerns", "Bootstrap budget constraints"],
      timelineIndicators: [],
      budgetSignals: "Bootstrapped, price-sensitive",
      companyContext: "Early-stage startup, bootstrapped",
      icpMatchScore: 55,
      keyQuotes: ["pricing is steep", "watch every dollar"],
      recommendedAction: "Monitor — may convert with right pricing offer",
      engagementAngle: "Highlight startup-friendly pricing tier",
      sentiment: "Neutral",
    },
    starred: false,
    archived: false,
  },
  {
    id: "7",
    platform: "github",
    author: { username: "oss-contributor", followers: 3400 },
    content: "Opening this issue to discuss integrating with a proper observability platform. Our custom logging is not scaling. We need distributed tracing, metrics aggregation, and alerting. Considering Datadog, Grafana Cloud, or New Relic.",
    url: "https://github.com/org/repo/issues/234",
    timestamp: "2026-03-25T04:00:00Z",
    engagement: { likes: 22, comments: 18, shares: 0 },
    analysis: {
      intentScore: 76,
      intentType: "Comparison",
      urgency: "Medium",
      buyingStage: "Consideration",
      painPoints: ["Custom logging not scaling", "Need observability platform"],
      timelineIndicators: ["Planning phase"],
      companyContext: "Engineering team evaluating tools",
      icpMatchScore: 72,
      keyQuotes: ["custom logging is not scaling", "distributed tracing, metrics aggregation"],
      recommendedAction: "Engage with technical differentiation",
      engagementAngle: "Compare ease of setup vs listed alternatives",
      sentiment: "Neutral",
    },
    starred: false,
    archived: false,
  },
  {
    id: "8",
    platform: "youtube",
    author: { username: "TechReviewerMike", followers: 45000 },
    content: "After testing 12 email marketing platforms for 3 months, I have to say most of them are overpriced garbage. The ONLY one that actually delivered ROI for my e-commerce store was... still searching honestly. Drop your recommendations below!",
    url: "https://youtube.com/watch?v=abc123",
    timestamp: "2026-03-24T18:00:00Z",
    engagement: { likes: 892, comments: 234, shares: 67 },
    analysis: {
      intentScore: 85,
      intentType: "Recommendation Request",
      urgency: "High",
      buyingStage: "Decision",
      painPoints: ["Overpriced tools", "Low ROI", "E-commerce specific needs"],
      timelineIndicators: ["3 months of testing", "Active search"],
      companyContext: "E-commerce, high-influence reviewer",
      icpMatchScore: 80,
      keyQuotes: ["overpriced garbage", "actually delivered ROI"],
      recommendedAction: "Engage immediately — high-influence opportunity",
      engagementAngle: "Offer free trial with e-commerce case study",
      sentiment: "Frustrated",
    },
    starred: true,
    archived: false,
  },
];

export const platformNames: Record<Platform, string> = {
  twitter: "Twitter/X",
  reddit: "Reddit",
  linkedin: "LinkedIn",
  hackernews: "Hacker News",
  producthunt: "Product Hunt",
  github: "GitHub",
  stackoverflow: "Stack Overflow",
  youtube: "YouTube",
};

export const analyticsData = {
  signalsOverTime: [
    { date: "Mar 19", signals: 23, highIntent: 8 },
    { date: "Mar 20", signals: 31, highIntent: 12 },
    { date: "Mar 21", signals: 28, highIntent: 9 },
    { date: "Mar 22", signals: 45, highIntent: 18 },
    { date: "Mar 23", signals: 38, highIntent: 14 },
    { date: "Mar 24", signals: 52, highIntent: 22 },
    { date: "Mar 25", signals: 41, highIntent: 16 },
  ],
  platformBreakdown: [
    { platform: "Twitter/X", signals: 89, percentage: 32 },
    { platform: "Reddit", signals: 67, percentage: 24 },
    { platform: "LinkedIn", signals: 45, percentage: 16 },
    { platform: "Hacker News", signals: 31, percentage: 11 },
    { platform: "GitHub", signals: 22, percentage: 8 },
    { platform: "Stack Overflow", signals: 15, percentage: 5 },
    { platform: "Others", signals: 11, percentage: 4 },
  ],
  intentDistribution: [
    { type: "Pain Point", count: 78 },
    { type: "Comparison", count: 56 },
    { type: "Ready-to-Buy", count: 34 },
    { type: "Research", count: 45 },
    { type: "Recommendation", count: 42 },
    { type: "Question", count: 25 },
  ],
};
