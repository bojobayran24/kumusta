# KUMUSTA

KUMUSTA is a private wellness circle app for small trusted groups. It centers on daily pulse check-ins, quiet support, and text-only one-on-one conversations.

## Current Scope

- Next.js 14 App Router scaffold
- Warm landing page aligned with the product concept
- MVP workspace screen for pulses, journal, and self-check UI
- Sign-in and signup flow wired to Supabase magic links
- Auth API route handlers for `/api/auth/signin` and `/api/auth/signup`
- SSR auth confirmation route and sign-out route
- Security middleware with session refresh and production headers
- Health endpoint at `/api/health`

## Local Setup

1. Install dependencies:

```bash
npm install
```

2. Copy environment values from `.env.example` into `.env.local` and replace the placeholder Supabase keys.

	This workspace already includes the remote project migrations under `supabase/migrations`.

3. Start the development server:

```bash
npm run dev
```

4. Open `http://localhost:3000`.

## Routes

- `/` landing page and product overview
- `/signin` sign-in shell for future auth handlers
- `/workspace` protected app shell with live Supabase reads
- `/api/health` health check endpoint
- `/api/auth/signin` POST magic-link sign-in endpoint
- `/api/auth/signup` POST signup endpoint with validation and rate limiting
- `/auth/confirm` OTP confirmation route for SSR session exchange

## Recommended Next Steps

1. Add circle creation, invite, and join flows on top of the new schema.
2. Replace the remaining placeholder pulse and journal panels with real tables and writes.
3. Add profile completion for first-time users so usernames move from auth metadata into `profiles`.
4. Add CSRF token verification on state-changing cookie-auth flows.
