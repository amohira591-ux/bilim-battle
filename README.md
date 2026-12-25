# BILIM BATTLE

> Bilimingni sinab ko'r. Raqiblaringni yeng!

An Uzbek-language, real-time multiplayer quiz platform. Next.js 16 (App Router, JSX), Tailwind CSS 4, Framer Motion, Supabase (Postgres, Realtime, Auth) and Google Gemini.

## 1. Set up Supabase

1. Create a project at [supabase.com](https://supabase.com).
2. Apply the migrations, in either of two ways:
   - **CLI:** `npx supabase login`, `npx supabase link --project-ref <ref>`, `npx supabase db push`
   - **SQL Editor:** run the three files in `supabase/migrations/` in filename order, one at a time.
3. Under **Authentication → URL Configuration**, set the Site URL to your domain and add `https://<your-domain>/auth/callback` and `http://localhost:3000/auth/callback` to the redirect URLs (used by the sign-up confirmation email).

## 2. Environment variables

Copy `.env.example` to `.env.local`:

| Variable | Where to find it | Visible in browser |
| --- | --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase → Project Settings → API | yes |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | anon / publishable key | yes, protected by RLS |
| `SUPABASE_SERVICE_ROLE_KEY` | service_role / secret key | **never** |
| `GEMINI_API_KEY` | [Google AI Studio](https://aistudio.google.com/apikey) | **never** |
| `GEMINI_MODEL` | optional, defaults to `gemini-3.8-flash` | no |

Everything except AI generation works without a Gemini key.

## 3. Install, seed, create an admin

```bash
npm install
npm run seed
npm run admin:create -- you@example.com a-strong-password
npm run dev
```

- `seed` adds 10 challenges with 150 questions. It is idempotent: rerunning creates no duplicates and keeps admin edits. Questions you deleted are restored. Without Node, run `supabase/seed/seed.sql` in the SQL Editor instead.
- `admin:create` creates the user, or promotes an existing one without touching their password.

## 4. Deploy to Vercel

1. Push the project to GitHub and import it at [vercel.com/new](https://vercel.com/new) (Next.js is detected automatically).
2. Under **Settings → Environment Variables**, add the variables from step 2 for Production and Preview. Do not prefix the two secret keys with `NEXT_PUBLIC_`.
3. Deploy. After changing a variable, redeploy, because `NEXT_PUBLIC_*` values are baked in at build time.
4. Put the final domain into the Supabase URL configuration (step 1.3).

Choose a Vercel function region close to your Supabase region: every answer is one round trip between them.

## How it works

- **Postgres is the referee.** Joining, starting, answering, scoring and phase changes are SQL functions in `20260101000003_game_engine.sql`. They lock the room row, use the database clock and can only be called by the server (`service_role`).
- **Realtime is one-way.** Each change is broadcast by the database to the private channel `room:<id>`. Clients can listen but have no permission to send. The correct answer is included only in the reveal phase.
- **No background worker.** When a phase timer ends, any participant calls `/tick`; the database checks the time, so early or repeated calls do nothing. The game continues if the host disconnects.
- **Reconnection.** Player and host identities are random tokens in httpOnly cookies, stored hashed. State is also polled every 10 s, or every 2 s while Realtime is down.
- **AI batches.** The browser requests up to 8 questions at a time. The server validates each one, asks again for whatever is missing (3 attempts, 50 s budget) and returns exactly the requested count or an error.

Scoring: `base + speedBonus × remaining time share + streak bonus`; wrong answers score 0. Team score is the average of its members. All values are editable in `/admin/settings`.

```
src/app          pages and API routes
src/components   ui, game, dashboard, questions, challenge, layout
src/lib          supabase, gemini, game tokens, validation, errors
src/services     server queries and the browser API client
src/data         the 150 starter questions (after editing: npm run seed:sql)
supabase         migrations and seed scripts
```

## Tests

```bash
npm run lint
npm test
npm run test:game
```

`test:game` plays real games over HTTP and Realtime, so it needs a running server and writes rooms to the database. It refuses to run against a non-local Supabase unless `ALLOW_REMOTE=1` is set. For a local Supabase (Docker required): `npx supabase start`.

To exercise AI generation without a key, run `node tests/integration/gemini-mock.mjs` and set `GOOGLE_GEMINI_BASE_URL=http://127.0.0.1:4599` with any `GEMINI_API_KEY`.

## Statik sayt (GitHub Pages)

`web/` — serversiz ishlaydigan variant: xuddi shu komponentlar, o'yin serveri esa Supabase Edge Function (`supabase/functions/game`).

- Yig'ish: `npm run build:web` → `web/dist` (tayyor sayt `gh-pages` shoxida turadi).
- Supabase manzili va ochiq kaliti: `web/src/config.js`.
- Edge Function'ni joylash: `supabase functions deploy game --no-verify-jwt` (o'yinchi va boshlovchini funksiya o'zi token orqali tekshiradi).
- Bu variantda admin panel, hisob ochish va AI savol yaratish yo'q; ular Next.js variantida.
