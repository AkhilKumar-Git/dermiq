---
name: Stylist App Build
overview: "Build a production-ready, web-based Personal Stylist + Dermat app (Clean Science theme) with two portals: a self-service Consumer app and a Professional dashboard for salons, dermats, and surgeons. Built on Next.js 14, Supabase, and OpenAI."
todos:
  - id: scaffold
    content: Scaffold Next.js 14 project with Tailwind, shadcn/ui, Supabase, and environment config
    status: pending
  - id: auth
    content: Implement Supabase Auth with email/password + Google OAuth and role selection on signup
    status: pending
  - id: db-schema
    content: Create all Supabase Postgres tables with RLS policies
    status: pending
  - id: facial-analysis
    content: "Build facial analysis page: photo upload, OpenAI Vision API call, results card UI"
    status: pending
  - id: chatbot
    content: Build AI stylist chatbot with persistent threads and streaming responses
    status: pending
  - id: wardrobe
    content: "Build wardrobe recommendation page: full-body photo upload, style board UI"
    status: pending
  - id: consumer-dashboard
    content: Build consumer dashboard with daily score card, skin quiz, and profile
    status: pending
  - id: pro-crm
    content: "Build pro client CRM: client list, client profile page, session runner"
    status: pending
  - id: pdf-reports
    content: Build PDF report generator with shareable signed URL links
    status: pending
  - id: stripe
    content: "Integrate Stripe: checkout session, webhook handler, subscription gating on pro routes"
    status: pending
  - id: landing
    content: Build marketing landing page with pricing section
    status: pending
  - id: production
    content: Add rate limiting, Sentry, GDPR flows, sitemap, and deploy to Vercel
    status: pending
isProject: false
---

# Personal Stylist / Dermat App — Full Production Plan

## Brand (Clean Science — Option B)

- **Name:** DermIQ *(or FaceForm — finalize before domain purchase)*
- **Colors:** White `#FFFFFF`, Medical teal `#00897B`, Lavender `#E8E0F0`, Slate text `#1E293B`
- **Typography:** DM Sans (headings + body), DM Mono (data/metrics)
- **UI Kit:** shadcn/ui + Tailwind CSS, customized to teal accent

---

## Tech Stack

- **Framework:** Next.js 14 (App Router)
- **Styling:** Tailwind CSS + shadcn/ui
- **Auth + DB + Storage:** Supabase (Postgres, Auth, Storage buckets)
- **AI — Facial Analysis:** OpenAI GPT-4o Vision API
- **AI — Chatbot:** OpenAI GPT-4o (streaming responses)
- **Payments:** Stripe (Pro subscription for professionals)
- **PDF Reports:** `@react-pdf/renderer`
- **Deploy:** Vercel (+ Supabase cloud)

---

## Application Architecture

```mermaid
flowchart TD
    Browser --> NextJS["Next.js 14 App Router"]
    NextJS --> ConsumerRoutes["(consumer) route group"]
    NextJS --> ProRoutes["(pro) route group"]
    NextJS --> APIRoutes["/api route handlers"]
    APIRoutes --> OpenAI["OpenAI GPT-4o Vision + Chat"]
    APIRoutes --> SupabaseDB["Supabase Postgres"]
    APIRoutes --> SupabaseStorage["Supabase Storage"]
    APIRoutes --> Stripe["Stripe Billing"]
    ConsumerRoutes --> SupabaseAuth["Supabase Auth"]
    ProRoutes --> SupabaseAuth
```

---

## Database Schema (Supabase Postgres)

- **users** — id, email, role (`consumer` | `pro`), stripe_customer_id, created_at
- **profiles** — user_id, name, skin_type, goals[], avatar_url
- **clients** *(pro only)* — id, pro_user_id, name, email, notes, created_at
- **analyses** — id, user_id, client_id (nullable), photo_url, result_json, created_at
- **wardrobe_sessions** — id, user_id, photo_url, recommendations_json, created_at
- **chat_threads** — id, user_id, title, created_at
- **chat_messages** — id, thread_id, role (`user`|`assistant`), content, created_at
- **subscriptions** — user_id, stripe_subscription_id, plan, status, current_period_end

Row-Level Security (RLS) enforced so pros only see their own clients and consumers only see their own data.

---

## Route Map

```
/                          Landing page (marketing)
/auth/login                Shared login
/auth/signup               Role selection → consumer or pro

/(consumer)
  /dashboard               Daily score card, quick-action tiles
  /analysis                Upload photo → AI facial analysis
  /wardrobe                Upload full-body photo → style recs
  /chat                    AI stylist chatbot
  /profile                 Skin quiz, goals, preferences

/(pro)
  /dashboard               KPIs: clients, sessions this month
  /clients                 Client list + add new
  /clients/[id]            Client profile + session history
  /session/new             Run analysis for a client (live camera or upload)
  /session/[id]            View past session + notes
  /reports/[sessionId]     Shareable PDF report
  /settings/billing        Stripe subscription management

/api
  /api/analyze             POST — accepts image, returns facial analysis JSON
  /api/wardrobe            POST — accepts image, returns style recommendations
  /api/chat                POST (streaming) — chatbot conversation
  /api/webhooks/stripe     Stripe webhook handler
```

---

## Feature Breakdown

### 1. Facial Analysis Pipeline

- User uploads or captures photo → stored in Supabase Storage (private bucket)
- `/api/analyze` calls GPT-4o Vision with a structured prompt returning JSON:
  - Face shape classification (oval, round, square, heart, diamond)
  - Symmetry score (0–100)
  - Skin tone + undertone
  - Skin concerns detected (acne, hyperpigmentation, dryness, etc.)
  - Recommended hairstyles (3 options)
  - Skincare regime (AM + PM routine, product categories)
  - DIY home tricks (3–5 actionable tips)
- Result rendered as a metric card grid + scrollable recommendation list
- Pros can add manual clinical notes on top of AI output

### 2. Wardrobe Recommendations

- Full-body photo upload
- GPT-4o Vision returns:
  - Body type classification
  - Seasonal color palette (warm/cool, Spring/Summer/Autumn/Winter)
  - 5 outfit archetype recommendations with occasion labels
  - Clothing fits to avoid + why
- Displayed as a visual style board card layout

### 3. AI Stylist Chatbot

- Persistent threads per user (stored in Supabase)
- Streaming responses via Vercel AI SDK (`useChat` hook)
- System prompt pre-loaded with user's profile (skin type, goals, past analysis results)
- Suggested starter prompts shown on empty thread
- Pros can open a chat scoped to a specific client

### 4. Professional Dashboard

- Client CRM: add, search, view history
- Session runner: camera capture or upload for a client, auto-attached to their profile
- PDF report generator: branded report with analysis results + pro's notes
- Shareable report link (time-limited public URL via Supabase Storage signed URLs)

### 5. Auth + Roles

- Supabase Auth: email/password + Google OAuth
- On signup, user picks role (Consumer / Professional)
- Pro accounts require Stripe subscription to unlock dashboard
- Middleware guards `/(pro)` routes — redirects unpaid pros to `/settings/billing`

### 6. Payments (Stripe)

- One Pro plan (monthly + annual toggle)
- Stripe Checkout session created from `/api/stripe/checkout`
- Webhook at `/api/webhooks/stripe` updates `subscriptions` table
- Stripe Customer Portal for self-serve cancellation/upgrade

---

## Production Readiness Checklist

- Rate limiting on all `/api/ai/*` routes (Upstash Redis or Vercel KV)
- Image validation (type, size cap 10MB) before sending to OpenAI
- Error boundaries on every page + Sentry error tracking
- Loading skeletons on all AI-response surfaces
- Optimistic UI for chat messages
- Mobile-responsive (all layouts work on tablet/phone browser)
- `next/image` optimization for all photos
- Environment variable validation with `zod` at startup
- GDPR: photo deletion flow, data export endpoint
- `robots.txt` + `sitemap.xml` for landing page SEO
- Vercel Analytics + Speed Insights enabled

---

## Folder Structure

```
src/
  app/
    (marketing)/           Landing, pricing pages
    (consumer)/            Consumer portal route group
    (pro)/                 Pro portal route group
    api/                   Route handlers
    auth/                  Login, signup
  components/
    ui/                    shadcn base components
    analysis/              FacialResultCard, MetricBadge, etc.
    wardrobe/              StyleBoard, PaletteStrip
    chat/                  ChatThread, MessageBubble
    pro/                   ClientCard, SessionRunner, ReportPDF
  lib/
    supabase/              Client + server Supabase instances
    openai/                Prompt templates + API wrappers
    stripe/                Checkout + webhook helpers
  hooks/                   useChat, useAnalysis, useProfile
  types/                   Shared TypeScript interfaces
```

---

## Build Order (Recommended)

1. Project scaffold — Next.js + Tailwind + shadcn + Supabase setup
2. Auth + role selection flow
3. Consumer facial analysis (upload → AI → results card)
4. Consumer chatbot
5. Consumer wardrobe recommendations
6. Consumer dashboard + profile/quiz
7. Pro client CRM + session runner
8. PDF report generation + shareable links
9. Stripe billing integration
10. Landing/marketing page
11. Rate limiting, error tracking, GDPR flows
12. Final QA pass + deploy to Vercel
