/**
 * Writes public/sitemap.xml and public/robots.txt before each build.
 *
 * The site URL comes from SITE_URL, or from Vercel's VERCEL_PROJECT_PRODUCTION_URL
 * at build time. Product and category pages are read from the same catalogue file
 * the backend seeds from, so the sitemap matches the shop without calling the API.
 */
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const publicDir = resolve(here, "../public");
const catalogPath = resolve(here, "../../backend/database/data/catalog.json");

const rawUrl = process.env.SITE_URL || (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : "http://localhost:3000");
const site = rawUrl.replace(/\/$/, "");

// Same rules as Laravel's Str::slug for the names we use.
const slug = (s) =>
  s
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/@/g, " at ")
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, "")
    .trim()
    .replace(/[\s-]+/g, "-");

const STATIC = [
  ["/", "1.0", "weekly"],
  ["/shop", "0.9", "daily"],
  ["/occasions", "0.8", "weekly"],
  ["/collections", "0.8", "weekly"],
  ["/design-your-cake", "0.9", "monthly"],
  ["/find-your-cake", "0.7", "monthly"],
  ["/flavors", "0.7", "monthly"],
  ["/size-guide", "0.6", "monthly"],
  ["/gift-a-cake", "0.7", "monthly"],
  ["/track", "0.4", "yearly"],
  ["/about", "0.6", "monthly"],
  ["/contact", "0.5", "yearly"],
  ["/faq", "0.6", "monthly"],
  ["/delivery", "0.5", "monthly"],
  ["/privacy", "0.2", "yearly"],
  ["/terms", "0.2", "yearly"],
];

let catalog = { categories: [], products: [] };
try {
  catalog = JSON.parse(readFileSync(catalogPath, "utf8"));
} catch {
  console.warn(`[seo] ${catalogPath} not found; writing a sitemap of static pages only.`);
}

const today = new Date().toISOString().slice(0, 10);
const entries = [
  ...STATIC.map(([path, priority, freq]) => ({ path, priority, freq })),
  ...catalog.categories.map((c) => ({ path: `/shop/${c.slug}`, priority: "0.7", freq: "weekly" })),
  ...catalog.products.map((p) => ({ path: `/cakes/${slug(p.n)}`, priority: "0.8", freq: "weekly" })),
];
const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;");

const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${entries.map((e) => `  <url><loc>${esc(site + e.path)}</loc><lastmod>${today}</lastmod><changefreq>${e.freq}</changefreq><priority>${e.priority}</priority></url>`).join("\n")}
</urlset>
`;

const robots = `User-agent: *
Allow: /
Disallow: /studio
Disallow: /account
Disallow: /checkout
Disallow: /cart
Disallow: /order/
Disallow: /reset-password

Sitemap: ${site}/sitemap.xml
`;

writeFileSync(resolve(publicDir, "sitemap.xml"), xml);
writeFileSync(resolve(publicDir, "robots.txt"), robots);
console.log(`[seo] sitemap.xml (${entries.length} URLs) and robots.txt written for ${site}`);
