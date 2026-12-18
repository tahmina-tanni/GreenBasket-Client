# GreenBasket Client

Frontend application for **GreenBasket – Smart Grocery Marketplace & Delivery System** (Assignment 10, Category 07).

## Purpose

This web app will provide the GreenBasket user experience, including:

- Public grocery marketplace (home, shop, product details)
- Customer, Store Manager, and Admin dashboards
- Secure authentication (Custom JWT + Google OAuth)
- Cart, checkout, COD/SSLCommerz payment flow
- Gemini-powered grocery assistant

> Phase 1 foundation only: Next.js + TypeScript + Tailwind setup, environment configuration, and project scaffolding.

## Tech Stack

- Next.js (App Router)
- React
- TypeScript
- Tailwind CSS
- ESLint + Prettier

Planned (later phases): Shadcn UI, Motion, React Hook Form, Zod, Axios/TanStack Query.

## Getting Started

### Prerequisites

- Node.js 20+
- npm

### Installation

```bash
npm install
```

### Environment Variables

Copy `.env.example` to `.env.local` and set values:

```bash
cp .env.example .env.local
```

See `.env.example` for variable names. **Never commit real secrets.**

### Run in Development

```bash
npm run dev
```

### Build

```bash
npm run build
```

### Start Production Build

```bash
npm run start
```

## Scripts

- `npm run dev` - Start Next.js dev server (Turbopack)
- `npm run build` - Create production build
- `npm run start` - Run production server
- `npm run lint` - Run ESLint
- `npm run typecheck` - Run TypeScript type checks
- `npm run format` - Format with Prettier
- `npm run format:check` - Check formatting

## Environment Variables (names only)

- `NEXT_PUBLIC_API_BASE_URL`
- `NEXT_PUBLIC_APP_NAME`
- `NEXT_PUBLIC_APP_URL`
- `NEXT_PUBLIC_GOOGLE_CLIENT_ID`

## Repository

- Client: this repository
- Server: (to be linked)

## Live Site

- To be added after deployment.
