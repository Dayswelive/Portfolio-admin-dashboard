# Portfolio Admin — internal dashboard

Two independent apps, deployable separately:

| Folder | Stack | Deploy target |
| --- | --- | --- |
| [`admin-api/`](admin-api) | NestJS 11 + Prisma 6 + Postgres | Render |
| [`admin-web/`](admin-web) | Next.js 15 (App Router) + Tailwind 4 | Vercel |

Auth is email OTP — no passwords anywhere. Access is invite-only.

## Get it running (first time, ~5 minutes)

Four commands, in two terminals.

**Terminal 1 — backend**

```bash
cd admin-api && cp .env.example .env && docker compose up -d && npm install && npx prisma migrate dev --name init && npm run seed && npm run start:dev
```

**Terminal 2 — frontend**

```bash
cd admin-web && cp .env.local.example .env.local && npm install && npm run dev
```

Then open http://localhost:3000 and enter `suryansh.dev@regenera.earth`.

**The 6-digit code appears on the login screen itself** and is pre-filled — just
click "Verify and sign in". No email account, and no hunting through terminals.

This happens only when `NODE_ENV` is not `production` **and**
`MAIL_DRIVER=console`. With either condition unmet the API omits the code
entirely and the login screen behaves normally. The code is also still printed
in the backend terminal in a box.

To change which address is the bootstrap admin, edit `BOOTSTRAP_ADMIN_EMAILS`
in `admin-api/.env`.

### No Docker?

Use a free hosted Postgres instead of `docker compose up -d`: create a database
on [Neon](https://neon.tech) or Supabase and put its connection string in
`DATABASE_URL` in `admin-api/.env`. Everything else is unchanged.

## What is in it

Five related entities, full CRUD on each:

```
Investment ──┬── Asset ──┐
             ├── Transaction (also links directly to an Asset)
             ├── Distribution
             └── Filing
```

- **Investments** — vehicle, status, committed vs invested, ownership %, jurisdiction, dates
- **Assets** — what an investment holds; type, quantity, cost basis, valuation
- **Finances** — every cash movement, in or out, optionally tied to an asset
- **Distributions** — gross, withholding, net (auto-computed), declared/approved/paid
- **Filings** — tax, regulatory, KYC, audit; due dates and overdue flags
- **Users** — who can sign in, at which role
- **Overview** — KPI tiles, 12-month cashflow bars, valuation by asset type, upcoming filings

Each list screen has search, per-field filters, sortable columns, paging, and
create/edit/delete. An investment's detail page repeats those lists scoped to it.

Roles: `VIEWER` reads, `EDITOR` also writes, `ADMIN` also deletes and manages users.

## Where to make changes

Almost all UI change is one file: `admin-web/lib/resources.ts`. Columns, form
fields, filters and labels for all six screens are declared there, and one
generic component renders them. Adding a field is: Prisma model → API DTO → one
line in `resources.ts`.

Colours live in the `@theme` block at the top of `admin-web/app/globals.css`.

## Deploying

Backend first, so you know its URL.

1. **Render** — `admin-api/render.yaml` is a working blueprint (New → Blueprint).
   After the first deploy set `BOOTSTRAP_ADMIN_EMAILS`, and switch
   `MAIL_DRIVER` to `resend` with `RESEND_API_KEY` + a verified `MAIL_FROM`.
2. **Vercel** — import the repo with root directory `admin-web`, set
   `NEXT_PUBLIC_API_URL` to `https://<service>.onrender.com/api`.
3. Back on Render, set `CORS_ORIGINS` to the Vercel URL. Redeploy the API.

Free-tier realities worth knowing before you rely on it: the Render service
sleeps after ~15 minutes idle so the first request takes ~30 seconds, and free
Render Postgres expires after 30 days — use Neon or Supabase for the database if
you want it to outlive that.

## Known gaps

Called out rather than hidden — none of these block using the tool:

- **Mixed currencies are summed without FX conversion.** Dashboard totals add
  USD and EUR figures together. Fine as a sense of scale, wrong as a valuation.
  A real fix means storing a base-currency amount per row.
- **Tokens are in `localStorage`**, not httpOnly cookies. Reasoning in
  `admin-web/README.md`.
- **No file uploads.** Filings hold a `documentUrl` you paste in — a link to
  Drive is the intended workflow.
- **No audit trail.** You can see `createdAt`/`updatedAt` but not who changed
  what.
- **No automated tests.** Both apps typecheck and build, and the flows below
  were verified by hand against a real database — but nothing is guarded against
  regression.

## Local setup as verified on this machine

- Database: the existing local Postgres 16 on **5432**, database
  `admin_dashboard`, user `postgres`. Docker was not used.
- API port is **4100**, not 4000 — another node process on this machine already
  owns 4000. `admin-web/.env.local` points at `http://localhost:4100/api`.

Verified end to end: OTP request → code in the API terminal → verify → dashboard;
wrong code with attempts remaining; OTP replay rejected; refresh-token rotation
with the old token rejected; unknown email leaking nothing; create / search /
sort / filter / edit / delete from the browser; distribution `netAmount`
recomputation; last-admin and self-delete guards; duplicate-email conflict.
