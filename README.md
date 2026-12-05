# Whisk & Reverie — Artisan Cake Studio

*Sweet moments, beautifully crafted.*

Whisk & Reverie is a full-stack cake shop. Customers can browse, customise and order celebration cakes. The shop team uses a private studio to manage the catalogue, orders and payments.

[Live storefront on Vercel](https://whisk-and-reverie.vercel.app/) · [Frontend source](frontend/)

The storefront uses React 19, Vite 7, Tailwind CSS 4, Motion and React Router 7. The backend is a Laravel 12 JSON API with Sanctum authentication. Local development uses SQLite.

## Features

- **Storefront** — Browse and filter cakes by price, category, occasion and flavour. Save favourites, check out as a guest, and track an order using its number and the email address used at checkout.
- **Cake builder** — Choose the shape, size, flavours and decorations, see a live price estimate and an illustrative preview, and upload a reference photo. Add the design to the bag or request a custom quote.
- **Planning and gifting** — Find ideas with the cake quiz, flavour guide and serving guide. Signed-in customers can save moodboard items and celebration dates. Gift orders support a recipient, card message, wrapping and hidden prices.
- **Admin studio** — At `/studio`, staff can manage orders and custom requests, verify payments, update products and inventory, moderate reviews, and manage customers, vouchers, messages and shop settings. The dashboard and reports summarise order activity.

Prices are in Philippine pesos (PHP), and the API calculates order totals server-side. Checkout supports cash on delivery or pickup and manual payments via GCash, Maya or bank transfer. For electronic payments, customers pay outside the site and submit a transaction reference. Studio staff verify the reference and mark the order paid.

The seed data includes a sample catalogue, reviews and optional demo orders. Sample reviews are labelled in the storefront. Catalogue photos are Unsplash placeholders. [Image credits](IMAGE_CREDITS.md)

## Run locally

Install **PHP 8.3+** with `pdo_sqlite`, **Composer 2**, and **Node.js 22.12+** with npm. The frontend also supports Node.js 20.19 and later releases in the Node 20 line. The PHP test suite uses the `gd` extension to generate test images.

### 1. Start the API

From the repository root, install the backend dependencies and create the local configuration and SQLite file. The PowerShell commands below create each file only if it is missing.

```powershell
cd backend
composer install
if (!(Test-Path .env)) { Copy-Item .env.example .env }
if (!(Test-Path database/database.sqlite)) { New-Item -ItemType File -Path database/database.sqlite }
```

In Bash, use `cp .env.example .env` and `touch database/database.sqlite` to create any missing files.

Set `ADMIN_EMAIL` and `ADMIN_PASSWORD` in `backend/.env` before seeding to create a studio administrator. Use a password of at least 12 characters. Set `SEED_DEMO_ORDERS=false` if you want the sample catalogue without demo orders.

```sh
php artisan key:generate
php artisan migrate --seed
php artisan serve --port=8000
```

Run `key:generate` during initial setup when `APP_KEY` is empty. Check the API at [http://127.0.0.1:8000/api/health](http://127.0.0.1:8000/api/health).

### 2. Start the storefront

In a second terminal, from the repository root:

```sh
cd frontend
npm ci
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). Vite proxies `/api` to `http://127.0.0.1:8000`, so the default setup works without a frontend environment file. Sign in at `/login` with the seeded administrator account, then open `/studio`.

Password-reset emails are written to `backend/storage/logs/laravel.log` with the default `MAIL_MAILER=log` setting. Configure a mailer in `backend/.env` to send emails.

## Tests and checks

Run the backend tests from `backend/`.

```sh
php artisan test
```

Run lint and the production build from `frontend/`. The build generates `sitemap.xml` and `robots.txt` before bundling the app.

```sh
npm run lint
npm run build
```

## Deployment

The production application was deployed from [commit `e7a50fe`](https://github.com/regine032104/Cake-Shop/commit/e7a50fef32bc91cf3a8d90f0e404dbec41a35989).

| Provider | Live service | Deployment or dashboard |
| --- | --- | --- |
| Vercel | [Storefront](https://whisk-and-reverie.vercel.app/) | [Version URL](https://whisk-and-reverie-kn539rczw-promise-bridal-shop.vercel.app/) · [Deployment dashboard](https://vercel.com/promise-bridal-shop/whisk-and-reverie/4PeqiLeHEg873kisPoKnybVEBVTj) |
| Render | [API health](https://whisk-and-reverie-api.onrender.com/api/health) | [Deployment dashboard](https://dashboard.render.com/web/srv-dc9e1i17lnhs73dn4u20/deploys/dep-dca6h9lg1s2s73anmsu0) |
| TiDB Cloud | Production database | [Database instance dashboard](https://tidbcloud.com/tidbs/10231784536012335149/overview?orgId=1372813089209400179) |

The Vercel version URL and provider dashboards may require signing in to the corresponding account.

The deployment uses Vercel for the storefront, Render for the Laravel API, and TiDB Cloud for the MySQL-compatible database. Vercel rewrites `/api/*` to Render, so the storefront can use the default `VITE_API_URL=/api`. The frontend build reads `backend/database/data/catalog.json` to include category and product pages in the sitemap. [Vercel configuration](frontend/vercel.json)

See the [deployment guide](docs/DEPLOYMENT.md) for the Render Docker setup, TiDB migrations, environment variables and release checks.

## Security

- Admin API routes require a Sanctum token and the `admin` role. Public registration creates customer accounts.
- Authentication, orders and uploads are rate-limited. The API validates uploaded JPEG, PNG and WebP images and stores them in the database. Product images can also use HTTPS URLs.
- Use the checked-in `.env.example` files as templates. Keep credentials in local or hosting environment variables and out of git.

## Project structure

| Path | Contents |
| --- | --- |
| [`frontend/`](frontend/) | React storefront, customer account and admin studio |
| [`backend/`](backend/) | Laravel API, pricing and order services, migrations and seeders |
| [`docs/DEPLOYMENT.md`](docs/DEPLOYMENT.md) | Vercel, Render and TiDB deployment guide |
| [`IMAGE_CREDITS.md`](IMAGE_CREDITS.md) | Photo sources and attribution |
