# GreenBasket Client

Frontend for **GreenBasket – Smart Grocery Marketplace & Delivery System** (Assignment 10, Category 07).

## Purpose

GreenBasket connects customers with local grocery stores: customers browse, order and track
deliveries; store managers run their store; administrators oversee the platform.

**Current status – Phase 2 (client foundation):** application layout, authentication (login,
registration, Google sign-in, password reset), session handling, protected dashboard shell with
role-based navigation, and profile management. The storefront, cart, checkout, dashboards' business
features and the AI assistant are built in later phases.

## Tech Stack

- Next.js 16 (App Router), React 19, TypeScript (strict)
- Tailwind CSS 4
- React Hook Form + Zod 4 (form validation)
- Sonner (toast notifications), lucide-react (icons)
- Motion (animations; respects the system "reduce motion" setting)

## Key Features (Phase 2)

- Responsive navbar: Home, Shop, Login and Register before sign-in; Home, Shop, a role-based
  Dashboard link and a profile dropdown with logout after sign-in. Plus a responsive footer
  (including the current X logo).
- Login (email, password, forgot password, Google) and registration (name, email, photo URL,
  password, role: Normal User / Store Manager). Passwords need 6+ characters with upper- and
  lowercase letters, with live feedback. Errors are shown as toasts and inline field messages.
- Sessions use the API's `httpOnly` cookies. They are never readable from JavaScript, refresh
  silently when the access token expires, and survive page reloads.
- Protected `/dashboard` routes: `proxy.ts` redirects visitors without a session to
  `/login?redirect=…`, and they return to the requested page after signing in.
- Dashboard shell with a role-based sidebar, a server-verified access summary, and a profile page
  (edit profile, change/set password, sign out of all devices).
- Custom 404, error and global-error pages, a loading screen, and skeleton/loading states.

## Key Features (Phase 3)

- **Home:** a three-slide animated hero (auto-play pauses on hover/focus and with reduced
  motion), featured products and special offers loaded from the API, a category showcase,
  Why Choose GreenBasket, How it works, partner stores and a call-to-action. Sections animate
  into view; cards lift on hover.
- **Shop (`/shop`):** search, category, price range, availability, on-sale and featured filters,
  sorting and pagination. All state lives in the URL, so results can be shared and the back
  button works. Includes a mobile filter drawer, active-filter chips, skeletons, and empty and
  error states with retry.
- **Product details (`/products/:id`):** sign-in required. Visitors are sent to the login page
  and return to the same product afterwards. Shows an image gallery, price and savings, stock
  status, store details and related products.
- **Add to cart:** the button is the integration point for the cart phase. Guests are sent to
  sign in; signed-in users currently see a "cart is coming soon" notice. No cart data is
  stored yet.

## Checkout and payments

Checkout offers Cash on Delivery plus whichever online gateways the API reports as configured via
`GET /api/v1/payments/options`. SSLCommerz and Stripe Test Mode are hidden when their server-side
credentials are missing. Stripe uses the server-created hosted Checkout Session URL; the client
never handles card data or secret keys, and a browser redirect alone never marks an order paid.
The payment result page polls the verified status until the signed webhook has been processed, and
also handles cancellation, failure, and pending states.

## How the client talks to the API

The browser calls the API on the client's own origin (`/api/v1/*`), and `next.config.ts` rewrites
those requests to the Express server (`API_PROXY_TARGET`). Session cookies are therefore
first-party, so they keep working where browsers block third-party cookies, and page reloads of
private routes keep users signed in.

## Getting Started

```bash
npm install
cp .env.example .env.local   # then adjust values
npm run dev                  # http://localhost:3000 (the API must run on API_PROXY_TARGET)
```

## Scripts

- `npm run dev` – Start the Next.js dev server (Turbopack)
- `npm run build` – Production build
- `npm run start` – Run the production build
- `npm run lint` – ESLint
- `npm run typecheck` – TypeScript type checks
- `npm run format` / `npm run format:check` – Prettier

## Environment Variables (names only)

- `NEXT_PUBLIC_API_BASE_URL` – API base path for the browser (default `/api/v1`)
- `API_PROXY_TARGET` – API origin the `/api/v1` rewrite forwards to (server-side, build time)
- `NEXT_PUBLIC_APP_NAME`, `NEXT_PUBLIC_APP_URL`
- `NEXT_PUBLIC_GOOGLE_CLIENT_ID` – public Google OAuth client ID (no secret on the client)
- No Stripe variables: Stripe secret and webhook keys stay on the server only.

## npm Packages

`next`, `react`, `react-dom`, `react-hook-form`, `@hookform/resolvers`, `zod`, `sonner`,
`lucide-react`, `motion`, `tailwindcss`. Development: `typescript`, `eslint`, `eslint-config-next`, `prettier`.

## Repository

- Client: this repository
- Server: (to be linked)

## Live Site

- To be added after deployment.
