# admin-api

NestJS + Prisma + Postgres backend for the portfolio admin tool.

## Run locally

```bash
cp .env.example .env
docker compose up -d
npm install
npx prisma migrate dev --name init
npm run seed
npm run start:dev
```

The API is then on `http://localhost:4000/api`.

`MAIL_DRIVER=console` (the default) prints the sign-in code to this terminal
instead of sending an email — no mail credentials needed for development.

## Sending real emails

| `MAIL_DRIVER` | Needs | Delivers to |
| --- | --- | --- |
| `console` | nothing | nobody — the code is shown on the login screen |
| `smtp` | `SMTP_HOST`, `SMTP_USER`, `SMTP_PASSWORD` | any address |
| `resend` | `RESEND_API_KEY` + a **verified domain** | any address once verified; only your own account email before that |

For Gmail, `SMTP_PASSWORD` must be an [App Password](https://myaccount.google.com/apppasswords)
(requires 2FA on the account) — the normal account password is rejected. Gmail
also rewrites a `From` that isn't the authenticated account, so `MAIL_FROM`
falls back to `SMTP_USER` when unset.

If mail fails the API returns **503** with a user-safe message; the real cause
(bad credentials, refused connection, provider rejection) is in the logs.

With `MAIL_DRIVER=console`, `POST /auth/request-otp` returns the code as
`devCode` in the JSON response and the login screen displays it. This applies in
production too — see `AuthService.isConsoleMode()`.

**That means sign-in is self-service for anyone who knows a registered email
address.** It is the right trade-off only for a shared dashboard holding dummy
data. Set `MAIL_DRIVER` to `brevo`, `resend` or `smtp` and the code stops being
returned automatically, with no other change.

## Endpoints

| Method | Path | Notes |
| --- | --- | --- |
| `GET` | `/api/health` | public |
| `POST` | `/api/auth/request-otp` | public, 5/min |
| `POST` | `/api/auth/verify-otp` | public, 10/min |
| `POST` | `/api/auth/refresh` | public, rotates the refresh token |
| `POST` | `/api/auth/logout` | public, revokes the refresh token |
| `GET` | `/api/auth/me` | any signed-in user |
| `GET` | `/api/dashboard/summary` | KPIs, 12-month cashflow, upcoming filings |
| `GET/POST/PATCH/DELETE` | `/api/investments` | `GET /options` for dropdowns; `GET /:id` includes children |
| `GET/POST/PATCH/DELETE` | `/api/assets` | |
| `GET/POST/PATCH/DELETE` | `/api/transactions` | |
| `GET/POST/PATCH/DELETE` | `/api/distributions` | `netAmount` derived when omitted |
| `GET/POST/PATCH/DELETE` | `/api/filings` | |
| `GET/POST/PATCH/DELETE` | `/api/users` | ADMIN only |

Every list endpoint accepts `?page=&pageSize=&q=&sort=&order=` plus its own
filters (see the `*QueryDto` in each module).

## Roles

| Role | Read | Create / edit | Delete | Manage users |
| --- | --- | --- | --- | --- |
| `VIEWER` | yes | no | no | no |
| `EDITOR` | yes | yes | no | no |
| `ADMIN` | yes | yes | yes | yes |

## First login

There is no signup. `BOOTSTRAP_ADMIN_EMAILS` lists addresses that are
auto-provisioned as `ADMIN` the first time they request a code. Everyone else
must be added from the Users screen first — a request for an unknown address
returns the same success response but sends nothing.

## Deploying to Render

`render.yaml` is a working blueprint. After the first deploy, set
`CORS_ORIGINS` to the Vercel URL and `BOOTSTRAP_ADMIN_EMAILS` to your address,
then switch `MAIL_DRIVER` to `resend` and add `RESEND_API_KEY` / `MAIL_FROM`.

Two free-tier caveats: the service sleeps after ~15 minutes idle (the first
request takes about 30 seconds), and free Render Postgres instances expire
after 30 days.

## Notes

- Money is `Decimal(18,2)` in Postgres and arrives as a **string** in JSON.
  The frontend coerces with `toNumber()` in `lib/format.ts`.
- Amounts are stored positive; `Transaction.direction` carries the sign.
- Dashboard totals are summed across currencies with no FX conversion.
- `prisma/seed.ts` deletes and rebuilds all domain data, but only upserts users.
