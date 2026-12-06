# MicroMercy

MicroMercy is a bilingual (English / اردو) micro-donation web platform built to connect everyday donors with underprivileged chronic-care and cancer patients across Pakistan. Designed with radical financial transparency in mind, the platform allows contributors to send even small amounts (such as Rs. 100 or Rs. 500) and verify every approved rupee on a public daily ledger.

**Live Production Deployment:** [micromercy-g8of.vercel.app](https://micromercy-g8of.vercel.app/#/)

![MicroMercy Platform Preview](public/mercy.png)

## Background and Motivation

MicroMercy was created as an independent volunteer initiative by **Syed Rizwan Ullah** (BS in Computer Science, University of Malakand, 2026). The project grew out of personal childhood experience: his young nephew, Ayan, fought blood cancer for more than six consecutive years before passing away. Spending countless nights in hospital wards alongside families who could not afford basic palliative care or essential medicines left a lasting conviction to build practical technology that help ease human suffering, reduces corruption barriers and makes charitable giving directly auditable.

## Core Features

* **Bilingual Interface (English and Urdu):** Instant pill switcher (`EN / اردو`) in the sticky top navigation bar with full Right-to-Left (RTL) layout adaptation and the Noto Nastaliq Urdu typeface, paired with a clean slide-out navigation drawer across desktop and mobile viewports.
* **Motivational Hero Carousel:** Four auto-playing slides (5-second intervals, pause-on-hover, manual navigation dots and arrows) highlighting patient stories and direct calls to action.
* **Guided Donor Workflow:** Displays active payment accounts (such as Easypaisa, JazzCash, HBL, Bank of Khyber, and Meezan Bank) with account titles, IBANs, one-tap copy buttons, custom transfer instructions, and QR codes.
* **Client-Side Receipt Compression:** Resizes payment screenshots in the browser via HTML5 Canvas to a maximum width of 1000px and encodes them in WebP format at 0.7 quality (under 150 KB) prior to database submission, preventing duplicate Transaction IDs (TIDs).
* **Instant Tracking and Donor Revision Flow:** Generates a unique `MM-XXXX` tracking code stored automatically in browser `localStorage`. Donors can track live statuses (`Pending`, `Approved`, `Needs Revision`, `Ignored`, or `Rejected`), read admin feedback notes, and resubmit corrected amounts, TIDs, or receipts under the same tracking code without admin tampering.
* **Public Daily Transparency Ledger:** Lists every verified donation for any selected date in Pakistan Standard Time (PKT) with donor name (or Anonymous), PKR amount, payment method, timestamp, and a one-click total sum calculator.
* **Complaints and Dispute Resolution:** Requires a mandatory English-letter-only submitter name alongside the written complaint, optional `MM-XXXX` tracking code, and compressed screenshot. Visitors can view official admin replies and mark issues resolved, while all complaints automatically expire after 48 hours.
* **Escalating Anti-Spam Protection:** Combines hashed IP addresses, device fingerprints, and user agents across both donations and complaints. For donations, only explicit admin rejections trigger progressive cooldowns (5 rejections = 2-hour block, +3 = 24-hour block, +2 = permanent block), while non-penalizing `Ignore` actions handle harmless duplicates. For complaints, admins can issue progressive device blocks (`24 hours` -> `72 hours` -> `30 days` -> `permanent`) or an immediate permanent block, with live status visibility and one-click unblocking.
* **Comprehensive Admin Dashboard:** Accessed directly via `/#/admin` (hidden from the public visitor navigation drawer) and protected by timing-safe password verification and signed HTTP-only session cookies, offering four management panels:
  * **Donations Verification:** Filterable queue with zoomable receipt inspection, approve/return-for-revision/ignore/reject actions, and manual screenshot purging after 3 days of approval.
  * **Payment Accounts Manager:** Add, edit, reorder, or toggle payment channels and QR codes.
  * **Complaints Center:** Review disputes with submitter names and block statuses, post official responses, apply or lift progressive device blocks, and delete either the screenshot only or the full record once replied/resolved.
  * **Site Settings and Emergency Controls:** Toggle global donation acceptance on or off (for maintenance or high-traffic pauses), enable or disable the AI assistant, and update public support contacts.
* **Security and Rate Limiting:** Protects `/api/admin/login` with a 5-attempt / 15-minute per-IP brute-force cooldown and constant-time credential comparison, and enforces a 15-requests-per-minute per-IP rate limit on `/api/chat` to safeguard API quotas.
* **Bilingual AI Assistant:** Floating conversational widget powered by Groq (`openai/gpt-oss-120b`) with live awareness of active payment methods, donation pause status, support contacts, and the platform's founding story. Evaluates English (LTR) and Urdu (RTL) per paragraph for consistent typography across mobile and desktop screens.
* **Automated Data Retention and Keep-Alive Cron:** Scheduled daily via `vercel.json` (`/api/cron/cleanup`) to delete all complaints (both resolved and unresolved) once 48 hours have passed, delete approved receipt images after 45 days while retaining permanent text ledger records, and ping PostgreSQL to maintain database availability.
## Technology Stack

| Layer | Technologies |
| :--- | :--- |
| **Frontend Framework** | Next.js 16 (App Router), React, TypeScript |
| **Styling and Animation** | Tailwind CSS 4, shadcn/ui, Framer Motion, Lucide Icons |
| **Database and ORM** | PostgreSQL (Supabase), Prisma ORM |
| **AI Inference** | Groq REST API (`openai/gpt-oss-120b`) |
| **Deployment and Scheduling** | Vercel Hosting, Vercel Daily Cron Jobs |

## Application Views

MicroMercy operates as a single-page application using hash-based routing:

| View | Route | Description |
| :--- | :--- | :--- |
| **Home** | `/#/` | Hero carousel, mission overview, and donation submission form |
| **Track Donation** | `/#/track` | Real-time status lookup and revision resubmission using `MM-XXXX` codes |
| **Donations Today** | `/#/transparency` | Public PKT daily audit ledger and verified total calculator |
| **Complaints** | `/#/complaints` | Dispute submission portal and official admin reply viewer |
| **Admin Dashboard** | `/#/admin` | Password-protected verification, payment account, and settings portal |

## Local Setup and Installation

1. **Clone the repository and install dependencies:**

  git clone https://github.com/syed-rizwan575/micromercy.git
cd micromercy
bun install