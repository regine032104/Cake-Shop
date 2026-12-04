import { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { useFetch } from "../hooks/useFetch";
import { useSeo } from "../lib/seo";
import { formatPeso } from "../lib/format";
import { ErrorState, PageHeader, Reveal } from "../components/ui";
import { LoadingScreen } from "../components/brand/Brand";
import { ProductGrid } from "../components/shop/ProductCard";
import CakePreview from "../components/builder/CakePreview";

const SEARCH = {
  "vanilla-bean": "Vanilla",
  "dark-chocolate": "Chocolate",
  "red-velvet": "Red Velvet",
  "ube-macapuno": "Ube",
  matcha: "Matcha",
  "lemon-chiffon": "Lemon",
  "salted-caramel": "Caramel",
  "earl-grey": "Earl Grey",
  pistachio: "Pistachio",
  mango: "Mango",
};
const MOODS = {
  "vanilla-bean": ["comforting", "classic"],
  "dark-chocolate": ["indulgent", "rich"],
  "red-velvet": ["romantic", "rich"],
  "ube-macapuno": ["nostalgic", "local"],
  matcha: ["fresh", "less sweet"],
  "lemon-chiffon": ["fresh", "light"],
  "salted-caramel": ["indulgent", "cozy"],
  "earl-grey": ["elegant", "less sweet"],
  pistachio: ["elegant", "nutty"],
  mango: ["sunny", "local", "light"],
};
const FILTERS = ["all", "light", "rich", "local", "less sweet", "indulgent", "elegant"];

export default function Flavors() {
  useSeo({ title: "Flavor Discovery", description: "Explore our ten sponges — tasting notes, textures and the fillings we pair them with." });
  const { data: o, loading, error, reload } = useFetch("/builder-options");
  const [selected, setSelected] = useState("ube-macapuno");
  const [mood, setMood] = useState("all");
  const { data: products, loading: pLoading } = useFetch("/products", { params: { flavor: SEARCH[selected], per_page: 4, sort: "popular" } });

  if (loading) return <LoadingScreen />;
  if (error) return <div className="container-page py-20"><ErrorState message={error} onRetry={reload} /></div>;

  const flavor = o.flavors.find((f) => f.id === selected);
  const fillings = Object.fromEntries(o.fillings.map((f) => [f.id, f.label]));
  const list = o.flavors.filter((f) => mood === "all" || MOODS[f.id]?.includes(mood));

  return (
    <>
      <PageHeader crumbs={[{ label: "Home", to: "/" }, { label: "Flavor discovery" }]} eyebrow="Flavor discovery" title="Find the flavour that tastes like your celebration.">
        Ten sponges, baked from scratch. Pick one to read its notes, see our favourite pairings and the cakes that use it.
      </PageHeader>
      <div className="container-page">
        <div className="no-scrollbar -mx-1 mb-8 flex gap-2 overflow-x-auto px-1" role="group" aria-label="Filter by mood">
          {FILTERS.map((m) => (
            <button key={m} className="chip shrink-0 capitalize" aria-pressed={mood === m} onClick={() => setMood(m)}>
              {m === "all" ? "All flavours" : m}
            </button>
          ))}
        </div>
        <div className="grid gap-10 grid-cols-1 lg:grid-cols-12">
          <ul className="space-y-1 lg:col-span-4" role="listbox" aria-label="Flavours">
            {list.map((f) => (
              <li key={f.id}>
                <button
                  role="option"
                  aria-selected={selected === f.id}
                  onClick={() => setSelected(f.id)}
                  className={`flex w-full items-center justify-between gap-3 border-b hairline py-4 text-left transition-colors ${selected === f.id ? "text-berry" : "hover:text-berry"}`}
                >
                  <span className="font-display text-xl">{f.label}</span>
                  <span className="text-xs text-cocoa-soft">{f.texture}</span>
                </button>
              </li>
            ))}
          </ul>
          <Reveal key={selected} className="lg:col-span-8">
            <div className="grid gap-8 rounded-sm bg-paper p-6 sm:p-10 md:grid-cols-2">
              <div>
                <p className="eyebrow">Tasting notes</p>
                <h2 className="display-md mt-3">{flavor.label}</h2>
                <p className="lede mt-4">{flavor.notes}.</p>
                <dl className="mt-6 space-y-3 text-sm">
                  <div className="flex justify-between border-b hairline pb-2">
                    <dt className="text-cocoa-soft">Texture</dt>
                    <dd>{flavor.texture}</dd>
                  </div>
                  <div className="flex justify-between border-b hairline pb-2">
                    <dt className="text-cocoa-soft">Mood</dt>
                    <dd className="capitalize">{(MOODS[flavor.id] || []).join(", ")}</dd>
                  </div>
                  <div className="flex justify-between border-b hairline pb-2">
                    <dt className="text-cocoa-soft">In a custom cake</dt>
                    <dd>{flavor.price ? `+${formatPeso(flavor.price)}` : "Included"}</dd>
                  </div>
                </dl>
                <p className="eyebrow mt-8 mb-3">Pairs beautifully with</p>
                <div className="flex flex-wrap gap-2">
                  {flavor.pairs.map((p) => (
                    <span key={p} className="badge bg-cream text-berry normal-case tracking-normal text-sm">
                      {fillings[p] || p}
                    </span>
                  ))}
                </div>
                <Link to={`/design-your-cake?flavor=${flavor.id}`} className="btn btn-primary mt-8">
                  Design with {flavor.label.split(" ").slice(-1)[0]} <ArrowRight size={16} />
                </Link>
              </div>
              <CakePreview options={o} config={{ shape: "round", size: "6in", layers: 3, flavor: flavor.id, filling: flavor.pairs[0], frosting: "semi-naked", palette: "vanilla-cream", decoration: "minimal", toppings: [] }} />
            </div>
          </Reveal>
        </div>

        <section className="py-16 md:py-20">
          <h2 className="display-md mb-8">Cakes with {flavor.label}</h2>
          {!pLoading && !products?.data?.length ? (
            <p className="text-cocoa-soft">
              No ready-made cakes use this flavour right now —{" "}
              <Link to={`/design-your-cake?flavor=${flavor.id}`} className="link-underline text-berry">
                design one
              </Link>
              .
            </p>
          ) : (
            <ProductGrid products={products?.data || []} loading={pLoading} count={4} />
          )}
        </section>
      </div>
    </>
  );
}
