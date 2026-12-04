# Deploying Whisk & Reverie

Production runs as **two Vercel projects from this one repository**, plus a **Supabase Postgres** database:

| Piece | Vercel root directory | What it serves |
|---|---|---|
| `whisk-and-reverie-api` | `backend` | Laravel API on the `vercel-php` serverless runtime |
| `whisk-and-reverie` | `frontend` | Static React build. `/api/*` is rewritten to the API project, and every other path falls back to `index.html` |

Because the storefront rewrites `/api` to the API, the browser only ever talks to one origin. You need no CORS
configuration for the main site, and the frontend keeps `VITE_API_URL=/api`.

## Current production

| | URL |
|---|---|
| Storefront | https://whisk-and-reverie.vercel.app |
| API | https://whisk-and-reverie-api.vercel.app (health: `/api/health`) |
| Database | Supabase project `whisk-and-reverie` (Singapore), session pooler, app role `wr_app` |

Both Vercel projects are in the `promise-bridal-shop` scope. The API function runs in Singapore (`sin1`), next to the
database. The projects are **not** connected to GitHub, so a push does not redeploy. Use the Vercel CLI as described in
"Redeploying with the Vercel CLI" below.

Production secrets (`APP_KEY`, `DB_PASSWORD` and the admin password) live only in Vercel and in the git-ignored
`backend/.env.production.local` on the deploying machine. Never commit that file.

## 1. Database (Supabase)

1. Create a Supabase project. The free tier is enough for a demo; check the current pricing before creating it.
2. Open **Connect → Session pooler** and note the host, port (`5432`), database (`postgres`), user
   (`postgres.<project-ref>`) and password. Use the *session* pooler: serverless functions cannot rely on IPv6 to the
   direct host.
3. Keep the password out of the repository. You will paste it only into Vercel's environment variables and, for the
   one-off migration, into a terminal session.

## 2. API project (`backend/`)

`backend/vercel.json` already configures the runtime (`vercel-php@0.7.4`), routes every request to `api/index.php`,
and points Laravel's caches, logs and compiled views at `/tmp`. The deployment filesystem is read-only, and uploaded
images live in the database, so the API never needs a disk.

Set these **environment variables** on the API project (Production):

| Variable | Value |
|---|---|
| `APP_NAME` | `Whisk & Reverie` |
| `APP_ENV` | `production` |
| `APP_DEBUG` | `false` |
| `APP_KEY` | output of `php artisan key:generate --show` (keep it secret) |
| `APP_URL` | the API's production URL |
| `FRONTEND_URL` | the storefront's production URL (used in password-reset links) |
| `CORS_ALLOWED_ORIGINS` | the storefront's production URL |
| `DB_CONNECTION` | `pgsql` |
| `DB_HOST` / `DB_PORT` / `DB_DATABASE` / `DB_USERNAME` / `DB_PASSWORD` | Supabase session-pooler values |
| `DB_SSLMODE` | `require` |
| `ADMIN_EMAIL` / `ADMIN_PASSWORD` | the studio administrator (password of 12+ characters). Only needed when seeding |
| `SEED_DEMO_ORDERS` | `true` for a demo, `false` for a real shop |
| `MAIL_*` | SMTP settings, if password-reset emails should actually be sent |

Then deploy: import the repository in Vercel with root directory `backend`, or run `vercel deploy --prod` from
`backend/`. Check that `https://<api-domain>/up` returns 200 and `https://<api-domain>/api/health` returns JSON.

## 3. Run migrations and seed (once, from your machine)

Vercel functions cannot run Artisan commands, so run them locally against the production database. Set the variables
**in the terminal session only**; do not write them to `.env`:

```powershell
cd backend
$env:DB_CONNECTION="pgsql"; $env:DB_HOST="<pooler-host>"; $env:DB_PORT="5432"; $env:DB_DATABASE="postgres"
$env:DB_USERNAME="postgres.<project-ref>"; $env:DB_PASSWORD="<password>"; $env:DB_SSLMODE="require"
$env:ADMIN_EMAIL="<admin email>"; $env:ADMIN_PASSWORD="<12+ character password>"
php artisan migrate --force
php artisan db:seed --force
```

Seeding is idempotent: catalogue rows are matched by slug, and the admin account by email.

## 4. Storefront project (`frontend/`)

`frontend/vercel.json` holds the `/api` rewrite, the SPA fallback, long-term caching for hashed assets and basic
security headers. If the API project has a different domain from `whisk-and-reverie-api.vercel.app`, update the
rewrite's `destination` first.

Environment variables (optional):

| Variable | Value |
|---|---|
| `SITE_URL` | canonical storefront URL, used for `sitemap.xml` and `robots.txt`. Defaults to Vercel's production domain |

Import the repository with root directory `frontend`. Keep **Include files outside the root directory** enabled, so the
sitemap generator can read `backend/database/data/catalog.json`. Then deploy.

## Redeploying with the Vercel CLI

Run these from the repository root after `npx vercel login`. The `.vercelignore` files keep `.env*`, `vendor/` and
`node_modules/` out of every upload.

```powershell
# API: uploads backend/ only; Vercel installs Composer packages with vercel-php
cd backend
npx vercel link --yes --project whisk-and-reverie-api
npx vercel deploy --prod
cd ..

# Storefront: deploy from the repository root. The project root directory is "frontend",
# and the build reads backend/database/data/catalog.json to generate sitemap.xml
npx vercel link --yes --project whisk-and-reverie
npx vercel deploy --prod
```

The API entry point `api/index.php` sets `SCRIPT_NAME` to `/index.php`. Without that, Laravel would treat `/api` as
the base path, and every `/api/*` route would return 404 on Vercel.

## 5. Verify

- [ ] Home, shop and a product page load, with images, on desktop and phone.
- [ ] Add to bag, then check out with cash on delivery. A confirmation page appears with an order number.
- [ ] `/track` finds that order with its email address.
- [ ] Sign in as the admin, open `/studio`, and see the order on the dashboard.
- [ ] `/sitemap.xml` and `/robots.txt` use the production domain.

## Payments

Only manual methods are enabled: cash, GCash, Maya and bank transfer, each with a reference number checked by a
person. Enter your real account details in **Studio → Business & payments**. The site never charges cards or wallets.
To accept online payments, you need a provider account (for example PayMongo or Xendit) and its API keys, stored as
environment variables. That is a separate integration.
