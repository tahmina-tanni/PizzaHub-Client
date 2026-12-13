# PizzaHub Client

Frontend for PizzaHub (Assignment 9), built with Next.js App Router, TypeScript, Tailwind CSS, and ShadCN UI.

## Tech Stack (Phase 1 scaffold)

- Next.js (App Router)
- TypeScript
- Tailwind CSS
- ShadCN UI (initialized)

Planned for later phases (not implemented in Phase 1): Better Auth + Google OAuth integration, JWT-aware API calls, role-based UI flows, MongoDB-backed business features, Stripe Checkout (Vendor Premium subscriptions only), ImgBB image uploads, and PizzaHub pages/features.

## Prerequisites

- Node.js (v18+ recommended)
- npm

## Setup

1. Install dependencies:
   ```bash
   npm install
   ```
2. Create a local environment file from the template:
   ```bash
   copy .env.example .env.local
   ```
   (macOS/Linux: `cp .env.example .env.local`)
3. Fill in environment values locally. **Do not commit real secrets.**

## Scripts

- `npm run dev` — Start the Next.js development server
- `npm run build` — Create a production build
- `npm run start` — Run the production server
- `npm run lint` — Run ESLint
- `npm run typecheck` — Run TypeScript type checking (no emit)

## Environment Variables

See `.env.example` for required variable names. No real credentials are included in this repository template.

## Notes

- This is a Phase 1 scaffold only. No business features, authentication, payment, database, or image-upload functionality is implemented yet.
- `src/app/` uses the Next.js App Router.
