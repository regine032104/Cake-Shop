import { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Users } from "lucide-react";
import { useFetch } from "../hooks/useFetch";
import { useSeo } from "../lib/seo";
import { formatPeso } from "../lib/format";
import { Accordion, PageHeader } from "../components/ui";

const DIAMETER = { "4in": 4, "6in": 6, "8in": 8, "10in": 10, "12in": 12 };
const HEIGHT = { "4in": '3"', "6in": '4"', "8in": '4"', "10in": '4.5"', "12in": '4.5"' };

export default function SizeGuide() {
  useSeo({ title: "Size & Serving Guide", description: "How much cake do you need? Match guest counts to cake sizes, from bento for two to a 40-guest celebration." });
  const { data: o } = useFetch("/builder-options");
  const [guests, setGuests] = useState(12);
  const [style, setStyle] = useState("party");
  const sizes = o?.sizes || [];
  const factor = style === "dessert" ? 0.75 : 1; // dessert wedges are larger, so fewer per cake
  const fit = sizes.find((s) => guests <= Math.floor(s.guests[1] * factor)) || null;

  return (
    <>
      <PageHeader crumbs={[{ label: "Home", to: "/" }, { label: "Size guide" }]} eyebrow="Size & serving guide" title="How much cake do you need?">
        Slide to your guest count. We'll suggest a size and show how it compares.
      </PageHeader>
      <div className="container-page">
        <div className="grid gap-10 rounded-sm bg-paper p-6 sm:p-10 grid-cols-1 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <label htmlFor="guests" className="eyebrow flex items-center gap-2">
              <Users size={15} /> Guests
            </label>
            <p className="mt-3 font-display text-6xl tabular-nums" aria-live="polite">
              {guests}
              {guests >= 60 && "+"}
            </p>
            <input id="guests" type="range" min={2} max={60} value={guests} onChange={(e) => setGuests(Number(e.target.value))} className="mt-6 w-full accent-berry" />
            <fieldset className="mt-8">
              <legend className="field-label">How will you serve it?</legend>
              <div className="mt-2 grid grid-cols-2 gap-2">
                <button className="tile" aria-pressed={style === "party"} onClick={() => setStyle("party")}>
                  <span className="font-medium">Party slices</span>
                  <span className="text-xs text-cocoa-soft">1 × 2 in, alongside other food</span>
                </button>
                <button className="tile" aria-pressed={style === "dessert"} onClick={() => setStyle("dessert")}>
                  <span className="font-medium">Dessert wedges</span>
                  <span className="text-xs text-cocoa-soft">Generous, cake is the star</span>
                </button>
              </div>
            </fieldset>
          </div>
          <div className="lg:col-span-7">
            {fit ? (
              <>
                <p className="eyebrow">We suggest</p>
                <p className="display-md mt-2">{fit.label}</p>
                <p className="mt-2 text-cocoa-soft">
                  Serves {fit.servings} party slices · custom designs from {formatPeso(fit.price)}
                </p>
              </>
            ) : (
              <>
                <p className="eyebrow">For a crowd</p>
                <p className="display-md mt-2">Go tiered — or add cupcakes.</p>
                <p className="mt-2 text-cocoa-soft">Above 40 guests we recommend a two- or three-tier cake, or a 12-inch cake with a cupcake tower. Message us and we'll plan it with you.</p>
              </>
            )}
            <div className="mt-8 flex items-end gap-2 border-b hairline pb-4" aria-hidden="true">
              {sizes.map((s) => {
                const active = fit?.id === s.id;
                return (
                  <div key={s.id} className="flex min-w-0 flex-col items-center gap-2" style={{ flex: `${DIAMETER[s.id]} 1 0` }}>
                    <div className={`rounded-[50%] border transition-colors ${active ? "border-berry bg-rose" : "border-cocoa/20 bg-cream"}`} style={{ width: "100%", aspectRatio: "1 / 0.42" }} />
                    <div className={`-mt-2 rounded-b-sm border-x border-b transition-colors ${active ? "border-berry bg-rose/70" : "border-cocoa/20 bg-cream"}`} style={{ width: "100%", height: 26 + DIAMETER[s.id] * 1.4 }} />
                    <span className={`text-xs ${active ? "font-semibold text-berry" : "text-cocoa-soft"}`}>{s.id.replace("in", '"')}</span>
                  </div>
                );
              })}
            </div>
            <div className="mt-6 flex flex-col gap-3 sm:flex-row">
              <Link to={`/design-your-cake?size=${fit?.id || "12in"}`} className="btn btn-primary">
                Design Your Dream Cake <ArrowRight size={16} />
              </Link>
              <Link to="/shop" className="btn btn-outline">
                Explore the Collection
              </Link>
            </div>
          </div>
        </div>

        <div className="mt-14 overflow-x-auto">
          <table className="w-full min-w-[560px] text-left text-sm">
            <caption className="mb-4 text-left font-display text-2xl">Size chart</caption>
            <thead>
              <tr className="border-b border-cocoa text-xs tracking-[0.14em] uppercase">
                <th className="py-3">Size</th>
                <th className="py-3">Diameter × height</th>
                <th className="py-3">Party slices</th>
                <th className="py-3">Dessert wedges</th>
                <th className="py-3 text-right">Custom from</th>
              </tr>
            </thead>
            <tbody className="divide-y hairline">
              {sizes.map((s) => (
                <tr key={s.id} className={fit?.id === s.id ? "bg-rose-soft/50" : ""}>
                  <td className="py-4 font-medium">{s.label}</td>
                  <td className="py-4">
                    {DIAMETER[s.id]}" × {HEIGHT[s.id]}
                  </td>
                  <td className="py-4">{s.servings}</td>
                  <td className="py-4">
                    {Math.max(2, Math.floor(s.guests[0] * 0.75))}–{Math.floor(s.guests[1] * 0.75)}
                  </td>
                  <td className="py-4 text-right tabular-nums">{formatPeso(s.price)}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <p className="mt-3 text-xs text-cocoa-soft">Heights are for two-layer cakes. Tall drum shapes add about 1.5 inches. Bento and cupcake sets are sized per piece.</p>
        </div>

        <section className="mt-16 grid gap-10 grid-cols-1 lg:grid-cols-12">
          <h2 className="display-md lg:col-span-4">Cutting & serving tips</h2>
          <Accordion
            className="lg:col-span-8"
            items={[
              { q: "How do I cut party slices?", a: "Cut a circle about 2 inches in from the edge, slice that outer ring into 1-inch pieces, then repeat with the next ring. The centre becomes the last few slices." },
              { q: "Should I order extra?", a: "If cake is the only dessert, or the party runs late, size up once. Leftovers keep well in the fridge for two days." },
              { q: "What about tiered cakes?", a: "Tiered cakes are stacked on hidden supports. Our wedding collection lists servings per design; for custom tiers, request a quote in the Design Studio." },
            ]}
          />
        </section>
      </div>
    </>
  );
}
