# PizzaHub Client

PizzaHub is a multi-vendor pizza ordering platform. Local vendors publish menu items, an administrator approves them, and customers browse the public menu and place direct orders that vendors accept or reject.

This repository contains the **frontend**, a Next.js App Router application. All business data comes from the [PizzaHub Server](https://github.com/tahmina-tanni/PizzaHub-Server) REST API.

| | Link |
|---|---|
| Production website | https://pizzahub-client-jade.vercel.app |
| Client repository | https://github.com/tahmina-tanni/PizzaHub-Client |
| Server repository | https://github.com/tahmina-tanni/PizzaHub-Server |

---

## Technology stack

| Area | Technology |
|---|---|
| Framework | Next.js 16 (App Router, React Compiler, Cache Components) |
| UI library | React 19 |
| Language | TypeScript |
| Styling | Tailwind CSS 4, `tw-animate-css` |
| Components | shadcn/ui (Base UI primitives), `class-variance-authority`, `lucide-react` icons |
| Authentication | Better Auth React client with the `jwtClient` and `inferAdditionalFields` plugins |
| Validation | Zod |
| Notifications | Sonner toasts |
| Hosting | Vercel |

---

## Getting started

### Prerequisites

- Node.js 20 or newer
- npm
- A running PizzaHub Server (default `http://localhost:5000`)

### Installation

```bash
npm install
```

Create a local environment file from the template:

```bash
# Windows
copy .env.example .env.local
# macOS / Linux
cp .env.example .env.local
```

### Scripts

| Command | Description |
|---|---|
| `npm run dev` | Start the Next.js development server (http://localhost:3000) |
| `npm run build` | Create a production build |
| `npm run start` | Serve the production build |
| `npm run lint` | Run ESLint |
| `npm run typecheck` | Run the TypeScript compiler without emitting files |

---

## Environment variables

Only variable **names** are listed here. Never commit real values.

| Variable | Used by | Purpose |
|---|---|---|
| `API_ORIGIN` | `next.config.ts` (server side) | Origin of the PizzaHub Server. `/api/*` requests are rewritten to `${API_ORIGIN}/api/*`. Defaults to `http://localhost:5000`. |
| `NEXT_PUBLIC_APP_NAME` | Listed in `.env.example` | Reserved application name; not read by the current source code. |
| `NEXT_PUBLIC_APP_URL` | Listed in `.env.example` | Reserved public app URL; not read by the current source code. |
| `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY` | Listed in `.env.example` | Reserved; not read by the current source code. Checkout uses a server-created Stripe-hosted Checkout URL. |

Authentication secrets, database credentials, Stripe secret keys and the ImgBB API key belong **only** in the server environment.

---

## API connection

The browser never calls the API on a different origin. All requests go to the **same origin** under `/api/*`, and a Next.js rewrite forwards them to the Express server:

```
Browser ──► https://<client>/api/...  ──(Next.js rewrite)──►  ${API_ORIGIN}/api/...
```

This keeps the Better Auth session cookie host-only on the client domain and avoids cross-origin cookie problems.

`src/lib/api.ts` provides two helpers:

| Helper | Used for | Behaviour |
|---|---|---|
| `publicFetch` | Public menu list and featured items | Plain `fetch`; never requests a token |
| `apiFetch` | Every authenticated request | Gets a short-lived JWT from Better Auth (`authClient.token()`) and sends it as `Authorization: Bearer <token>` together with the session cookie |
| `uploadVendorImage` | Vendor image upload | Checks type (JPEG/PNG/WebP) and size (4 MB max) in the browser, then posts the raw file to `/api/vendor/uploads` |

Errors returned by the API (`{ error: { code, message, details } }`) are converted into a typed `ApiError`.

---

## Project structure

```
src/
├── app/                         # App Router pages
│   ├── page.tsx                 # Homepage (hero, featured items, categories)
│   ├── login/ , register/       # Authentication pages
│   ├── menu/                    # Public menu browser
│   │   └── [id]/                # Menu item detail + order form (signed in)
│   └── dashboard/               # Role-based dashboard
│       ├── page.tsx             # Overview for the signed-in role
│       ├── profile/             # Profile settings (customer or vendor)
│       ├── orders/[id]/         # Customer order detail and timeline
│       ├── vendor/              # menu, menu/new, menu/[id]/edit, orders, orders/[id], subscription
│       └── admin/               # users, menu, transactions
├── components/
│   ├── admin/                   # Admin guard, user/menu/transaction managers
│   ├── auth/                    # Login & register forms, dashboard role switch
│   ├── dashboard/               # Shell with role navigation, role overviews
│   ├── layout/                  # Site header and footer
│   ├── menu/                    # Menu browser, cards, detail view, featured items, image fallback
│   ├── orders/                  # Order form, detail view, status badge and timeline
│   ├── profile/                 # Customer profile settings
│   ├── vendor/                  # Vendor guard, menu form/manager, orders, subscription, payment result
│   ├── theme/                   # Light/dark theme toggle
│   └── ui/                      # shadcn/ui primitives
├── lib/
│   ├── api.ts                   # publicFetch, apiFetch, uploadVendorImage, ApiError
│   ├── auth-client.ts           # Better Auth client
│   ├── constants.ts             # Categories, sorts, image rules, cookie names
│   ├── types.ts                 # API response types
│   ├── utils.ts / validators.ts # Formatting helpers and Zod form schemas
└── proxy.ts                     # Route protection (Next.js proxy/middleware)
```

---

## Authentication and role-based navigation

- **Better Auth** handles registration, sign-in and sessions through the same-origin `/api/auth/*` path. The session cookie is `pizzahub.session_token` (`__Secure-pizzahub.session_token` over HTTPS).
- **Registration** uses email and password. Users choose the **Customer** or **Vendor** role; vendors also give a business name and location. The Admin role can't be self-assigned and is created on the server with a seed script.
- **Sign-in** supports email and password. The login page also has a **Continue with Google** button, but it works only when Google OAuth credentials are configured on the server.
- **Route protection** (`src/proxy.ts`):
  - `/dashboard/*` and `/menu/[id]` redirect visitors without a session to `/login?returnTo=…`.
  - `/login` and `/register` redirect signed-in users to their safe `returnTo` path or `/dashboard`.
  - This is a UX guard only. The server authorizes every API request independently.
- **Role guards**: `VendorGuard` and `AdminGuard` send users with the wrong role back to `/dashboard`.
- **Role navigation**: the dashboard sidebar changes with the user's role:

| Role | Dashboard navigation |
|---|---|
| Customer | Overview, Profile Settings, Browse Menu |
| Vendor | Overview, My Menu Items, Add Menu Item, Customer Orders, Subscription, Profile Settings |
| Admin | Overview, Manage Users, Manage Menu Items, Transactions |

---

## Features

### Public visitors

- **Homepage** with a hero section, platform highlights, **Featured Items**, category shortcuts and a call to action.
- **Featured Items** loads up to 6 real items from `GET /api/menu?sort=newest&page=1&limit=6` and shows them with the shared `MenuCard`. Nothing is hardcoded. It has loading-skeleton, empty and error/retry states.
- **Menu browser** (`/menu`):
  - Search by item name and filter by city/area (both debounced).
  - Filter by category and sort by newest, price low to high, or price high to low.
  - Paginated, 12 items per page.
  - The selected category is kept in the `?category=` URL parameter so the link can be shared.
- **Six categories**: Classic Pizzas, Vegetarian Pizzas, Meat Lovers, Specialty / Gourmet Pizzas, Sides & Appetizers, Beverages & Desserts.
- **Menu cards** show the image, category, price (BDT), vendor, location and a Premium badge for Premium vendors.
- **Image fallback**: if an item image is missing, fails to load, or is a tiny placeholder (32 px or smaller), a local category image from `public/images/menu/` is shown.
- Light/dark theme toggle.

### Customer

- **Menu item detail** page with the full description and an **order form**: delivery date (no past dates), delivery address and an optional message. Only customers can order.
- **Customer dashboard**: order statistics (total, pending, accepted, rejected) and a paginated order list.
- **Order detail** with a status timeline (placed → pending → accepted / rejected / cancelled).
- **Cancel** an order while it is still pending.
- **Profile settings**: update display name.

### Vendor

- **Overview**: menu item counts by status, pending and accepted orders, current plan, and a 7-day orders chart.
- **My Menu Items**: list items with status filters (all, pending, approved, inactive, rejected), search, sort and pagination; activate or deactivate approved items; delete items that have no order history.
- **Add / Edit Menu Item**: name, description, price, category, location and image. The image is uploaded through the server to ImgBB. Any edit sends the item back for admin review.
- **Customer Orders**: an inbox filtered by status; open an order and **accept** or **reject** a pending one.
- **Profile settings**: name, business name, location and profile image.

### Vendor Premium subscription UI

- `/dashboard/vendor/subscription` compares the **Free** plan (up to 3 active menu items) with the **Premium** plan (unlimited active items and a Premium vendor badge). It shows the current plan, active item count and expiry date.
- **Upgrade** asks the server to create a Stripe Checkout Session and redirects the browser to the Stripe-hosted Checkout page. No card data is handled by the client.
- After checkout, Stripe redirects to `/dashboard/vendor/subscription/success` or `/dashboard/vendor/subscription/cancel`. The success page waits for the webhook to confirm the upgrade; the cancel page releases the pending checkout.
- Subscriptions are the **only** Stripe payment in PizzaHub. Customer orders are not paid online.

### Admin

- **Overview**: registered users, vendors, customers, menu items, pending items, transactions, menu status breakdown and a 7-day platform orders chart.
- **Manage Users**: search, filter by role and status, and block or unblock accounts (an admin can't block their own account).
- **Manage Menu Items**: filter by status and category, search and sort; **approve**, **reject** with a reason, change status (approved / inactive / rejected / pending) and delete items without order history.
- **Transactions**: a read-only list of subscription transactions with status filter and search.

---

## Deployment

The client is deployed on **Vercel**. Pushes to `main` trigger a production deployment through the Vercel Git integration. The production project must set `API_ORIGIN` to the deployed PizzaHub Server origin.

Before deploying, run:

```bash
npm run lint
npm run typecheck
npm run build
```
