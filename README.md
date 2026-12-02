# AG·SORA website

Next.js (App Router) marketing site in Indonesian, English and Chinese.

```bash
npm install
npm run dev      # http://localhost:3000
npm run build
npm run lint
```

## Environment

Copy `.env.example` to `.env.local`. Everything is optional in development;
features that need a variable quietly do nothing without it.

| Variable | Used for |
|---|---|
| `PGHOST`, `PGPORT`, `PGDATABASE`, `PGUSER`, `PGPASSWORD` | PostgreSQL database `agsora_web` (leads, dashboard, blog view counts) |
| `PRIVATE_STORAGE_DIR` | Private uploaded documents |
| `NEXT_PUBLIC_GA_ID` | Google Analytics 4 + conversion events |
| `NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION` | Search Console verification |
| `RESEND_API_KEY`, `LEAD_NOTIFY_EMAIL`, `LEAD_FROM_EMAIL` | Email alert for each new lead |

## Database

The schema is generated from `supabase/migrations/` into
`deploy/postgres/schema.sql` (`node scripts/build-postgres-schema.mjs`). Apply it
only to an empty `agsora_web` database. `deploy/postgres/copy-data.sh` copies the
existing Supabase data into it during the cutover.

Tests: `node --test scripts/tests/*.test.mjs` (set `PG_INTEGRATION=1` with a
disposable PostgreSQL to include the integration test).

## Lead flow

Contact form → opens WhatsApp with a prefilled message **and** posts the lead
to `/api/lead` (stored in `public.leads`, optional email alert). Price cards,
the estimator and service pages link to `/contact?plan=<id>&from=<page>`.

Conversion events sent to GA4: `generate_lead`, `quote_click`,
`whatsapp_click`, `email_click`. Mark them as key events in GA4.
