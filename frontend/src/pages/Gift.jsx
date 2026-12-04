import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowRight, Gift as GiftIcon, CalendarClock, Mail, Package } from "lucide-react";
import { useFetch } from "../hooks/useFetch";
import { useShop } from "../context/ShopContext";
import { useSeo } from "../lib/seo";
import { formatPeso } from "../lib/format";
import { BRAND_IMAGES } from "../lib/content";
import { Field, Img, PageHeader } from "../components/ui";
import { ProductGrid } from "../components/shop/ProductCard";
import { Seal } from "../components/brand/Brand";
import { GIFT_KEY } from "../lib/storageKeys";

export default function Gift() {
  useSeo({ title: "Gift a Cake", description: "Send a hand-finished cake with a card message, gift wrap and scheduled delivery anywhere in Metro Manila." });
  const { settings, cartCount } = useShop();
  const navigate = useNavigate();
  const { data, loading } = useFetch("/products", { params: { category: "bento", per_page: 4, sort: "popular" } });
  const [g, setG] = useState({ recipient_name: "", recipient_phone: "", sender_name: "", card_message: "", wrap: true, premium_card: false, hide_price: true });
  const set = (k) => (e) => setG((x) => ({ ...x, [k]: e.target.type === "checkbox" ? e.target.checked : e.target.value }));

  const save = (to) => {
    sessionStorage.setItem(GIFT_KEY, JSON.stringify({ ...g, enabled: true }));
    navigate(to);
  };

  return (
    <>
      <PageHeader crumbs={[{ label: "Home", to: "/" }, { label: "Gift a cake" }]} eyebrow="Gift a cake" title="Send something sweeter than a message.">
        Choose a cake, write your card, and pick the day it arrives. We'll handle the ribbon, the rider and the surprise.
      </PageHeader>
      <div className="container-page grid gap-12 grid-cols-1 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <ol className="grid gap-px overflow-hidden rounded-xs bg-[color-mix(in_oklab,var(--color-cocoa)_14%,transparent)] sm:grid-cols-4">
            {[
              [GiftIcon, "Choose a cake", "From the shop or the studio"],
              [Mail, "Write the card", "Up to 300 characters"],
              [Package, "Wrap it", `Ribbon & wrap +${formatPeso(settings.gift_wrap_fee)}`],
              [CalendarClock, "Schedule it", "Pick the date & time slot"],
            ].map(([Icon, t, d], i) => (
              <li key={t} className="bg-cream p-5">
                <Icon size={22} strokeWidth={1.5} className="text-berry" />
                <p className="mt-4 text-xs text-cocoa-soft">Step {i + 1}</p>
                <p className="font-display text-lg">{t}</p>
                <p className="mt-1 text-xs text-cocoa-soft">{d}</p>
              </li>
            ))}
          </ol>

          <form
            className="mt-10 grid gap-4 sm:grid-cols-2"
            onSubmit={(e) => {
              e.preventDefault();
              save(cartCount ? "/checkout?gift=1" : "/shop");
            }}
          >
            <h2 className="font-display text-2xl sm:col-span-2">Gift details</h2>
            <Field label="Recipient's name" required value={g.recipient_name} onChange={set("recipient_name")} />
            <Field label="Recipient's mobile" type="tel" value={g.recipient_phone} onChange={set("recipient_phone")} hint="Only used to coordinate delivery." />
            <Field label="From" value={g.sender_name} onChange={set("sender_name")} />
            <div />
            <Field className="sm:col-span-2" label="Card message" as="textarea" rows={4} maxLength={300} value={g.card_message} onChange={set("card_message")} placeholder="Happy birthday! Wish I could be there to sing off-key in person." hint={`${g.card_message.length}/300`} />
            <div className="space-y-3 sm:col-span-2">
              <label className="flex items-center gap-3 text-sm">
                <input type="checkbox" className="h-5 w-5 accent-berry" checked={g.wrap} onChange={set("wrap")} /> Ribbon & gift wrap +{formatPeso(settings.gift_wrap_fee)}
              </label>
              <label className="flex items-center gap-3 text-sm">
                <input type="checkbox" className="h-5 w-5 accent-berry" checked={g.premium_card} onChange={set("premium_card")} /> Premium letterpress card +{formatPeso(settings.greeting_card_fee)}
              </label>
              <label className="flex items-center gap-3 text-sm">
                <input type="checkbox" className="h-5 w-5 accent-berry" checked={g.hide_price} onChange={set("hide_price")} /> Hide prices from the recipient
              </label>
            </div>
            <div className="flex flex-col gap-3 sm:col-span-2 sm:flex-row">
              <button className="btn btn-primary">
                {cartCount ? "Continue to checkout" : "Save & choose a cake"} <ArrowRight size={16} />
              </button>
              {!cartCount && (
                <button type="button" className="btn btn-outline" onClick={() => save("/design-your-cake")}>
                  Save & design a cake
                </button>
              )}
            </div>
            <p className="text-xs text-cocoa-soft sm:col-span-2">Your gift details are kept in this browser tab and added to checkout automatically.</p>
          </form>
        </div>

        {/* card preview */}
        <aside className="lg:col-span-5" aria-label="Card preview">
          <div className="lg:sticky lg:top-28">
            <div className="relative">
              <Img src={BRAND_IMAGES.celebration.url} alt={BRAND_IMAGES.celebration.alt} ratio="4 / 3" width={900} sizes="(min-width: 1024px) 38vw, 100vw" className="rounded-xs" />
              <div className="relative mx-6 -mt-20 rotate-[-2deg] rounded-xs bg-[#fffdf9] p-7 shadow-[0_30px_60px_-30px_rgb(73_51_44/.6)]">
                <div className="flex items-center justify-between">
                  <Seal size={34} />
                  <span className="text-[0.6rem] font-semibold tracking-[0.3em] text-cocoa-soft uppercase">{g.premium_card ? "Letterpress" : "Gift card"}</span>
                </div>
                <p className="mt-5 font-display text-lg">Dear {g.recipient_name || "you"},</p>
                <p className="mt-3 min-h-16 font-display text-xl leading-snug text-berry italic">{g.card_message || "Your message will appear here, written in our studio's hand."}</p>
                <p className="mt-4 text-right text-sm">— {g.sender_name || "someone who loves you"}</p>
              </div>
            </div>
          </div>
        </aside>
      </div>

      <section className="container-page py-16 md:py-24">
        <div className="mb-8 flex items-end justify-between">
          <h2 className="display-md">Little gifts, big feelings</h2>
          <Link to="/shop/bento" className="btn btn-ghost">
            All bento cakes <ArrowRight size={15} />
          </Link>
        </div>
        <ProductGrid products={data?.data || []} loading={loading} count={4} />
      </section>
    </>
  );
}
