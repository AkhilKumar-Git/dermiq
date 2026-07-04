# DermIQ — AI Stylist & Skin Advisor

DermIQ is a full-stack AI-powered skincare and personal styling platform. It lets consumers get facial analysis and wardrobe recommendations powered by GPT-4o Vision, while professional dermatologists and stylists can manage their client roster and run sessions — all backed by Supabase.

---

## Features

### Consumer
- **Facial Analysis** — Upload or take a photo; GPT-4o Vision returns a skin health score (0–100), skin type, face shape, undertone, hydration, symmetry, texture, observations, recommendations, and concerns. Every result is saved to the database.
- **Wardrobe Stylist** — Select an occasion and style vibes, optionally provide a face photo for skin-tone detection. GPT-4o builds a personalised colour palette, 3 outfit ideas with AI-generated visuals (gpt-image-1), and styling tips. Results are persisted per session.
- **AI Chat** — Streaming chat with a DermIQ AI stylist (GPT-4o). Conversation history is saved to Supabase and reloads on every visit. Clearing chat wipes the history from the DB.
- **Skin Profile** — Set skin type, undertone, concerns, and goals. Stored in Supabase and used to pre-fill wardrobe recommendations.
- **Dashboard** — Shows the real latest skin health score, hydration, symmetry, undertone, and a live activity feed of recent analyses and wardrobe sessions.

### Professional (Pro)
- **Client Management** — Add and search clients with skin type, undertone, and age. All data stored in Supabase with RLS scoped to the authenticated pro.
- **Session Runner** — Pick a client, select session type (Facial Analysis / Wardrobe Consult / Full Assessment), upload or capture a photo, run GPT-4o analysis, then save the result to the client's history.
- **Client Detail** — Full session history per client with scores, session type, notes, and dates.
- **Pro Dashboard** — Live stats: total client count, sessions this month, recent sessions list.
- **Pro Profile** — Business name, bio, location, phone, specializations — all persisted in Supabase.

### Auth
- Email + password sign-up and login via Supabase Auth.
- Role selection at sign-up (`consumer` | `pro`).
- Server-side route protection via Next.js middleware — unauthenticated users are redirected to `/auth/login`.
- Already-logged-in users are redirected away from auth pages to their role-based dashboard.

---

## Tech Stack

| Layer | Technology |
|---|---|
| Framework | Next.js 14 (App Router) |
| Language | TypeScript |
| Styling | Tailwind CSS |
| UI Components | Radix UI, Lucide React |
| Auth & Database | Supabase (PostgreSQL + RLS) |
| AI — Analysis & Chat | OpenAI GPT-4o |
| AI — Outfit Images | OpenAI gpt-image-1 |
| Fonts | DM Sans, DM Mono |

---

## Database Schema

All tables use Row Level Security — users can only access their own data.

```
profiles          — id, name, role (consumer | pro)
skin_profiles     — user_id, skin_type, undertone, concerns[], goals[]
analyses          — id, user_id, score, skin_type, face_shape, undertone, hydration, symmetry, texture, observations[], recommendations[], concerns[]
wardrobe_sessions — id, user_id, occasion, style_vibes[], color_palette (json), outfits (json), avoid_colors[], tips[]
chat_messages     — id, user_id, role (user | assistant), content
pro_profiles      — user_id, business_name, specializations[], bio, location, phone
clients           — id, pro_id, name, email, age, skin_type, undertone, last_score, last_session
pro_sessions      — id, pro_id, client_id, client_name, date, type, score, notes, analysis_data (json)
```

---

## Project Structure

```
src/
├── app/
│   ├── (consumer)/         # Consumer-facing pages (dashboard, analysis, chat, wardrobe, profile)
│   ├── (marketing)/        # Landing page, navbar, footer
│   ├── (pro)/              # Pro pages (dashboard, clients, sessions, profile)
│   ├── api/                # Route handlers (analyze, chat, wardrobe)
│   └── auth/               # Login, signup, OAuth callback
├── components/
│   ├── app/                # AppHeader, AppSidebar
│   ├── auth/               # LoginForm, SignupForm, RolePicker, AuthCard
│   ├── dashboard/          # SkinScoreCard, RecentActivity, QuickActions, ProDashboardContent
│   ├── marketing/          # Navbar, Hero, Features, CTA, Footer
│   └── ui/                 # Button, Input, Label (shadcn-style)
├── hooks/
│   └── use-user.ts         # Supabase auth + profile hook for client components
├── lib/
│   ├── db.ts               # All async Supabase DB operations
│   ├── mock-auth.ts        # UserRole type (kept for type compat)
│   ├── mock-data.ts        # Legacy types (Client, SkinProfile, etc.)
│   ├── supabase/
│   │   ├── client.ts       # Browser Supabase client
│   │   ├── server.ts       # Server-side Supabase client (RSC / Route Handlers)
│   │   └── middleware.ts   # Session refresh + route guard logic
│   └── utils.ts            # cn() helper
└── middleware.ts            # Next.js edge middleware (auth protection)
```

---

## Getting Started

### Prerequisites

- Node.js 18+
- A [Supabase](https://supabase.com) project
- An [OpenAI](https://platform.openai.com) API key with access to `gpt-4o` and `gpt-image-1`

### 1. Clone and install

```bash
git clone <your-repo-url>
cd dermiq
npm install
```

### 2. Environment variables

Create a `.env.local` file in the project root:

```env
# OpenAI
OPENAI_API_KEY=sk-...

# Supabase
NEXT_PUBLIC_SUPABASE_URL=https://<project-ref>.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=<anon-key>
```

### 3. Supabase setup

Run the following migrations in your Supabase SQL editor (or apply via the Supabase CLI):

1. `profiles` table + trigger (auto-creates a profile on sign-up)
2. `skin_profiles`, `analyses`, `wardrobe_sessions`, `chat_messages`
3. `pro_profiles`, `clients`, `pro_sessions`

All migrations include `ENABLE ROW LEVEL SECURITY` and the appropriate `SELECT / INSERT / UPDATE / DELETE` policies.

### 4. Run locally

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

### 5. Build for production

```bash
npm run build
npm start
```

---

## Routes

| Route | Description |
|---|---|
| `/` | Marketing landing page |
| `/auth/login` | Email + password login |
| `/auth/signup` | Sign up with role selection |
| `/dashboard` | Consumer dashboard (protected) |
| `/analysis` | Facial analysis (protected) |
| `/wardrobe` | Wardrobe stylist (protected) |
| `/chat` | AI chat (protected) |
| `/profile` | Consumer skin profile (protected) |
| `/pro/dashboard` | Pro dashboard (protected) |
| `/pro/clients` | Client list (protected) |
| `/pro/clients/[id]` | Client detail + session history (protected) |
| `/pro/sessions` | Run a new pro session (protected) |
| `/pro/profile` | Pro profile settings (protected) |

---

## Environment Variables Reference

| Variable | Required | Description |
|---|---|---|
| `OPENAI_API_KEY` | Yes | OpenAI secret key — used server-side only |
| `NEXT_PUBLIC_SUPABASE_URL` | Yes | Your Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Yes | Supabase anon (public) key |

---

## License

MIT
