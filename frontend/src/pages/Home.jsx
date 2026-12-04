import { useRef } from "react";
import { Link } from "react-router-dom";
import { motion, useReducedMotion, useScroll, useTransform } from "motion/react";
import { ArrowRight, ArrowLeft, ArrowUpRight, Gift, Ruler, Sparkles, CalendarHeart } from "lucide-react";
import { useFetch } from "../hooks/useFetch";
import { useShop } from "../context/ShopContext";
import { useSeo } from "../lib/seo";
import { formatPeso } from "../lib/format";
import { BRAND_IMAGES, FAQS, OCCASIONS, PROCESS } from "../lib/content";
import { Accordion, CardSkeleton, Img, Reveal, SectionHeading, Stars } from "../components/ui";
import { CircleBadge, Ornament, ScallopEdge, Seal } from "../components/brand/Brand";
import { ProductCard } from "../components/shop/ProductCard";
import CakePreview from "../components/builder/CakePreview";

const DEMO_CONFIG = { shape: "round", size: "8in", layers: 2, flavor: "ube-macapuno", filling: "cream-cheese", frosting: "swiss-meringue", palette: "dusty-rose", decoration: "vintage", toppings: ["pearls", "cherries"], message: "Happy 30th, Bea" };

function Hero() {
  const { settings } = useShop();
  const reduce = useReducedMotion();
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], [0, reduce ? 0 : 80]);
  const title = settings?.content?.hero_title || "Cakes that remember the moment.";
  const [first, ...rest] = title.split(" ");

  return (
    <section ref={ref} className="relative overflow-hidden">
      <div className="container-page grid items-center gap-10 pt-8 pb-16 grid-cols-1 md:grid-cols-12 md:gap-6 md:pt-14 md:pb-24">
        <div className="relative z-10 md:col-span-6 lg:col-span-5">
          <motion.p initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7 }} className="eyebrow mb-6 flex items-center gap-3">
            <span className="h-px w-8 bg-berry" /> Artisan Cake Studio · Metro Manila
          </motion.p>
          <motion.h1 initial={{ opacity: 0, y: 22 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.9, delay: 0.08, ease: [0.22, 1, 0.36, 1] }} className="display-xl">
            {first} <em className="font-display text-berry italic">{rest.slice(0, 2).join(" ")}</em> {rest.slice(2).join(" ")}
          </motion.h1>
          <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.9, delay: 0.25 }} className="lede mt-7 max-w-md">
            {settings?.content?.hero_subtitle || "Hand-finished celebration cakes, baked to order in small batches for the days you want to keep."}
          </motion.p>
          <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, delay: 0.35 }} className="mt-9 flex flex-col gap-3 sm:flex-row">
            <Link to="/shop" className="btn btn-primary">
              Explore the Collection <ArrowRight size={17} />
            </Link>
            <Link to="/design-your-cake" className="btn btn-outline">
              Design Your Dream Cake
            </Link>
          </motion.div>
          <dl className="mt-12 grid max-w-md grid-cols-3 gap-4 border-t hairline pt-6 text-sm">
            {[
              ["Baked", "to order"],
              ["Real", "butter & fruit"],
              ["Hand", "finished"],
            ].map(([a, b]) => (
              <div key={a}>
                <dt className="font-display text-xl text-berry">{a}</dt>
                <dd className="text-cocoa-soft">{b}</dd>
              </div>
            ))}
          </dl>
        </div>

        <div className="relative md:col-span-6 lg:col-span-7">
          <div className="relative ml-auto grid grid-cols-12 items-end gap-3 md:gap-5">
            <motion.div style={{ y }} className="col-span-8 col-start-1 lg:col-span-7 lg:col-start-2">
              <motion.div initial={{ clipPath: "inset(100% 0 0 0)" }} animate={{ clipPath: "inset(0% 0 0 0)" }} transition={{ duration: 1.2, ease: [0.22, 1, 0.36, 1] }}>
                <Img src={BRAND_IMAGES.hero.url} alt={BRAND_IMAGES.hero.alt} ratio="3 / 4" priority width={1100} sizes="(min-width: 768px) 40vw, 66vw" className="arch" />
              </motion.div>
            </motion.div>
            <div className="col-span-4 pb-10 lg:col-span-4">
              <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 1, delay: 0.4 }}>
                <Img src={BRAND_IMAGES.table.url} alt={BRAND_IMAGES.table.alt} ratio="3 / 4.4" width={600} sizes="25vw" className="rounded-xs" />
                <p className="mt-3 text-xs leading-snug text-cocoa-soft">Dessert tables & multi-tier orders — planned with you.</p>
              </motion.div>
            </div>
            <CircleBadge className="absolute -bottom-6 left-[52%] hidden text-berry sm:block lg:left-[60%]" size={124} />
          </div>
        </div>
      </div>
    </section>
  );
}

function Marquee() {
  const words = ["Birthdays", "Weddings", "Anniversaries", "Bento for two", "Graduations", "Christenings", "Just because", "Corporate gifting"];
  const row = [...words, ...words];
  return (
    <div className="overflow-hidden border-y hairline bg-paper py-4" aria-hidden="true">
      <div className="flex w-max animate-marquee gap-10 whitespace-nowrap">
        {row.map((w, i) => (
          <span key={i} className="flex items-center gap-10 font-display text-2xl text-cocoa italic">
            {w} <Seal size={18} />
          </span>
        ))}
      </div>
    </div>
  );
}

function OccasionRail({ categories }) {
  const rail = useRef(null);
  const covers = Object.fromEntries((categories || []).map((c) => [c.slug, c.cover]));
  const scroll = (dir) => rail.current?.scrollBy({ left: dir * rail.current.clientWidth * 0.8, behavior: "smooth" });
  return (
    <section className="py-20 md:py-28" aria-labelledby="occasion-title">
      <div className="container-page">
        <SectionHeading
          eyebrow="Shop by occasion"
          title={
            <span id="occasion-title">
              For every reason to <em className="text-berry italic">gather</em>
            </span>
          }
          action={
            <div className="hidden gap-2 md:flex">
              <button className="grid h-12 w-12 place-items-center rounded-full border hairline hover:bg-cocoa hover:text-cream" onClick={() => scroll(-1)} aria-label="Scroll occasions left">
                <ArrowLeft size={18} />
              </button>
              <button className="grid h-12 w-12 place-items-center rounded-full border hairline hover:bg-cocoa hover:text-cream" onClick={() => scroll(1)} aria-label="Scroll occasions right">
                <ArrowRight size={18} />
              </button>
            </div>
          }
        />
      </div>
      <div ref={rail} className="no-scrollbar mt-10 flex snap-x snap-mandatory gap-4 overflow-x-auto px-[max(1.1rem,calc((100vw-1320px)/2+2.75rem))] md:gap-6">
        {OCCASIONS.map((o, i) => (
          <Link key={o.value} to={`/shop?occasion=${encodeURIComponent(o.value)}`} className="group w-[62vw] shrink-0 snap-start sm:w-[38vw] md:w-[24vw] lg:w-[19vw]">
            <div className={`overflow-hidden ${i % 2 ? "rounded-xs" : "arch"}`}>
              {covers[o.category] ? (
                <Img src={covers[o.category].url} alt="" ratio="3 / 4" width={600} sizes="(min-width: 1024px) 19vw, 60vw" imgClassName="transition-transform duration-1000 group-hover:scale-105" />
              ) : (
                <div className="skeleton aspect-[3/4]" />
              )}
            </div>
            <p className="mt-4 flex items-center justify-between font-display text-xl group-hover:text-berry">
              {o.label} <ArrowUpRight size={18} className="opacity-0 transition group-hover:opacity-100" />
            </p>
            <p className="text-sm text-cocoa-soft">{o.note}</p>
          </Link>
        ))}
      </div>
    </section>
  );
}

function Signature() {
  const { data, loading } = useFetch("/products", { params: { collection: "signature", per_page: 4, sort: "popular" } });
  const items = data?.data || [];
  const [lead, ...others] = items;
  return (
    <section className="paper-grain py-20 md:py-28" aria-labelledby="sig-title">
      <div className="container-page">
        <div className="grid gap-12 grid-cols-1 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <Reveal>
              <p className="eyebrow mb-4">The signature collection</p>
              <h2 id="sig-title" className="display-lg">
                Four cakes we would <em className="text-berry italic">bake for ourselves.</em>
              </h2>
              <p className="lede mt-5 max-w-md">Our house recipes — refined over many birthdays and the occasional midnight test batch. Each one carries the Whisk & Reverie seal.</p>
              <Link to="/collections" className="btn btn-dark mt-8">
                Explore the Collection <ArrowRight size={16} />
              </Link>
            </Reveal>
            {lead && (
              <Reveal delay={0.1} className="mt-12 hidden lg:block">
                <Link to={`/cakes/${lead.slug}`} className="group grid grid-cols-5 items-end gap-5">
                  <Img src={lead.images?.[0]?.url} alt={lead.images?.[0]?.alt} ratio="4 / 5" width={600} sizes="20vw" className="col-span-2 rounded-xs" />
                  <div className="col-span-3 pb-2">
                    <span className="badge bg-berry text-cream">Most loved</span>
                    <p className="mt-3 font-display text-2xl group-hover:text-berry">{lead.name}</p>
                    <p className="mt-1 text-sm text-cocoa-soft">{lead.tagline}</p>
                    <p className="mt-2 text-sm">from {formatPeso(lead.price)}</p>
                  </div>
                </Link>
              </Reveal>
            )}
          </div>
          <div className="grid grid-cols-2 gap-x-4 gap-y-10 md:gap-x-6 lg:col-span-7 lg:grid-cols-3 lg:pt-24">
            {loading
              ? Array.from({ length: 3 }, (_, i) => <CardSkeleton key={i} />)
              : (others.length ? others : items).map((p, i) => (
                  <Reveal key={p.id} delay={i * 0.08} className={i === 1 ? "lg:-mt-16" : ""}>
                    <ProductCard product={p} arch={i === 1} sizes="(min-width: 1024px) 20vw, 50vw" />
                  </Reveal>
                ))}
          </div>
        </div>
      </div>
    </section>
  );
}

function ProductRail({ title, eyebrow, params, link, linkLabel, dark = false }) {
  const { data, loading } = useFetch("/products", { params });
  const rail = useRef(null);
  const items = data?.data || [];
  const scroll = (dir) => rail.current?.scrollBy({ left: dir * rail.current.clientWidth * 0.8, behavior: "smooth" });
  return (
    <section className={`py-20 md:py-28 ${dark ? "bg-berry text-cream" : ""}`}>
      <div className="container-page">
        <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <div>
            <p className={`eyebrow mb-4 ${dark ? "text-gold" : ""}`}>{eyebrow}</p>
            <h2 className={`display-lg ${dark ? "text-cream" : ""}`}>{title}</h2>
          </div>
          <div className="flex items-center gap-3">
            <Link to={link} className={`btn btn-sm ${dark ? "btn-light" : "btn-outline"}`}>
              {linkLabel}
            </Link>
            <button className={`hidden h-11 w-11 place-items-center rounded-full border md:grid ${dark ? "border-cream/30 hover:bg-cream hover:text-berry" : "hairline hover:bg-cocoa hover:text-cream"}`} onClick={() => scroll(-1)} aria-label="Scroll left">
              <ArrowLeft size={17} />
            </button>
            <button className={`hidden h-11 w-11 place-items-center rounded-full border md:grid ${dark ? "border-cream/30 hover:bg-cream hover:text-berry" : "hairline hover:bg-cocoa hover:text-cream"}`} onClick={() => scroll(1)} aria-label="Scroll right">
              <ArrowRight size={17} />
            </button>
          </div>
        </div>
      </div>
      <div ref={rail} className={`no-scrollbar mt-10 flex snap-x gap-4 overflow-x-auto px-[max(1.1rem,calc((100vw-1320px)/2+2.75rem))] md:gap-6 ${dark ? "[&_h3]:text-cream [&_p]:text-cream/80" : ""}`}>
        {(loading ? Array.from({ length: 5 }) : items).map((p, i) => (
          <div key={p?.id || i} className="w-[64vw] shrink-0 snap-start sm:w-[40vw] md:w-[28vw] lg:w-[22vw]">
            {p ? <ProductCard product={p} sizes="(min-width: 1024px) 22vw, 64vw" /> : <CardSkeleton />}
          </div>
        ))}
      </div>
    </section>
  );
}

function BuilderFeature({ options }) {
  return (
    <section className="relative overflow-hidden bg-cocoa py-20 text-cream md:py-28">
      <div className="container-page grid items-center gap-12 grid-cols-1 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <p className="eyebrow mb-4 text-gold">Build your dream cake</p>
          <h2 className="display-lg text-cream">
            Your idea, <em className="text-rose italic">our hands.</em>
          </h2>
          <p className="mt-5 max-w-md text-lg leading-relaxed text-cream/75">
            Choose the shape, size, layers, flavour, filling, frosting, palette and finish. Watch the price update as you go, upload a reference, then add it to your bag or send it to us for a quote.
          </p>
          <ol className="mt-10 grid grid-cols-2 gap-x-6 gap-y-6">
            {["Shape & size", "Flavour & filling", "Frosting & palette", "Finishing touches"].map((s, i) => (
              <li key={s} className="border-t border-cream/15 pt-4">
                <span className="font-display text-sm text-gold">0{i + 1}</span>
                <p className="mt-1">{s}</p>
              </li>
            ))}
          </ol>
          <Link to="/design-your-cake" className="btn btn-light mt-10">
            Design Your Dream Cake <Sparkles size={16} />
          </Link>
        </div>
        <div className="lg:col-span-7">
          <Reveal className="relative mx-auto max-w-xl rounded-sm bg-rose-soft p-6 text-cocoa sm:p-10">
            <div className="absolute top-5 left-6 flex items-center gap-2 text-xs font-semibold tracking-[0.2em] uppercase text-berry">
              <Seal size={18} /> Live preview
            </div>
            <CakePreview config={DEMO_CONFIG} options={options} className="mt-6" />
          </Reveal>
        </div>
      </div>
    </section>
  );
}

function FlavorTeaser({ options }) {
  const flavors = options?.flavors?.slice(0, 8) || [];
  return (
    <section className="py-20 md:py-28" aria-labelledby="flavor-title">
      <div className="container-page grid gap-12 grid-cols-1 lg:grid-cols-12">
        <div className="lg:col-span-4">
          <p className="eyebrow mb-4">Flavor discovery</p>
          <h2 id="flavor-title" className="display-lg">
            Ten sponges. <em className="text-berry italic">Endless pairings.</em>
          </h2>
          <p className="lede mt-5">From Madagascar vanilla to ube macapuno and Carabao mango — tasting notes, textures and the fillings we'd pair them with.</p>
          <Link to="/flavors" className="btn btn-outline mt-8">
            Discover Our Flavors
          </Link>
        </div>
        <ul className="grid gap-px overflow-hidden rounded-xs border hairline bg-[color-mix(in_oklab,var(--color-cocoa)_14%,transparent)] sm:grid-cols-2 lg:col-span-8">
          {flavors.map((f, i) => (
            <Reveal as="li" key={f.id} delay={(i % 2) * 0.06} className="bg-cream p-6">
              <div className="flex items-baseline justify-between gap-4">
                <h3 className="font-display text-xl">{f.label}</h3>
                <span className="text-xs text-cocoa-soft">{f.price ? `+${formatPeso(f.price)}` : "Included"}</span>
              </div>
              <p className="mt-1.5 text-sm text-cocoa-soft">
                {f.notes} · <span className="italic">{f.texture}</span>
              </p>
            </Reveal>
          ))}
        </ul>
      </div>
    </section>
  );
}

function Tools() {
  const tools = [
    { to: "/find-your-cake", icon: Sparkles, title: "Find Your Perfect Cake", body: "Six questions about your celebration, guests and taste. We'll shortlist the cakes that fit.", cta: "Take the quiz" },
    { to: "/gift-a-cake", icon: Gift, title: "Gift a Cake", body: "Send a cake to someone you love, with a handwritten-style card, gift wrap and scheduled delivery.", cta: "Send a gift" },
    { to: "/size-guide", icon: Ruler, title: "Size & Serving Guide", body: "From bento for two to a 40-guest celebration, see exactly how much cake you need.", cta: "See the guide" },
    { to: "/account/celebrations", icon: CalendarHeart, title: "Celebration Planner", body: "Save birthdays and anniversaries. We'll count down the days and suggest cakes in time to order.", cta: "Make It a Celebration" },
  ];
  return (
    <section className="border-y hairline bg-paper py-20 md:py-24">
      <div className="container-page">
        <SectionHeading eyebrow="Little helpers" title="Planning, made pleasant." align="center" />
        <div className="mt-12 grid gap-px overflow-hidden rounded-xs bg-[color-mix(in_oklab,var(--color-cocoa)_14%,transparent)] sm:grid-cols-2 lg:grid-cols-4">
          {tools.map((t, i) => (
            <Reveal key={t.to} delay={i * 0.06} className="bg-cream">
              <Link to={t.to} className="group flex h-full flex-col p-7 transition-colors hover:bg-rose-soft/50 md:p-8">
                <t.icon className="text-berry" size={26} strokeWidth={1.5} />
                <h3 className="mt-6 font-display text-2xl">{t.title}</h3>
                <p className="mt-3 flex-1 text-sm leading-relaxed text-cocoa-soft">{t.body}</p>
                <span className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-berry">
                  {t.cta} <ArrowRight size={15} className="transition-transform group-hover:translate-x-1" />
                </span>
              </Link>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

function About() {
  const { settings } = useShop();
  return (
    <section className="py-20 md:py-32" aria-labelledby="about-title">
      <div className="container-page grid items-center gap-12 grid-cols-1 lg:grid-cols-12">
        <div className="relative lg:col-span-6">
          <div className="grid grid-cols-12 gap-4">
            <Reveal className="col-span-7">
              <Img src={BRAND_IMAGES.baker.url} alt={BRAND_IMAGES.baker.alt} ratio="3 / 4" width={800} sizes="(min-width: 1024px) 28vw, 58vw" className="arch" />
            </Reveal>
            <Reveal delay={0.15} className="col-span-5 self-end">
              <Img src={BRAND_IMAGES.archive.url} alt={BRAND_IMAGES.archive.alt} ratio="4 / 5" width={600} sizes="(min-width: 1024px) 20vw, 40vw" className="rounded-xs grayscale" />
            </Reveal>
          </div>
        </div>
        <div className="lg:col-span-5 lg:col-start-8">
          <Ornament className="mb-6" />
          <p className="eyebrow mb-4">Our story</p>
          <h2 id="about-title" className="display-lg">
            {settings?.content?.about_title || "A small studio with a very particular whisk."}
          </h2>
          <p className="lede mt-6">{settings?.content?.about_body}</p>
          <ol className="mt-10 space-y-5">
            {PROCESS.map((p) => (
              <li key={p.n} className="grid grid-cols-[3rem_1fr] gap-2 border-t hairline pt-4">
                <span className="font-display text-berry">{p.n}</span>
                <span>
                  <strong className="font-semibold">{p.title}.</strong> <span className="text-cocoa-soft">{p.body}</span>
                </span>
              </li>
            ))}
          </ol>
          <Link to="/about" className="btn btn-ghost mt-8 px-0">
            Read our story <ArrowRight size={16} />
          </Link>
        </div>
      </div>
    </section>
  );
}

function Reviews() {
  const { data, loading } = useFetch("/reviews/featured", { initial: [] });
  const reviews = (data || []).slice(0, 6);
  const allSample = reviews.length > 0 && reviews.every((r) => r.is_sample);
  return (
    <section className="bg-rose-soft/60 py-20 md:py-28" aria-labelledby="reviews-title">
      <div className="container-page">
        <SectionHeading
          eyebrow="Kind words"
          title={<span id="reviews-title">What a slice can say.</span>}
          action={allSample && <span className="badge bg-cream text-cocoa-soft">Sample reviews · for illustration</span>}
        />
        {allSample && <p className="mt-4 max-w-2xl text-sm text-cocoa-soft">These are sample reviews written to show how feedback will appear. Verified customer reviews replace them as orders are delivered.</p>}
        <div className="mt-12 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {loading
            ? Array.from({ length: 3 }, (_, i) => <div key={i} className="skeleton h-56 rounded-xs" />)
            : reviews.map((r, i) => (
                <Reveal key={r.id} delay={(i % 3) * 0.07} as="figure" className="flex flex-col rounded-xs bg-cream p-7">
                  <div className="flex items-center justify-between">
                    <Stars value={r.rating} />
                    {r.is_sample && <span className="badge bg-paper text-cocoa-soft">Sample</span>}
                  </div>
                  {r.title && <p className="mt-5 font-display text-xl">{r.title}</p>}
                  <blockquote className="mt-3 flex-1 text-cocoa-soft">“{r.body}”</blockquote>
                  <figcaption className="mt-6 border-t hairline pt-4 text-sm">
                    <span className="font-semibold">{r.name}</span>
                    {r.product && (
                      <>
                        {" "}
                        on{" "}
                        <Link to={`/cakes/${r.product.slug}`} className="link-underline text-berry">
                          {r.product.name}
                        </Link>
                      </>
                    )}
                  </figcaption>
                </Reveal>
              ))}
        </div>
      </div>
    </section>
  );
}

function FaqTeaser() {
  return (
    <section className="py-20 md:py-28" aria-labelledby="faq-title">
      <div className="container-page grid gap-12 grid-cols-1 lg:grid-cols-12">
        <div className="lg:col-span-4">
          <p className="eyebrow mb-4">Good to know</p>
          <h2 id="faq-title" className="display-lg">
            Questions, <em className="text-berry italic">answered.</em>
          </h2>
          <p className="lede mt-5">Ordering windows, delivery areas, payments and allergens.</p>
          <Link to="/faq" className="btn btn-outline mt-8">
            All FAQs
          </Link>
        </div>
        <Accordion className="lg:col-span-8" items={FAQS.slice(0, 5)} defaultOpen={0} />
      </div>
    </section>
  );
}

function Social() {
  const { data } = useFetch("/products", { params: { collection: "featured", per_page: 6, sort: "rating" } });
  const items = data?.data || [];
  return (
    <section className="pb-8" aria-labelledby="social-title">
      <div className="container-page text-center">
        <Ornament />
        <h2 id="social-title" className="display-md mt-5">
          Share your celebration <span className="text-berry italic">#WhiskAndReverie</span>
        </h2>
        <p className="mx-auto mt-3 max-w-lg text-cocoa-soft">Tag us when you cut the first slice — we love seeing where our cakes end up.</p>
      </div>
      <div className="mt-10 grid grid-cols-3 gap-1 md:grid-cols-6">
        {items.map((p) => (
          <Link key={p.id} to={`/cakes/${p.slug}`} className="group relative block overflow-hidden" aria-label={p.name}>
            <Img src={p.images?.[0]?.url} alt="" ratio="1 / 1" width={400} sizes="(min-width: 768px) 17vw, 33vw" imgClassName="transition-transform duration-700 group-hover:scale-105" />
            <span className="absolute inset-0 grid place-items-center bg-berry/0 text-sm font-semibold text-cream opacity-0 transition group-hover:bg-berry/55 group-hover:opacity-100">{p.name}</span>
          </Link>
        ))}
      </div>
    </section>
  );
}

export default function Home() {
  const { data: options } = useFetch("/builder-options");
  const { data: categories } = useFetch("/categories", { initial: [] });
  useSeo({
    description: "Hand-finished celebration cakes baked to order in Metro Manila. Shop signature cakes, design your dream cake, and schedule delivery or pickup.",
    jsonLd: {
      "@context": "https://schema.org",
      "@type": "Bakery",
      name: "Whisk & Reverie",
      slogan: "Sweet moments, beautifully crafted.",
      servesCuisine: "Cakes and pastries",
      priceRange: "₱₱",
      areaServed: "Metro Manila, Philippines",
      currenciesAccepted: "PHP",
      paymentAccepted: "Cash, GCash, Maya, Bank transfer",
    },
  });

  return (
    <>
      <Hero />
      <Marquee />
      <OccasionRail categories={categories} />
      <Signature />
      <ProductRail eyebrow="Best-sellers" title="The ones everyone reorders." params={{ collection: "bestsellers", per_page: 8, sort: "popular" }} link="/shop?collection=bestsellers" linkLabel="Shop best-sellers" />
      <BuilderFeature options={options} />
      <ProductRail dark eyebrow="Seasonal & limited" title="Here for a short, sweet while." params={{ collection: "seasonal", per_page: 8 }} link="/shop/seasonal" linkLabel="See what's in season" />
      <FlavorTeaser options={options} />
      <Tools />
      <About />
      <Reviews />
      <FaqTeaser />
      <div className="text-paper">
        <ScallopEdge color="#F8EEE3" />
      </div>
      <Social />
    </>
  );
}
