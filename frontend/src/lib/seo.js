import { useEffect } from "react";

const SITE = "Whisk & Reverie";
const DEFAULT_DESC =
  "Hand-finished celebration cakes from an artisan cake studio in Metro Manila. Design your dream cake, find your perfect flavour and schedule delivery or pickup.";

function setMeta(attr, key, content) {
  if (!content) return;
  let el = document.head.querySelector(`meta[${attr}="${key}"]`);
  if (!el) {
    el = document.createElement("meta");
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute("content", content);
}

/** Per-page title, description, social preview and optional JSON-LD. */
export function useSeo({ title, description = DEFAULT_DESC, image, jsonLd, noindex = false } = {}) {
  const ld = jsonLd ? JSON.stringify(jsonLd) : "";
  useEffect(() => {
    const full = title ? `${title} · ${SITE}` : `${SITE} — Artisan Cake Studio`;
    document.title = full;
    setMeta("name", "description", description);
    setMeta("property", "og:title", full);
    setMeta("property", "og:description", description);
    setMeta("property", "og:url", window.location.href);
    if (image) setMeta("property", "og:image", image);
    setMeta("name", "robots", noindex ? "noindex, nofollow" : "index, follow");

    let link = document.head.querySelector('link[rel="canonical"]');
    if (!link) {
      link = document.createElement("link");
      link.rel = "canonical";
      document.head.appendChild(link);
    }
    link.href = window.location.origin + window.location.pathname;

    let script;
    if (ld) {
      script = document.createElement("script");
      script.type = "application/ld+json";
      script.text = ld;
      document.head.appendChild(script);
    }
    return () => script?.remove();
  }, [title, description, image, ld, noindex]);
}
