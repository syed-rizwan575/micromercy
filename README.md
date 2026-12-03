# MicroMercy

Transparent micro-donations for underprivileged chronic-care and cancer patients in Pakistan.
Bilingual (English / اردو) Next.js 16 application with a public daily transparency ledger,
donation tracking, complaints with official replies, an admin verification dashboard,
escalating anti-spam protection and an AI assistant.

## Features

- **Bilingual UI (EN/UR)** — instant pill toggle in the navbar and slide-out sidebar; full RTL
  layout with the Noto Nastaliq Urdu typeface.
- **Hero carousel** — 4 auto-playing slides (5s, pause-on-hover, manual dots) with rotating
  motivational phrases and a Donate Now CTA. Replace `/public/images/slide1-4.jpg` with your photos.
- **Donor flow** — dynamic payment accounts (Easypaisa, JazzCash, HBL, Bank of Khyber, Meezan Bank)
  with account title, number, IBAN, one-tap copy buttons, custom instructions and QR codes.
- **Client-side receipt compression** — HTML5 Canvas resizes screenshots to max 1000px wide and
  encodes WebP at quality 0.7 (under 150 KB) before upload.
- **Tracking codes** — every submission gets a unique `MM-XXXX` code (saved in localStorage) for
  live status checks: Pending / Approved (personalized thank-you) / Rejected (resubmit guidance).
- **Public transparency ledger** — audit all approved donations for any PKT date with a one-click
  verified total calculator.
- **Complaints & disputes** — optional compressed screenshot + tracking code, admin official
  replies, user "Resolved / مطمئن" confirmation.
- **Escalating anti-spam** — hashed IP + device fingerprint + user agent; only admin rejections
  count as wrong attempts: 5 → 2h block, 3 more → 24h block, 2 more → permanent block.
- **Admin dashboard** — 4 beginner-friendly tabs: Donations Verification (filters, sorting,
  zoomable receipt preview, approve/reject, delete-rejected-only), Payment Accounts Manager,
  Complaints Center, Site Settings & support contacts with AI chatbot toggle.
- **AI assistant** — floating bilingual chatbot powered by `z-ai-web-dev-sdk` with full knowledge
  of the donation process, verification, ledger and support contacts.
- **Auto-purge cron** — `/api/cron/cleanup` deletes resolved complaints immediately, unresolved
  complaints after 48h, and approved receipt images after 45 days (text records are kept
  permanently). Includes a 7-day database keep-alive ping; scheduled daily in `vercel.json`.

## Getting started

```bash
bun install               # or npm install
cp .env.example .env      # then edit values
bun run db:push           # create the SQLite schema
bun run db:seed           # seed payment accounts + site settings
bun run dev               # http://localhost:3000
```

### Environment variables

| Variable | Purpose |
| --- | --- |
| `DATABASE_URL` | SQLite database path (Prisma) |
| `ADMIN_PASSWORD` | Admin dashboard login password |
| `ADMIN_SESSION_SECRET` | Secret used to sign the admin session cookie |
| `AI_API_KEY` | Optional — AI assistant key (z-ai-web-dev-sdk backend) |

`NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` and `SUPABASE_SECRET_KEY` are
documented in `.env.example` for a future live-Supabase deployment; the Prisma schema mirrors the
Supabase table design (`payment_accounts`, `donations`, `blocked_actors`, `complaints`,
`site_settings`) so the data layer can be swapped without touching the UI or API contracts.

### Navigation

The app is a single-route SPA (`/`) with hash-based views:

| View | URL |
| --- | --- |
| Home (hero + donate) | `/#/` |
| Track donation | `/#/track` |
| Donations Today (ledger) | `/#/transparency` |
| Complaints | `/#/complaints` |
| Admin dashboard | `/#/admin` |

## Tech stack

Next.js 16 (App Router) · TypeScript · Tailwind CSS 4 · shadcn/ui · Prisma (SQLite) ·
z-ai-web-dev-sdk (AI chat) · Framer Motion.

## Scripts

| Command | Description |
| --- | --- |
| `bun run dev` | Start the dev server on port 3000 |
| `bun run lint` | ESLint check |
| `bun run db:push` | Push the Prisma schema |
| `bun run db:seed` | Seed default payment accounts & settings |
