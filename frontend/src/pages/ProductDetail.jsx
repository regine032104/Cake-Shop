import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import { Heart, Clock, Users, CalendarDays, Bookmark, Truck, Star } from "lucide-react";
import toast from "react-hot-toast";
import api, { errorMessage, fieldErrors } from "../lib/api";
import { useFetch } from "../hooks/useFetch";
import { useShop } from "../context/ShopContext";
import { useAuth } from "../context/AuthContext";
import { useSeo } from "../lib/seo";
import { formatDate, formatPeso, titleCase } from "../lib/format";
import { imageUrl } from "../lib/images";
import { Accordion, Breadcrumbs, EmptyState, ErrorState, Field, Img, Modal, QuantityStepper, Reveal, Stars } from "../components/ui";
import { ProductCard } from "../components/shop/ProductCard";
import { LoadingScreen } from "../components/brand/Brand";
import NotFound from "./info/NotFound";

function Gallery({ images, name }) {
  const [active, setActive] = useState(0);
  const current = images[active] || images[0];
  return (
    <div className="lg:sticky lg:top-28">
      <div className="grid gap-3 md:grid-cols-[80px_1fr]">
        {images.length > 1 && (
          <div className="no-scrollbar order-2 flex gap-3 overflow-x-auto md:order-1 md:flex-col" role="tablist" aria-label="Product photos">
            {images.map((img, i) => (
              <button key={img.url} role="tab" aria-selected={i === active} aria-label={`Show photo ${i + 1}`} onClick={() => setActive(i)} className={`w-20 shrink-0 overflow-hidden rounded-xs ring-offset-2 ring-offset-cream ${i === active ? "ring-1 ring-berry" : "opacity-70 hover:opacity-100"}`}>
                <Img src={img.url} alt="" ratio="4 / 5" width={160} sizes="80px" />
              </button>
            ))}
          </div>
        )}
        <div className={`order-1 md:order-2 ${images.length > 1 ? "" : "md:col-span-2"}`}>
          <Img key={current?.url} src={current?.url} alt={current?.alt || name} ratio="4 / 5" width={1100} priority sizes="(min-width: 1024px) 45vw, 100vw" className="rounded-xs" />
          {current?.credit && (
            <p className="mt-2 text-xs text-cocoa-soft">
              {current.credit_url ? (
                <a href={`${current.credit_url}?utm_source=whisk_and_reverie&utm_medium=referral`} target="_blank" rel="noreferrer noopener" className="link-underline">
                  {current.credit}
                </a>
              ) : (
                current.credit
              )}
              . Styling reference — your cake is hand-finished to order.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}

function ReviewForm({ product, onDone }) {
  const [form, setForm] = useState({ rating: 5, title: "", body: "" });
  const [errors, setErrors] = useState({});
  const [busy, setBusy] = useState(false);
  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setErrors({});
    try {
      const { data } = await api.post("/reviews", { ...form, product_id: product.id });
      toast.success(data.message);
      onDone();
    } catch (err) {
      setErrors(fieldErrors(err));
      toast.error(errorMessage(err));
    } finally {
      setBusy(false);
    }
  };
  return (
    <form onSubmit={submit} className="space-y-5">
      <fieldset>
        <legend className="field-label">Your rating</legend>
        <div className="flex gap-1">
          {[1, 2, 3, 4, 5].map((n) => (
            <button type="button" key={n} onClick={() => setForm({ ...form, rating: n })} aria-label={`${n} star${n > 1 ? "s" : ""}`} aria-pressed={form.rating === n} className="p-1">
              <Star size={26} className={n <= form.rating ? "fill-gold text-gold" : "text-cocoa/30"} />
            </button>
          ))}
        </div>
      </fieldset>
      <Field label="Headline" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} maxLength={120} error={errors.title} />
      <Field label="Your review" as="textarea" rows={5} required minLength={10} value={form.body} onChange={(e) => setForm({ ...form, body: e.target.value })} error={errors.body} hint="Reviews are read by our team before they appear." />
      <button className="btn btn-primary w-full" disabled={busy}>
        {busy ? "Sending…" : "Submit review"}
      </button>
    </form>
  );
}

export default function ProductDetail() {
  const { slug } = useParams();
  const { data, loading, error, status, reload } = useFetch(`/products/${slug}`);
  const { addToCart, isWished, toggleWishlist } = useShop();
  const { user } = useAuth();
  const product = data?.product;
  const [size, setSize] = useState(null);
  const [flavor, setFlavor] = useState(null);
  const [message, setMessage] = useState("");
  const [qty, setQty] = useState(1);
  const [reviewOpen, setReviewOpen] = useState(false);

  // Reset choices when a different cake loads (render-time adjustment instead of an effect).
  const [shownId, setShownId] = useState(null);
  if (product && shownId !== product.id) {
    setShownId(product.id);
    setSize(product.sizes?.[0]?.label || null);
    setFlavor(product.flavors?.[0] || null);
    setMessage("");
    setQty(1);
  }

  const sizeObj = product?.sizes?.find((s) => s.label === size);
  const price = sizeObj?.price ?? product?.price ?? 0;
  const soldOut = product?.availability === "sold_out";
  const msgMax = product?.customization?.message_max || 40;
  const image = product?.images?.[0]?.url;

  useSeo({
    title: product?.name || "Cake",
    description: product ? `${product.tagline || ""} ${product.description}`.slice(0, 158) : undefined,
    image: image ? imageUrl(image, 1200, { height: 630 }) : undefined,
    jsonLd: product && {
      "@context": "https://schema.org",
      "@type": "Product",
      name: product.name,
      description: product.description,
      image: product.images?.map((i) => imageUrl(i.url, 1200)),
      category: product.category?.name,
      brand: { "@type": "Brand", name: "Whisk & Reverie" },
      offers: {
        "@type": "AggregateOffer",
        priceCurrency: "PHP",
        lowPrice: Math.min(...(product.sizes?.map((s) => s.price) || [product.price])),
        highPrice: Math.max(...(product.sizes?.map((s) => s.price) || [product.price])),
        availability: soldOut ? "https://schema.org/OutOfStock" : product.availability === "limited" ? "https://schema.org/LimitedAvailability" : "https://schema.org/InStock",
      },
      ...(product.reviews_count > 0 && !data.reviews?.every((r) => r.is_sample) ? { aggregateRating: { "@type": "AggregateRating", ratingValue: product.rating, reviewCount: product.reviews_count } } : {}),
    },
  });

  if (loading) return <LoadingScreen label="Plating your slice…" />;
  if (status === 404 || (!loading && !product && !error)) return <NotFound />;
  if (error) return <div className="container-page py-20"><ErrorState message={error} onRetry={reload} /></div>;

  const add = () => {
    if (product.customization?.message && message.length > msgMax) return;
    addToCart({
      type: "product",
      productId: product.id,
      slug: product.slug,
      name: product.name,
      image,
      size,
      flavor,
      message: message.trim() || null,
      unitPrice: price,
      quantity: qty,
    });
  };

  const saveToMoodboard = async () => {
    if (!user) return toast("Sign in to save pins to your moodboard.");
    try {
      await api.post("/me/moodboard", { type: "product", title: product.name, data: { product_id: product.id, slug: product.slug, image, price: product.price } });
      toast.success("Pinned to your moodboard");
    } catch (e) {
      toast.error(errorMessage(e));
    }
  };

  const wished = isWished(product.id);
  const allSample = data.reviews?.length > 0 && data.reviews.every((r) => r.is_sample);

  const details = [
    { title: "Ingredients", content: <p>{product.ingredients || "Ask us for the full ingredient list."}</p> },
    {
      title: "Allergens",
      content: (
        <>
          <div className="flex flex-wrap gap-2">
            {(product.allergens || []).map((a) => (
              <span key={a} className="badge bg-rose-soft text-berry">
                {a}
              </span>
            ))}
          </div>
          <p className="mt-3 text-sm">Made in a kitchen that also handles wheat, eggs, dairy, soy and nuts. Tell us about allergies in your order notes.</p>
        </>
      ),
    },
    {
      title: "Customisation",
      content: (
        <>
          <ul className="list-inside list-disc space-y-1 text-sm">
            {product.customization?.message && <li>Piped message up to {msgMax} characters</li>}
            {product.customization?.candles && <li>Candles available — add a request in your order notes</li>}
            {product.customization?.topper && <li>Acrylic or paper toppers on request</li>}
            {product.customization?.color_theme && <li>Colour palette can be adjusted to your theme</li>}
          </ul>
          <p className="mt-3 text-sm">
            Want something entirely your own?{" "}
            <Link to="/design-your-cake" className="link-underline text-berry">
              Design your dream cake
            </Link>
            .
          </p>
        </>
      ),
    },
    {
      title: "Delivery & storage",
      content: (
        <p className="text-sm">
          Delivered chilled across Metro Manila, or pick up from the studio. Keep refrigerated and rest at room temperature for 20–30 minutes before serving. Best enjoyed within 2 days.{" "}
          <Link to="/delivery" className="link-underline text-berry">
            Delivery details
          </Link>
        </p>
      ),
    },
  ];

  return (
    <>
      <div className="container-page pt-6 pb-16 md:pt-10">
        <Breadcrumbs items={[{ label: "Home", to: "/" }, { label: "Shop", to: "/shop" }, ...(product.category ? [{ label: product.category.name, to: `/shop/${product.category.slug}` }] : []), { label: product.name }]} />
        <div className="mt-8 grid gap-10 grid-cols-1 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-7">
            <Gallery images={product.images || []} name={product.name} />
          </div>
          <div className="lg:col-span-5">
            <p className="eyebrow">{product.category?.name}</p>
            <h1 className="display-md mt-3">{product.name}</h1>
            {product.reviews_count > 0 && (
              <a href="#reviews" className="mt-3 inline-flex items-center gap-2 text-sm text-cocoa-soft hover:text-berry">
                <Stars value={product.rating} /> {Number(product.rating).toFixed(1)} · {product.reviews_count} review{product.reviews_count > 1 ? "s" : ""}
                {allSample && " (sample)"}
              </a>
            )}
            <p className="mt-5 font-display text-3xl tabular-nums" aria-live="polite">
              {formatPeso(price)}
            </p>
            {product.tagline && <p className="mt-4 text-lg text-cocoa">{product.tagline}</p>}
            <p className="mt-3 leading-relaxed text-cocoa-soft">{product.description}</p>

            {product.availability !== "available" && (
              <p className={`mt-5 rounded-xs px-4 py-3 text-sm ${soldOut ? "bg-cocoa/10" : "bg-gold/20 text-gold-deep"}`}>
                {soldOut ? "This cake is sold out for now. Save it to your wishlist and we'll keep it for you to find again." : product.availability === "limited" ? "Limited run: this cake is baked in small numbers, so popular dates fill quickly." : "Made to order: this design is planned with you, so it needs a little more notice. Choose a date at checkout."}
              </p>
            )}

            {product.sizes?.length > 0 && (
              <fieldset className="mt-8">
                <legend className="field-label mb-3 flex w-full items-center justify-between">
                  Size{" "}
                  <Link to="/size-guide" className="text-xs font-normal text-berry underline underline-offset-4">
                    Size guide
                  </Link>
                </legend>
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                  {product.sizes.map((s) => (
                    <button key={s.label} type="button" className="tile" aria-pressed={size === s.label} onClick={() => setSize(s.label)}>
                      <span className="font-medium">{s.label}</span>
                      <span className="text-xs text-cocoa-soft">Serves {s.servings}</span>
                      <span className="mt-1 text-sm tabular-nums">{formatPeso(s.price)}</span>
                    </button>
                  ))}
                </div>
              </fieldset>
            )}

            {product.flavors?.length > 1 && (
              <fieldset className="mt-7">
                <legend className="field-label mb-3">Flavour</legend>
                <div className="flex flex-wrap gap-2">
                  {product.flavors.map((f) => (
                    <button key={f} type="button" className="chip" aria-pressed={flavor === f} onClick={() => setFlavor(f)}>
                      {f}
                    </button>
                  ))}
                </div>
              </fieldset>
            )}

            {product.customization?.message && (
              <Field
                className="mt-7"
                label="Message on the cake (optional)"
                value={message}
                maxLength={msgMax}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Happy birthday, Lola!"
                hint={`${message.length}/${msgMax} characters · piped by hand`}
              />
            )}

            <div className="mt-8 flex gap-3">
              <QuantityStepper value={qty} onChange={setQty} />
              <button className="btn btn-primary min-w-0 flex-1 !px-3 sm:!px-6" onClick={add} disabled={soldOut}>
                {soldOut ? (
                  "Sold out"
                ) : (
                  <>
                    <span className="truncate">
                      <span className="hidden sm:inline">Add to bag · </span>
                      <span className="sm:hidden">Add · </span>
                      {formatPeso(price * qty)}
                    </span>
                  </>
                )}
              </button>
              <button className={`grid h-12 w-12 shrink-0 place-items-center rounded-xs border hairline hover:border-cocoa ${wished ? "text-berry" : ""}`} onClick={() => toggleWishlist(product)} aria-pressed={wished} aria-label={wished ? "Remove from wishlist" : "Save to wishlist"}>
                <Heart size={19} className={wished ? "fill-berry" : ""} />
              </button>
            </div>
            <button onClick={saveToMoodboard} className="mt-3 inline-flex items-center gap-2 text-sm text-cocoa-soft hover:text-berry">
              <Bookmark size={15} /> Pin to my moodboard
            </button>

            <dl className="mt-8 grid grid-cols-3 gap-3 border-y hairline py-5 text-sm">
              <div>
                <dt className="flex items-center gap-1.5 text-cocoa-soft">
                  <Users size={15} /> Serves
                </dt>
                <dd className="mt-1 font-medium">{sizeObj?.servings || product.servings}</dd>
              </div>
              <div>
                <dt className="flex items-center gap-1.5 text-cocoa-soft">
                  <CalendarDays size={15} /> Order ahead
                </dt>
                <dd className="mt-1 font-medium">
                  {product.lead_time_days} day{product.lead_time_days > 1 ? "s" : ""}
                </dd>
              </div>
              <div>
                <dt className="flex items-center gap-1.5 text-cocoa-soft">
                  <Clock size={15} /> Prep time
                </dt>
                <dd className="mt-1 font-medium">{product.prep_time_hours} hrs</dd>
              </div>
            </dl>
            <p className="mt-4 flex items-center gap-2 text-sm text-cocoa-soft">
              <Truck size={15} /> Delivery or pickup · free delivery over ₱3,000 in Metro Manila
            </p>

            <Accordion className="mt-8" items={details} />
          </div>
        </div>
      </div>

      <section id="reviews" className="border-t hairline bg-paper/60 py-16 md:py-20" aria-labelledby="reviews-h">
        <div className="container-page grid gap-10 grid-cols-1 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <p className="eyebrow mb-3">Reviews</p>
            <h2 id="reviews-h" className="display-md">
              {product.reviews_count ? `${Number(product.rating).toFixed(1)} out of 5` : "No reviews yet"}
            </h2>
            {product.reviews_count > 0 && <Stars value={product.rating} size={18} />}
            {allSample && <p className="mt-4 text-sm text-cocoa-soft">The reviews shown are samples that illustrate how feedback appears. Verified reviews from delivered orders will replace them.</p>}
            {user ? (
              <button className="btn btn-outline mt-6" onClick={() => setReviewOpen(true)}>
                Write a review
              </button>
            ) : (
              <p className="mt-6 text-sm">
                <Link to="/login" state={{ from: `/cakes/${product.slug}` }} className="link-underline text-berry">
                  Sign in
                </Link>{" "}
                to share your experience.
              </p>
            )}
          </div>
          <div className="lg:col-span-8">
            {data.reviews?.length ? (
              <ul className="divide-y hairline">
                {data.reviews.map((r) => (
                  <li key={r.id} className="py-6 first:pt-0">
                    <div className="flex flex-wrap items-center gap-3">
                      <Stars value={r.rating} />
                      {r.title && <p className="font-display text-lg">{r.title}</p>}
                      {r.is_sample && <span className="badge bg-cream text-cocoa-soft">Sample review</span>}
                    </div>
                    <p className="mt-2 text-cocoa-soft">{r.body}</p>
                    <p className="mt-3 text-xs text-cocoa-soft">
                      {r.name}
                      {r.occasion && ` · ${titleCase(r.occasion)}`} · {formatDate(r.created_at)}
                    </p>
                  </li>
                ))}
              </ul>
            ) : (
              <EmptyState title="Be the first to review">Tell others how your celebration went.</EmptyState>
            )}
          </div>
        </div>
      </section>

      {data.related?.length > 0 && (
        <section className="container-page py-16 md:py-24" aria-labelledby="related-h">
          <p className="eyebrow mb-3">You may also love</p>
          <h2 id="related-h" className="display-md mb-10">
            From the same table
          </h2>
          <div className="grid grid-cols-2 gap-x-4 gap-y-10 md:gap-x-6 lg:grid-cols-4">
            {data.related.map((p, i) => (
              <Reveal key={p.id} delay={i * 0.06}>
                <ProductCard product={p} />
              </Reveal>
            ))}
          </div>
        </section>
      )}

      {/* sticky add-to-bag on mobile */}
      <div className="fixed inset-x-0 bottom-[58px] z-30 border-t hairline bg-cream/95 px-4 py-3 backdrop-blur md:hidden">
        <button className="btn btn-primary w-full" onClick={add} disabled={soldOut}>
          {soldOut ? "Sold out" : `Add to bag · ${formatPeso(price * qty)}`}
        </button>
      </div>

      <Modal open={reviewOpen} onClose={() => setReviewOpen(false)} title={`Review ${product.name}`}>
        <ReviewForm product={product} onDone={() => setReviewOpen(false)} />
      </Modal>
    </>
  );
}
