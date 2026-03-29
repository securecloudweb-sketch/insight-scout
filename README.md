# Insight Scout (IntentRadar)

Insight Scout is a signal intelligence dashboard for B2B teams. It helps teams monitor social conversations, identify buying intent, prioritize outreach, and coordinate follow-up across channels.

## 1) Current Product Snapshot

### Product experience currently implemented
- **Authenticated app shell** with protected routes and email/password auth (`/auth`, protected dashboard pages).
- **Signal Feed** with sortable/filterable intent signals, modal details, star/unstar, and archive-aware filtering — all persisted to the database.
- **Reddit Ingestion Pipeline** — backend function fetches posts from target subreddits, deduplicates by URL, runs AI intent classification, and stores classified signals.
- **AI Intent Classification** — Gemini-powered edge function returns structured analysis (intent score, type, urgency, buying stage, pain points, key quotes, engagement angle) via tool-calling.
- **Signal Detail Modal** — full AI analysis view with sentiment, budget signals, company context, response templates, and one-click "Re-analyze with AI".
- **Monitoring workspace** for saved search queries (create, toggle active, delete) plus manual Reddit ingestion trigger.
- **ICP configuration** editor for industries, company size, titles, geographies, and pain vocabulary (persisted per user).
- **Analytics page** — real data from signals table: intent score distribution, signals over time, platform breakdown, top pain points, summary stats.
- **Alerts & Rules page** — persisted alert rules with configurable intent score thresholds, platform/urgency filters, and email/browser notification channels. Backend edge function evaluates rules against new signals.
- **Team, Settings pages** present as UI surfaces (currently configuration placeholders).
- **Database schema + RLS** for `signals`, `saved_queries`, `icp_config`, and `alert_rules` tables with user-scoped access control.

### Technical architecture currently implemented
- **Frontend**: Vite + React + TypeScript + Tailwind + shadcn/ui-style component system.
- **Data/auth**: Lovable Cloud integration with generated DB types and RLS.
- **Backend logic**:
  - `classify-intent` edge function — Gemini AI structured intent analysis.
  - `ingest-reddit` edge function — Reddit public JSON API → deduplication → AI classification → signal storage.
  - `check-alerts` edge function — evaluates persisted alert rules against incoming signals.
- **Testing/tooling**: Vitest, Playwright config, ESLint, and TypeScript build pipeline present.

## 2) What We Have vs. What We Need to Launch

### What we already have (strong launch foundations)
- End-to-end signal lifecycle: **ingest → classify → rank → view → act**.
- Live Reddit ingestion pipeline with deduplication and AI classification.
- Functional auth and user isolation with RLS.
- Persisted alert rules engine with configurable thresholds.
- Real analytics dashboard pulling from live database.
- Design system and navigation for multi-page product experience.

### What is still needed before launch

#### A. Data ingestion expansion
1. Additional platform connectors (Twitter/X, LinkedIn, Hacker News).
2. Scheduler/background jobs (pg_cron) to continuously collect and deduplicate posts.
3. Source normalization + enrichment so every signal has reliable metadata and URL provenance.

#### B. Intelligence quality and ranking
1. Evaluation loop for intent quality (precision/recall, false positive audit queues).
2. Confidence scoring and model/version tracking for traceability.

#### C. Operational workflows
1. Signal assignment workflows (assign to team members, track status).
2. Response templates and CRM handoff primitives.
3. Activity logs/audit trails for admin oversight.
4. Email delivery for alert notifications (currently rule-matching only).

#### D. Security, reliability, and compliance
1. Role-based access controls (admin/manager/member) beyond per-user RLS.
2. Robust secrets management and environment validation.
3. Production observability: error tracking, logs, metrics.
4. Data retention, deletion, and privacy compliance flows.

#### E. Go-to-market readiness
1. Pilot onboarding docs and in-product setup checklist.
2. Pricing/plan gating and billing integration.
3. Public-facing website + product positioning.

## 3) Launch Readiness Checklist

### Must-have for beta launch
- [x] Real signal ingestion from at least 1 channel (Reddit).
- [x] End-to-end signal lifecycle: ingest → classify → rank → view.
- [x] Persisted alert rules engine.
- [x] Analytics pulled from live DB.
- [ ] Scheduled background ingestion (pg_cron).
- [ ] Error monitoring + alerting in production.
- [ ] Security baseline review.

### Must-have for paid launch
- [ ] Billing + subscription management.
- [ ] Usage limits and plan entitlements.
- [ ] Data export/integration support (CSV/API/webhooks/CRM sync).
- [ ] Reliability targets validated under load.
- [ ] Customer support and SLA policy.

## 4) Stakeholder Briefs

Short, role-specific briefs are provided in `docs/briefs/`:
- **Investor brief**: `docs/briefs/investor-brief.md`
- **Admin brief**: `docs/briefs/admin-brief.md`
- **User brief**: `docs/briefs/user-brief.md`

## 5) Suggested Next Best Steps Forward

1. **Add scheduled ingestion** via pg_cron to continuously fetch Reddit (and future) signals.
2. **Add more platform connectors** (Twitter/X API, Hacker News).
3. **Wire alert email delivery** so matched rules send actual notifications.
4. **Add team assignment workflows** so signal value can be realized by humans.
5. **Run 3–5 design partner pilots** with weekly feedback and conversion tracking.

---

## Local Development

### Prerequisites
- Node.js 18+
- npm

### Environment variables
Create a `.env` file with:

```bash
VITE_SUPABASE_URL=your_supabase_url
VITE_SUPABASE_PUBLISHABLE_KEY=your_supabase_anon_key
```

### Install and run

```bash
npm install
npm run dev
```

### Build, lint, and test

```bash
npm run build
npm run lint
npm run test
```
