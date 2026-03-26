# Insight Scout (IntentRadar)

Insight Scout is a signal intelligence dashboard for B2B teams. It helps teams monitor social conversations, identify buying intent, prioritize outreach, and coordinate follow-up across channels.

## 1) Current Product Snapshot

### Product experience currently implemented
- **Authenticated app shell** with protected routes and Supabase email/password auth (`/auth`, protected dashboard pages).  
- **Signal Feed** with sortable/filterable intent signals, modal details, star/unstar, and archive-aware filtering.  
- **Monitoring workspace** for saved search queries (create, toggle active, delete) backed by Supabase.  
- **ICP configuration** editor for industries, company size, titles, geographies, and pain vocabulary (persisted per user).  
- **Analytics page** with trend and distribution charts (currently powered by mock analytics data).  
- **Alerts, Team, Settings pages** present and usable as UI surfaces, but currently mostly static configuration placeholders.  
- **Supabase schema + RLS** for `signals`, `saved_queries`, and `icp_config` tables with user-scoped access control.

### Technical architecture currently implemented
- **Frontend**: Vite + React + TypeScript + Tailwind + shadcn/ui-style component system.
- **Data/auth**: Supabase client integration with generated DB types.
- **Backend logic**: Supabase Edge Function `classify-intent` that calls Lovable AI Gateway and returns structured intent analysis.
- **Testing/tooling**: Vitest, Playwright config, ESLint, and TypeScript build pipeline present.

## 2) What We Have vs. What We Need to Launch

### What we already have (strong launch foundations)
- Core workflow skeleton from **signal intake to human triage**.
- Functional auth and user isolation with RLS.
- Data model suitable for first production pilots.
- Design system and navigation for multi-page product experience.
- AI intent-classification endpoint contract and schema.

### What is still needed before launch

#### A. Data ingestion and freshness
1. **Real ingestion pipelines** from target platforms (X, Reddit, LinkedIn, etc.).
2. **Scheduler/background jobs** to continuously collect and deduplicate posts.
3. **Source normalization + enrichment** so every signal has reliable metadata and URL provenance.

#### B. Intelligence quality and ranking
1. Replace seeded/mock signal fallback with production-safe empty/loading states.
2. Connect the `classify-intent` edge function into ingestion or post-processing workflows.
3. Add evaluation loop for intent quality (precision/recall, false positive audit queues).
4. Add confidence scoring and model/version tracking for traceability.

#### C. Operational workflows
1. Make Alerts, Team, and Settings fully persisted and integrated (not static-only).
2. Add assignment workflows, response templates, and CRM handoff primitives.
3. Add activity logs/audit trails for admin oversight.

#### D. Security, reliability, and compliance
1. Add role-based access controls (admin/manager/member) beyond per-user RLS.
2. Add robust secrets management and environment validation (build-time + runtime checks).
3. Add production observability: error tracking, logs, metrics, uptime/latency SLOs.
4. Define data retention, deletion, and privacy compliance flows (SOC2/GDPR posture planning).

#### E. Go-to-market readiness
1. Pilot onboarding docs and in-product setup checklist.
2. Pricing/plan gating and billing integration.
3. Public-facing website + product positioning and success metrics instrumentation.

## 3) Launch Readiness Checklist

### Must-have for beta launch (next 4–8 weeks)
- [ ] Real signal ingestion from at least 2 channels.
- [ ] End-to-end signal lifecycle: ingest → classify → rank → assign → resolve.
- [ ] Persisted alerts and team assignment workflows.
- [ ] Error monitoring + alerting in production.
- [ ] Basic analytics pulled from live DB (not mock-only).
- [ ] Security baseline review and incident response runbook.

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

1. **Ship a production ingestion MVP first** (2 channels + dedupe + classification).
2. **Instrument quality metrics** for intent scoring before scaling channels.
3. **Make team/alerts operational** so signal value can be realized by humans quickly.
4. **Run 3–5 design partner pilots** with weekly feedback and conversion tracking.
5. **Harden for scale/security** once pilot retention and response outcomes validate value.

---

## Local Development

### Prerequisites
- Node.js 18+
- npm
- Supabase project (for auth + data)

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
