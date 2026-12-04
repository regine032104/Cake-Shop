/**
 * Image URL helpers. Catalogue photos come from the Unsplash CDN, which resizes on
 * the fly and serves WebP/AVIF when the browser supports it (auto=format).
 */
const isUnsplash = (url) => typeof url === "string" && url.startsWith("https://images.unsplash.com/");

export function imageUrl(url, width = 800, { height, quality = 72 } = {}) {
  if (!isUnsplash(url)) return url;
  const params = new URLSearchParams({ auto: "format", fit: "crop", w: String(width), q: String(quality) });
  if (height) params.set("h", String(height));
  return `${url.split("?")[0]}?${params}`;
}

export function imageSrcSet(url, widths = [360, 560, 800, 1100, 1500], opts = {}) {
  if (!isUnsplash(url)) return undefined;
  return widths
    .map((w) => `${imageUrl(url, w, { ...opts, height: opts.ratio ? Math.round(w * opts.ratio) : undefined })} ${w}w`)
    .join(", ");
}
