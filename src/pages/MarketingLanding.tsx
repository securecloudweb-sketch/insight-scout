import { Link } from "react-router-dom";
import { ArrowRight, BellRing, LineChart, Rocket, ShieldCheck, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useAuth } from "@/contexts/AuthContext";

const features = [
  {
    title: "Live Buyer Intent Feed",
    description: "Aggregate real-time conversations from social and community channels to reveal in-market accounts.",
    icon: Sparkles,
  },
  {
    title: "Priority Scoring",
    description: "AI scores urgency and buying stage so reps focus on the signals that are most likely to convert.",
    icon: LineChart,
  },
  {
    title: "Instant Team Alerts",
    description: "Route high-intent opportunities to the right teammate with instant notifications and ownership rules.",
    icon: BellRing,
  },
  {
    title: "Enterprise-Ready",
    description: "Built with secure authentication and data controls for modern revenue teams.",
    icon: ShieldCheck,
  },
];

const metrics = [
  { label: "Pipeline Influenced", value: "$9.8M+" },
  { label: "Signals Processed Weekly", value: "2.4M" },
  { label: "Faster Lead Response", value: "63%" },
];

export default function MarketingLanding() {
  const { user } = useAuth();

  return (
    <div className="min-h-screen bg-background text-foreground">
      <header className="border-b border-border/70 bg-background/80 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="mx-auto flex w-full max-w-6xl items-center justify-between px-6 py-4">
          <div className="flex items-center gap-2 text-lg font-semibold">
            <Rocket className="h-5 w-5 text-primary" />
            Insight Scout
          </div>
          <div className="flex items-center gap-3">
            {user ? (
              <Button asChild variant="outline" size="sm">
                <Link to="/app">Go to dashboard</Link>
              </Button>
            ) : (
              <Button asChild variant="outline" size="sm">
                <Link to="/auth">Sign in</Link>
              </Button>
            )}
            <Button asChild size="sm">
              <Link to={user ? "/app" : "/auth"}>Get started</Link>
            </Button>
          </div>
        </div>
      </header>

      <main>
        <section className="mx-auto grid w-full max-w-6xl gap-10 px-6 py-20 lg:grid-cols-[1.1fr_0.9fr] lg:items-center">
          <div className="space-y-6">
            <Badge variant="secondary" className="text-xs uppercase tracking-wide">
              Revenue Intelligence Platform
            </Badge>
            <h1 className="text-4xl font-bold leading-tight tracking-tight sm:text-5xl">
              Turn buyer conversations into pipeline before your competitors see them.
            </h1>
            <p className="max-w-xl text-lg text-muted-foreground">
              Insight Scout helps GTM teams discover, qualify, and engage high-intent prospects across every digital channel in one unified workspace.
            </p>
            <div className="flex flex-wrap gap-3">
              <Button asChild size="lg">
                <Link to={user ? "/app" : "/auth"}>
                  Start free
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>
              <Button asChild size="lg" variant="outline">
                <Link to={user ? "/analytics" : "/auth"}>View demo dashboard</Link>
              </Button>
            </div>
          </div>

          <Card className="border-primary/20 bg-gradient-to-br from-primary/10 via-card to-card shadow-xl">
            <CardContent className="space-y-6 p-8">
              <p className="text-sm font-medium text-muted-foreground">Trusted by high-velocity sales teams</p>
              <div className="grid gap-4 sm:grid-cols-3">
                {metrics.map((metric) => (
                  <div key={metric.label} className="rounded-lg border border-border/70 bg-background/80 p-4">
                    <p className="text-2xl font-bold">{metric.value}</p>
                    <p className="mt-1 text-xs text-muted-foreground">{metric.label}</p>
                  </div>
                ))}
              </div>
              <p className="text-sm text-muted-foreground">
                "Insight Scout gave our team immediate visibility into hidden demand. We now act on buying signals in minutes, not days."
              </p>
            </CardContent>
          </Card>
        </section>

        <section className="mx-auto w-full max-w-6xl px-6 pb-20">
          <div className="mb-8 flex items-end justify-between gap-4">
            <div>
              <h2 className="text-3xl font-semibold tracking-tight">Everything you need to capture intent</h2>
              <p className="mt-2 text-muted-foreground">From monitoring to outreach orchestration, designed for modern B2B teams.</p>
            </div>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            {features.map((feature) => (
              <Card key={feature.title} className="h-full border-border/70">
                <CardContent className="p-6">
                  <feature.icon className="mb-4 h-5 w-5 text-primary" />
                  <h3 className="text-lg font-semibold">{feature.title}</h3>
                  <p className="mt-2 text-sm text-muted-foreground">{feature.description}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </section>
      </main>
    </div>
  );
}
