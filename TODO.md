# 💬 KUMUSTA

*An open‑source private wellness circle with a built‑in real‑time messenger — genuine check‑ins, text only, with reactions.*

---

## 📘 Concept

**KUMUSTA** (Filipino for “How are you?”) is a lightweight, privacy‑first app that helps small groups of trusted people (max 5) stay meaningfully connected. Every day, each member sends a **Pulse** — a simple status update. When someone signals they need support, any member can initiate a **1‑on‑1 private text chat** directly inside the app. Messages support **emoji reactions** for a lightweight, low‑pressure interaction. No feeds, no algorithms, no file uploads — just words and reactions.

---

## 🎯 Why This Is Unique & Truly Helpful

- **No generic habit trackers or gamified systems.** Focused on genuine human check‑ins.
- **Fully integrated real‑time text messenger with reactions.** No need for external chat apps.
- **Pulse system** reduces the barrier to express how you're doing.
- **Text‑only by design** — avoids storage bloat, respects privacy, keeps interactions simple and fast.
- **Professional & modern design** — clean, warm, human‑centered. No sci‑fi, no AI aesthetics.
- **Open‑source & self‑hostable** — full privacy, auditable, you own your data.

---

## 🧰 Technology Stack

| Layer             | Technology                                                   |
|-------------------|--------------------------------------------------------------|
| **Frontend**      | Next.js 14 (App Router) + TypeScript, Tailwind CSS, shadcn/ui|
| **Mobile**        | PWA (Progressive Web App)                                    |
| **Backend/Auth**  | Supabase — Auth, PostgreSQL, Realtime, Edge Functions        |
| **Real‑time**     | Supabase Realtime (Broadcast + Presence)                     |
| **Optional**      | Laravel (admin panel, heavy queues, advanced analytics)      |
| **Notifications** | Web Push API (via service workers)                           |
| **Encryption**    | Client‑side encryption for journal entries; TLS + RLS        |

---

## 📁 Database Schema (Supabase PostgreSQL)

### `profiles` (extends `auth.users`)
| Column     | Type   | Description                 |
|------------|--------|-----------------------------|
| id         | uuid   | PK, FK → auth.users         |
| username   | text   | unique                      |
| avatar_url | text   | (optional, can be initials) |
| created_at | timestamptz |                        |

### `circles`
| Column     | Type   | Description          |
|------------|--------|----------------------|
| id         | uuid   | PK                   |
| name       | text   |                      |
| owner_id   | uuid   | FK → profiles.id     |
| created_at | timestamptz |                |

### `circle_members`
| Column     | Type   | Description                          |
|------------|--------|--------------------------------------|
| circle_id  | uuid   | FK → circles.id                      |
| user_id    | uuid   | FK → profiles.id                     |
| joined_at  | timestamptz |                                 |
| role       | text   | 'owner' or 'member'                  |
| *(unique constraint on circle_id, user_id)* |

### `daily_pulses`
| Column     | Type   | Description                                     |
|------------|--------|-------------------------------------------------|
| id         | uuid   | PK                                              |
| user_id    | uuid   | FK → profiles.id                                |
| pulse_date | date   | unique per (user_id, pulse_date)                |
| pulse_type | text   | 'good', 'tired', 'quiet', 'need_support'        |
| created_at | timestamptz |                                          |

### `direct_messages`
| Column          | Type   | Description                                        |
|-----------------|--------|----------------------------------------------------|
| id              | uuid   | PK                                                 |
| conversation_id | uuid   | deterministic hash from sorted user IDs            |
| sender_id       | uuid   | FK → profiles.id                                   |
| recipient_id    | uuid   | FK → profiles.id                                   |
| content         | text   | Message body (text only)                           |
| created_at      | timestamptz |                                            |
| read_at         | timestamptz? |                                           |
| *(RLS: user sees rows where sender or recipient)* |

### `message_reactions`
| Column     | Type   | Description                              |
|------------|--------|------------------------------------------|
| id         | uuid   | PK                                       |
| message_id | uuid   | FK → direct_messages.id, ON DELETE CASCADE|
| user_id    | uuid   | FK → profiles.id                         |
| emoji      | text   | Single emoji character                   |
| created_at | timestamptz |                                 |
| *(unique constraint on message_id, user_id, emoji)* |

### `journal_entries`
| Column      | Type   | Description                                      |
|-------------|--------|--------------------------------------------------|
| id          | uuid   | PK                                               |
| user_id     | uuid   | FK → profiles.id                                 |
| entry_date  | date   | unique per (user_id, entry_date)                 |
| prompt      | text   |                                                  |
| response    | text   | Client‑side encrypted text                       |
| shared_with | uuid[] | Array of user IDs if shared                      |
| created_at  | timestamptz |                                          |

### `self_checks`
| Column     | Type    | Description           |
|------------|---------|-----------------------|
| id         | uuid    | PK                    |
| user_id    | uuid    | FK → profiles.id      |
| check_date | date    |                       |
| energy     | integer | 1–5                   |
| stress     | integer | 1–5                   |
| sleep      | integer | 1–5                   |
| created_at | timestamptz |                 |

---

## 🔌 API Endpoints (Next.js Route Handlers + Supabase)

### Auth
- `POST /api/auth/signin`
- `POST /api/auth/signup`

### Circles
- `GET /api/circles`
- `POST /api/circles`
- `POST /api/circles/[id]/invite`
- `POST /api/circles/join`
- `DELETE /api/circles/[id]/members/[userId]`

### Pulses
- `GET /api/pulses?circleId=...&date=...`
- `POST /api/pulses`

### Messages
- `GET /api/conversations`
- `GET /api/messages?with=userId`
- `POST /api/messages` ← body: `{ recipientId, content }`

### Reactions
- `POST /api/messages/[id]/react` ← body: `{ emoji }` (toggle on/off)
- `GET /api/messages/[id]/reactions` ← returns grouped emojis with user IDs

### Journal
- `GET /api/journal?date=...`
- `POST /api/journal`
- `POST /api/journal/[id]/share`

### Self‑Check
- `GET /api/selfcheck?date=...`
- `POST /api/selfcheck`

---

## 🔐 Security Hardening For Production

### Application Security
- Enforce **CSRF protection** on all state‑changing routes (`POST`, `PUT`, `PATCH`, `DELETE`) that rely on cookies or session auth.
- Add **rate limiting** for auth, invites, circle join, message send, reactions, and journal share endpoints.
- Validate and sanitize all user input on both client and server using shared schemas.
- Use strict **authorization checks** on every route handler; never trust client‑supplied IDs alone.
- Keep **RLS enabled on every user table** and test both allowed and denied access paths.
- Prevent spam and abuse with cooldowns for repeated invites, message bursts, and reaction flooding.

### Transport, Session, And Secrets
- Force HTTPS in production and use secure cookies (`HttpOnly`, `Secure`, `SameSite=Lax` or stricter where possible).
- Add security headers: `Content-Security-Policy`, `X-Frame-Options`, `X-Content-Type-Options`, `Referrer-Policy`, and `Permissions-Policy`.
- Store secrets only in environment variables / secret managers; never expose service role keys to the client.
- Rotate API keys and webhook secrets on a regular schedule and immediately after any incident.
- Restrict Supabase keys by usage and separate public, server, and admin responsibilities clearly.

### Monitoring And Recovery
- Add audit logs for sign in, sign up, circle invites, member removal, and suspicious failed actions.
- Monitor auth failures, rate limit hits, unexpected 5xx errors, and unusual messaging spikes.
- Prepare backup and restore procedures for PostgreSQL before launch.
- Add error tracking and alerting for API routes, Edge Functions, and realtime failures.
- Document an incident response flow for account compromise, abuse reports, and data exposure.

### Pre‑Launch Security Checklist
- Run a production review of all auth flows: signup, signin, session refresh, logout, invite acceptance.
- Verify no sensitive data is returned in API responses, logs, or client bundles.
- Test CSRF defenses, rate limiting thresholds, and RLS policies with real negative test cases.
- Confirm journal encryption flow works end to end and plaintext is never persisted unintentionally.
- Review dependency vulnerabilities and patch high / critical findings before deployment.

---

## ⚡ Real‑time Architecture

- **Pulse updates**: `postgres_changes` subscription on `daily_pulses` filtered by circle members.
- **Direct messages**: Subscription on `direct_messages` per conversation. New messages append in real time.
- **Reactions**: Subscription on `message_reactions` to animate emoji adds/removes live.
- **Presence**: Shows who's online in the chat header.

**Edge Functions (cron):**
- Daily 9 AM push reminder to send Pulse.
- Afternoon nudge if someone hasn’t updated.

---

## 🎨 Design System — Modern & Professional

### Philosophy
*Clean, warm, human. Text‑first, no distractions. No sci‑fi, no AI‑generated blobs.*

### Color Palette (Light Mode)
| Role           | Hex       | Tailwind Class   |
|----------------|-----------|------------------|
| Primary        | `#4A7C59` | `primary`        |
| Page Background| `#FAFAF7` | `bg-page`        |
| Card Surface   | `#FFFFFF` | `bg-white`       |
| Border         | `#E0DBD2` | `border-muted`   |
| Text Strong    | `#2C2416` | `text-strong`    |
| Text Soft      | `#5C5347` | `text-soft`      |
| Pulse Good     | `#8CBFA0` | `pulse-good`     |
| Pulse Tired    | `#EDC26E` | `pulse-tired`    |
| Pulse Quiet    | `#B7B0A4` | `pulse-quiet`    |
| Pulse Need     | `#D98C7A` | `pulse-need`     |

### Typography
- **Primary**: Inter (sans‑serif) — all UI.
- **Display**: Playfair Display (serif) — journal prompts only.
- Scale: 2.25rem / 1.5rem / 1rem / 0.875rem, line‑height ≥ 1.5.

### Layout & Components (Mobile‑First)
- **Hero Pulse Card**: large `rounded-3xl` card with subtle shadow, 4 large circle buttons (64px) for the pulse options.
- **Circle Members**: horizontal scroll of avatar rings (48px) colored by latest pulse.
- **Chat Bubbles**: 
  - Received: `bg-surface` (warm gray), `rounded-2xl rounded-tl-md`.
  - Sent: `bg-primary`, `text-white`, `rounded-2xl rounded-tr-md`.
  - Reactions appear as small emoji chips below the message, with a subtle scale animation when added.
- **Bottom Tab Bar**: fixed, white background, outlined icons, active = `primary`.
- **Journal & Self‑Check**: Use clean, spacious cards. Sliders for self‑check (energy/stress/sleep) with emoji anchors.
- **No blue links** — use primary with `underline-offset-4`.
- **Avoid generic pattern** — no flat checklists, no default `shadow-md` everywhere.

### Accessibility
- Contrast ≥ WCAG AA.
- Tap targets ≥ 44px.
- Screen‑reader friendly labels.

---

## 🗂️ Delivery Roadmap

### Status Legend
- `todo` = not started yet
- `doing` = currently in progress
- `blocked` = waiting on dependency / decision
- `done` = finished and verified

### Priority Legend
- `P0` = must ship before public launch
- `P1` = important for stable MVP
- `P2` = post‑launch improvement
- `P3` = optional / expansion work

### Phase 1 — Core MVP (Weeks 1–3)
**Goal:** Circles, daily pulses, real‑time text chat with reactions.

| ID | Task | Priority | Status | Notes |
|----|------|----------|--------|-------|
| MVP-01 | Set up Next.js 14, TypeScript, Tailwind, shadcn/ui, Supabase | P0 | todo | Base project, env setup, linting, formatter |
| MVP-02 | Implement auth flow (magic link, OAuth) | P0 | todo | Include protected routes and session handling |
| MVP-03 | Create database migrations and RLS policies | P0 | todo | Must cover every user-facing table |
| MVP-04 | Build circle management | P0 | todo | Create, invite, join, leave, member removal |
| MVP-05 | Build daily pulse submission and feed UI | P0 | todo | One pulse per day per user |
| MVP-06 | Implement 1-on-1 direct messages | P0 | todo | Text only, realtime sync, read state |
| MVP-07 | Add emoji reactions on messages | P1 | todo | Toggle reactions with realtime updates |
| MVP-08 | Prepare first deploy target | P0 | todo | Vercel or similar with env separation |

### Phase 2 — Wellness & Journaling (Weeks 4–6)

| ID | Task | Priority | Status | Notes |
|----|------|----------|--------|-------|
| WELL-01 | Add daily journal prompts | P1 | todo | Curated prompt source and scheduling |
| WELL-02 | Implement client-side encrypted journal entries | P0 | todo | Plaintext must not persist on server |
| WELL-03 | Allow journal snippet sharing via DM | P1 | todo | Respect encryption and consent flow |
| WELL-04 | Build self-check dashboard | P1 | todo | Energy, stress, sleep sliders |
| WELL-05 | Add push notifications for daily reminders | P1 | todo | Service worker + permission UX |
| WELL-06 | Add quiet hours / Do Not Disturb | P2 | todo | Suppress nudges and alerts |

### Phase 3 — Polish & Community (Weeks 7–10)

| ID | Task | Priority | Status | Notes |
|----|------|----------|--------|-------|
| POL-01 | Add advanced push notifications | P2 | todo | Reaction alerts, message previews |
| POL-02 | Add conversation archiving | P2 | todo | Archive UX and retention rules |
| POL-03 | Run accessibility audit and fixes | P0 | todo | Required before public release |
| POL-04 | Start i18n with Filipino and English | P2 | todo | Copy structure and locale switching |
| POL-05 | Write open-source docs | P1 | todo | CONTRIBUTING, self-hosting, env docs |
| POL-06 | Explore Laravel admin panel | P3 | todo | Optional analytics/admin scope |

### Production Launch Gates

| ID | Gate | Priority | Status | Notes |
|----|------|----------|--------|-------|
| LAUNCH-01 | CSRF protection for all state-changing routes | P0 | todo | Required for cookie/session flows |
| LAUNCH-02 | Rate limiting on auth and write endpoints | P0 | todo | Auth, invites, messages, reactions, journal share |
| LAUNCH-03 | Security headers and secure cookie policy | P0 | todo | CSP, HSTS, frame/content/referrer protections |
| LAUNCH-04 | Secrets and key handling review | P0 | todo | No service-role leakage to client |
| LAUNCH-05 | Error tracking, logs, and abuse monitoring | P0 | todo | Auth failures, 5xx spikes, unusual write volume |
| LAUNCH-06 | Database backup and restore drill | P0 | todo | Validate recovery before go-live |
| LAUNCH-07 | Negative testing for auth and RLS | P0 | todo | Confirm denied access stays denied |
| LAUNCH-08 | Dependency and supply-chain review | P0 | todo | Patch high and critical findings |

### Suggested Execution Order

1. Finish `MVP-01` to `MVP-03` first because every app feature depends on auth, schema, and RLS.
2. Build `MVP-04` to `MVP-07` next to complete the usable core loop.
3. Complete `LAUNCH-01` to `LAUNCH-08` before public deployment, not after launch.
4. Move to `WELL-*` once the MVP loop is stable in staging.
5. Treat `POL-*` as polish and expansion, except `POL-03` which should happen before launch.

### Recommended First Sprint

- [ ] Initialize app repo and environment config.
- [ ] Connect Supabase project and auth provider settings.
- [ ] Write first database migration for `profiles`, `circles`, `circle_members`.
- [ ] Add base RLS policies and verify denied access cases.
- [ ] Build auth screens and protected app shell.
- [ ] Create circle creation and invite flow.
- [ ] Define shared validation schemas for API payloads.
- [ ] Add baseline rate limiting and request logging before exposing public endpoints.

---

## 📱 Example Mobile Flow

1. **Ana** opens the app, sees the Hero Pulse Card: *“How are you feeling?”* She taps **💚 Good**.
2. She scrolls her circle: **Ben** has a **❤️ Need Support** ring. She taps his avatar, then “Start conversation”.
3. Chat opens. She types: “KUMUSTA, Ben? What’s up?” He replies, she long‑presses his message and adds a 🤗 reaction.
4. After the conversation, she opens the Daily Prompt card, writes a short journal entry. She taps “Share” and sends the text to Ben.
5. Before sleeping, she does a quick self‑check (energy 3, stress 4, sleep 2) — the data stays private.

---

## 🤝 Contributing

**KUMUSTA** is MIT‑licensed. We welcome contributions:
- Bug reports & feature requests
- Translations
- Accessibility improvements
- Encryption & security audits

See `CONTRIBUTING.md` (to be added).

---

**Repository:**  
**License:** MIT
