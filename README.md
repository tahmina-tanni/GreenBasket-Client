# GreenBasket Client

Frontend for **GreenBasket – Smart Grocery Marketplace & Delivery System** (Assignment 10, Category 07).

## Purpose

GreenBasket connects customers with local grocery stores: customers browse, order and track
deliveries; store managers run their store; administrators oversee the platform.

**Current status:** authentication and profiles, the storefront, cart, checkout (Cash on Delivery
and Stripe Test Mode), customer orders, the AI Grocery Assistant, and the administrator and store
manager dashboards are in place.

## Tech Stack

- Next.js 16 (App Router), React 19, TypeScript (strict)
- Tailwind CSS 4
- React Hook Form + Zod 4 (form validation)
- Sonner (toast notifications), lucide-react (icons)
- Motion (animations; respects the system "reduce motion" setting)

## Accounts and layout

- Responsive navbar: Home, Shop, Login and Register before sign-in; Home, Shop, the
  Assistant, a role-based Dashboard link and a profile dropdown with logout after sign-in. Plus a responsive footer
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

## Storefront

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
- **Add to cart:** guests are sent to sign in; customers get a cart kept on the server.

## AI Grocery Assistant (`/assistant`)

Customers ask for products, meal ideas, quantities or a shopping list. Answers come from the API,
which calls Gemini; the Gemini key never reaches the browser. Product cards show the live price and
stock read from the shop's catalogue. The page has suggested questions, a typing indicator, retry
after a failure, a message limit notice, and a message when the assistant is not configured. The
conversation is kept in the page only and is cleared on reload.

## Dashboards

- **Administrator:** revenue from successful payments, order and payment status breakdowns, recent
  orders and transactions; pages for stores (create, edit, assign a manager, activate/deactivate),
  store managers, categories, products, orders and transactions.
- **Store manager:** the same overview for their own store, store details, and products (add, edit,
  delete).
- **Store orders (`/dashboard/orders`):** search, filters and pagination; each order shows its items,
  delivery details, payment and history. The buttons offer only the steps the API allows next, and
  every step asks for confirmation. Cash can be confirmed after delivery; online payments cannot be
  changed here.
- Lists have search, filters and pagination that live in the URL, and loading, empty and error
  states. On phones, tables become cards.
- **Image uploads:** type and size are checked before sending, with a preview and upload state. Files
  go to the API, which stores them in Cloudinary. An image address can be pasted instead.

Access is enforced by the API; hiding a page in the client is only a convenience.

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

Because those requests reach the API from this app's servers, the API would see one address for
every visitor. `src/proxy.ts` therefore passes the visitor's IP (as reported by Vercel) in a header
signed with `VISITOR_IP_SECRET`; headers sent by browsers are removed first. The API trusts the IP
only when the signature is valid and fresh, so rate limits stay per visitor and cannot be spoofed.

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
- `npm test` – Unit tests (Node test runner)
- `npm run format` / `npm run format:check` – Prettier

## Environment Variables (names only)

- `NEXT_PUBLIC_API_BASE_URL` – API base path for the browser (default `/api/v1`)
- `API_PROXY_TARGET` – API origin the `/api/v1` rewrite forwards to (server-side, build time)
- `VISITOR_IP_SECRET` – server-side only, the same value as on the API; signs each visitor's IP
- `NEXT_PUBLIC_APP_NAME`, `NEXT_PUBLIC_APP_URL`
- `NEXT_PUBLIC_GOOGLE_CLIENT_ID` – public Google OAuth client ID (no secret on the client)
- No Stripe variables: Stripe secret and webhook keys stay on the server only.
- No Gemini or Cloudinary variables: both are configured on the server only.

## npm Packages

`next`, `react`, `react-dom`, `react-hook-form`, `@hookform/resolvers`, `zod`, `sonner`,
`lucide-react`, `motion`, `tailwindcss`. Development: `typescript`, `eslint`, `eslint-config-next`, `prettier`.

## Deployment

1. Deploy the API first (see the server README) and note its URL.
2. Import this repository into Vercel (or any Next.js host). Build `npm run build`, start `npm run start`.
3. Set `API_PROXY_TARGET` to the API origin (it is read at build time), `NEXT_PUBLIC_APP_URL` to the
   site's own URL and `NEXT_PUBLIC_GOOGLE_CLIENT_ID` to the public Google client ID. Keep
   `NEXT_PUBLIC_API_BASE_URL=/api/v1` so the browser calls the API through the same origin and the
   auth cookies stay first-party.
4. Add the site URL to the server's `CLIENT_URL` and to the Google OAuth client's authorised
   JavaScript origins, then redeploy both.

## Repository

- Client: https://github.com/tahmina-tanni/GreenBasket-Client
- Server: https://github.com/tahmina-tanni/GreenBasket-Server

## Live Site

- Live site: https://greenbasket-client-delta.vercel.app
- Live API: https://greenbasket-server-gamma.vercel.app
