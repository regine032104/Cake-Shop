# Deploying Whisk & Reverie

| Component | Hosting | Source |
|---|---|---|
| [Storefront](https://whisk-and-reverie.vercel.app) | Vercel | Vite build from frontend/ |
| [Laravel API](https://whisk-and-reverie-api.onrender.com/api/health) | Render | Dockerfile in backend/ |
| Production database | TiDB Cloud Starter, AWS Singapore | MySQL-compatible database whisk_and_reverie |

The storefront proxies /api/* through Vercel to Render. The browser uses the storefront origin and the default VITE_API_URL of /api.

## Database

Use a MySQL-compatible TiDB Cloud instance. The public endpoint requires TLS and normally uses port 4000. Use the full prefixed TiDB SQL username. Keep the TiDB management API key separate from SQL credentials.

Run schema migrations from a machine that can reach TiDB. In backend/, set the DB_* variables below in the terminal session, with a separate SQL account that can run schema migrations. Set MYSQL_ATTR_SSL_CA to the local CA bundle and run php artisan migrate --force. To initialise an empty database for a demo, set ADMIN_EMAIL and ADMIN_PASSWORD, then run php artisan db:seed --force. Set SEED_DEMO_ORDERS=true for sample orders. Existing shops should migrate their data and run schema migrations without rerunning the catalogue seed.

## Render API

Use a Docker web service in Singapore with ./backend as the Docker context, ./backend/Dockerfile as the Dockerfile path and /up as the health check. The container listens on port 8080. Configure these variables on Render.

| Variable | Value |
|---|---|
| APP_ENV and APP_DEBUG | production and false |
| APP_KEY | Existing Laravel app key for a redeploy, or a generated key for a new install |
| APP_URL | Render API origin |
| FRONTEND_URL and CORS_ALLOWED_ORIGINS | Vercel storefront origin |
| DB_CONNECTION | mysql |
| DB_HOST, DB_PORT, DB_DATABASE, DB_USERNAME, DB_PASSWORD | TiDB SQL connection details for the app account |
| MYSQL_ATTR_SSL_CA | /etc/ssl/certs/ca-certificates.crt |
| LOG_CHANNEL, SESSION_DRIVER, CACHE_STORE, QUEUE_CONNECTION | stderr, array, database, sync |

The API account can read and write data in the shop database. Use the separate migration account for schema changes. Set MAIL_* on Render to deliver password-reset emails through a mail provider. The app otherwise uses its log mailer.

## Vercel storefront

Connect the GitHub repository. Set the Root Directory to frontend, the framework preset to Vite, and enable **Include source files outside of the Root Directory** so the sitemap generator can use the backend catalogue. The default production domain supplies the sitemap origin. Set SITE_URL if you use a custom domain. If the Render service URL changes, update the API rewrite in frontend/vercel.json before deploying the storefront.

## Release checks

- Check /up on Render and /api/health from the Vercel storefront.
- Open /shop directly and confirm categories and products load. Check /sitemap.xml and /robots.txt.
- Sign in and open /studio to verify the admin can view the catalogue and orders.
- For a test shop, place a pickup order and confirm it appears in the tracker and studio.
