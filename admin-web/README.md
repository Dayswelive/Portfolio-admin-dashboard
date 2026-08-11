# admin-web

Next.js (App Router) frontend for the portfolio admin tool.

## Run locally

Start `admin-api` first, then:

```bash
cp .env.local.example .env.local
npm install
npm run dev
```

Open `http://localhost:3000` and enter your email. With the API in local console
mail mode the code is shown on the login screen and pre-filled, so you can click
straight through. It is also printed in the backend terminal.

## Structure

```
app/
  login/page.tsx           email -> code, two steps
  (app)/layout.tsx         auth gate + sidebar shell
  (app)/dashboard          KPIs, cashflow chart, upcoming filings
  (app)/investments        list + [id] detail with child tabs
  (app)/assets             |
  (app)/transactions       | all six list screens are the same component,
  (app)/distributions      | configured from lib/resources.ts
  (app)/filings            |
  (app)/users              |
components/
  resource-page.tsx        list + search + filters + paging + CRUD modals
  record-form.tsx          form generated from a FieldDef[]
  cell.tsx                 renders one table cell per ColumnDef.kind
lib/
  resources.ts             <- the file to edit to add a field or a resource
  api.ts                   fetch wrapper, token storage, refresh-on-401
  auth.tsx                 AuthProvider / useAuth
```

## Adding a field

Add it to the Prisma model, add it to the resource's DTOs in the API, then add
one entry to `columns` and/or `fields` in `lib/resources.ts`. No new components
are needed.

## Adding a whole resource

Define a `ResourceDef` in `lib/resources.ts`, add a four-line page under
`app/(app)/<name>/page.tsx`, and add a nav entry in `components/app-shell.tsx`.

## Auth model

Access and refresh tokens are held in `localStorage` and sent as
`Authorization: Bearer`. httpOnly cookies would be stronger, but Vercel →
Render is cross-site, so they would need `SameSite=None; Secure` and would not
work over plain `http` locally. For an internal, invite-only tool behind email
OTP this is the trade-off taken — worth revisiting if the tool ever holds data
you would not want exposed by an XSS bug.

The `(app)` layout redirect is cosmetic; the API enforces every rule.

## Deploying to Vercel

1. Import the repo, set the root directory to `admin-web`.
2. Set `NEXT_PUBLIC_API_URL` to `https://<your-render-service>.onrender.com/api`.
3. Deploy, then add the resulting Vercel URL to `CORS_ORIGINS` on Render.

`NEXT_PUBLIC_*` values are inlined at build time, so changing it needs a
redeploy, not just a restart.

## Re-skinning

Every colour comes from the `@theme` block at the top of `app/globals.css`.
Change the values there and the whole tool follows.
