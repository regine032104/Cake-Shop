import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { useFetch } from "../hooks/useFetch";
import { useSeo } from "../lib/seo";
import { Img, PageHeader, Reveal } from "../components/ui";
import { ProductGrid } from "../components/shop/ProductCard";

function Collection({ eyebrow, title, body, params, link, tone = "" }) {
  const { data, loading } = useFetch("/products", { params });
  return (
    <section className={`py-16 md:py-24 ${tone}`}>
      <div className="container-page">
        <div className="mb-10 flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
          <div className="max-w-2xl">
            <p className="eyebrow mb-3">{eyebrow}</p>
            <h2 className="display-lg">{title}</h2>
            <p className="lede mt-4">{body}</p>
          </div>
          <Link to={link} className="btn btn-outline self-start md:self-auto">
            View all <ArrowRight size={16} />
          </Link>
        </div>
        <ProductGrid products={data?.data || []} loading={loading} count={4} />
      </div>
    </section>
  );
}

export default function Collections() {
  useSeo({ title: "Collections", description: "Our signature cakes, seasonal limited runs, best-sellers and every category in the studio." });
  const { data: categories } = useFetch("/categories", { initial: [] });
  return (
    <>
      <PageHeader crumbs={[{ label: "Home", to: "/" }, { label: "Collections" }]} eyebrow="Collections" title="Curated, the way we'd set the table.">
        Signature recipes, limited seasonal runs and the cakes our regulars reorder most.
      </PageHeader>
      <Collection eyebrow="Signature" title="The Whisk & Reverie seal" body="House recipes we've refined over many birthdays. Each carries our seal." params={{ collection: "signature", per_page: 8, sort: "popular" }} link="/shop?collection=signature" tone="paper-grain" />
      <Collection eyebrow="Seasonal & limited" title="Here for a short, sweet while" body="Small batches built around the season's fruit and festivities." params={{ collection: "seasonal", per_page: 4 }} link="/shop?collection=seasonal" />
      <Collection eyebrow="Best-sellers" title="Reordered again and again" body="The cakes that keep coming back to the same tables." params={{ collection: "bestsellers", per_page: 4, sort: "popular" }} link="/shop?collection=bestsellers" tone="bg-rose-soft/50" />

      <section className="container-page py-16 md:py-24" aria-labelledby="cat-h">
        <p className="eyebrow mb-3">Every category</p>
        <h2 id="cat-h" className="display-lg mb-10">
          Browse the studio
        </h2>
        <div className="grid grid-cols-2 gap-4 md:grid-cols-4 md:gap-6">
          {(categories || []).map((c, i) => (
            <Reveal key={c.slug} delay={(i % 4) * 0.05}>
              <Link to={`/shop/${c.slug}`} className="group block">
                <div className="relative overflow-hidden rounded-xs">
                  {c.cover ? <Img src={c.cover.url} alt="" ratio="1 / 1" width={500} sizes="(min-width: 768px) 25vw, 50vw" imgClassName="transition-transform duration-700 group-hover:scale-105" /> : <div className="aspect-square bg-paper" />}
                  <div className="absolute inset-0 bg-linear-to-t from-cocoa/70 via-transparent to-transparent" />
                  <div className="absolute inset-x-0 bottom-0 p-4 text-cream">
                    <p className="font-display text-xl leading-tight">{c.name}</p>
                    <p className="text-xs text-cream/80">{c.products_count} cakes</p>
                  </div>
                </div>
              </Link>
            </Reveal>
          ))}
        </div>
      </section>
    </>
  );
}
