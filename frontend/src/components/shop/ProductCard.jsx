import { Link } from "react-router-dom";
import { Heart } from "lucide-react";
import { useShop } from "../../context/ShopContext";
import { formatPeso } from "../../lib/format";
import { CardSkeleton, Img, Stars } from "../ui";

export function ProductCard({ product, sizes = "(min-width: 1024px) 25vw, (min-width: 640px) 50vw, 100vw", arch = false, priority = false }) {
  const { isWished, toggleWishlist } = useShop();
  const wished = isWished(product.id);
  const img = product.images?.[0];
  const alt = product.images?.[1];
  const soldOut = product.availability === "sold_out";
  const flag = soldOut ? "Sold out" : product.availability === "limited" || product.is_seasonal ? "Limited" : product.availability === "made_to_order" ? "Made to order" : product.is_bestseller ? "Best-seller" : product.is_signature ? "Signature" : null;

  return (
    <article className="group">
      {/* The arch's rounded top would crop corner badges, so arched cards carry them along the bottom. */}
      <div className="relative">
        <Link to={`/cakes/${product.slug}`} className="block" aria-label={`${product.name}, from ${formatPeso(product.price)}`}>
          <div className={`relative overflow-hidden ${arch ? "arch" : "rounded-xs"}`}>
            <Img src={img?.url} alt={img?.alt || product.name} ratio="4 / 5" sizes={sizes} priority={priority} imgClassName="transition-transform duration-[1.2s] ease-[cubic-bezier(.22,1,.36,1)] group-hover:scale-[1.04]" />
            {alt && (
              <Img src={alt.url} alt="" ratio="4 / 5" sizes={sizes} className="!absolute inset-0 opacity-0 transition-opacity duration-700 group-hover:opacity-100" />
            )}
            {flag && (
              <span className={`badge absolute left-3 ${arch ? "bottom-3" : "top-3"} ${soldOut ? "bg-cocoa text-cream" : "bg-cream/95 text-berry"}`}>{flag}</span>
            )}
          </div>
        </Link>
        <button
          type="button"
          onClick={() => toggleWishlist(product)}
          className={`absolute right-2.5 ${arch ? "bottom-2.5" : "top-2.5"} grid h-10 w-10 place-items-center rounded-full bg-cream/90 backdrop-blur transition hover:bg-cream ${wished ? "text-berry" : "text-cocoa"}`}
          aria-pressed={wished}
          aria-label={wished ? `Remove ${product.name} from wishlist` : `Save ${product.name} to wishlist`}
        >
          <Heart size={18} className={wished ? "fill-berry" : ""} />
        </button>
      </div>
      <div className="mt-4 flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-[0.7rem] font-semibold tracking-[0.18em] text-cocoa-soft uppercase">{product.category?.name}</p>
          <h3 className="mt-1.5 font-display text-[1.2rem] leading-snug">
            <Link to={`/cakes/${product.slug}`} className="hover:text-berry">
              {product.name}
            </Link>
          </h3>
          {product.reviews_count > 0 && (
            <div className="mt-1.5 flex items-center gap-1.5 text-xs text-cocoa-soft">
              <Stars value={product.rating} size={12} /> <span>({product.reviews_count})</span>
            </div>
          )}
        </div>
        <p className="shrink-0 pt-5 text-[0.95rem] tabular-nums">
          {product.compare_at_price > product.price && <s className="mr-1.5 text-xs text-cocoa-soft">{formatPeso(product.compare_at_price)}</s>}
          <span className="text-xs text-cocoa-soft">from </span>
          {formatPeso(product.price)}
        </p>
      </div>
    </article>
  );
}

export function ProductGrid({ products, loading, count = 8, cols = "sm:grid-cols-2 lg:grid-cols-4" }) {
  return (
    <div className={`grid grid-cols-2 gap-x-4 gap-y-10 md:gap-x-6 ${cols}`}>
      {loading ? Array.from({ length: count }, (_, i) => <CardSkeleton key={i} />) : products.map((p) => <ProductCard key={p.id} product={p} />)}
    </div>
  );
}
