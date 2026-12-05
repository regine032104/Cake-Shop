import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate, useParams, useSearchParams } from "react-router-dom";
import { Search, X } from "lucide-react";
import api, { errorMessage } from "../lib/api";
import { useFetch } from "../hooks/useFetch";
import { useSeo } from "../lib/seo";
import { formatPeso } from "../lib/format";
import { OCCASIONS } from "../lib/content";
import { EmptyState, ErrorState, PageHeader } from "../components/ui";
import { ProductGrid } from "../components/shop/ProductCard";

const SORTS = [
  ["featured", "Featured"],
  ["popular", "Most popular"],
  ["rating", "Highest rated"],
  ["newest", "Newest"],
  ["price_asc", "Price: low to high"],
  ["price_desc", "Price: high to low"],
];
const PRICES = [
  ["", "", "Any price"],
  ["", "1000", "Under ₱1,000"],
  ["1000", "2000", "₱1,000 – ₱2,000"],
  ["2000", "3500", "₱2,000 – ₱3,500"],
  ["3500", "", "₱3,500 and up"],
];
const COLLECTIONS = { signature: "Signature collection", seasonal: "Seasonal & limited", bestsellers: "Best-sellers", featured: "Featured cakes" };
const FLAVORS = ["Vanilla", "Chocolate", "Ube", "Mango", "Matcha", "Red velvet", "Caramel", "Pistachio", "Lemon", "Strawberry"];
const PER_PAGE = 12;

function FilterSelect({ id, label, value, onChange, options, active = Boolean(value) }) {
  return (
    <div className="min-w-0">
      <label htmlFor={id} className="mb-1.5 block text-[0.68rem] font-semibold tracking-[0.14em] text-cocoa-soft uppercase">
        {label}
      </label>
      <select id={id} className={`field field-sm select ${active ? "is-set" : ""}`} value={value} onChange={(e) => onChange(e.target.value)}>
        {options.map(([v, l]) => (
          <option key={v} value={v}>
            {l}
          </option>
        ))}
      </select>
    </div>
  );
}

export default function Shop() {
  const { category } = useParams();
  const [params, setParams] = useSearchParams();
  const navigate = useNavigate();
  const { data: categories } = useFetch("/categories", { initial: [] });
  const [items, setItems] = useState([]);
  const [meta, setMeta] = useState({ page: 1, last: 1, total: 0 });
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState(null);
  const [query, setQuery] = useState(params.get("q") || "");

  const current = (categories || []).find((c) => c.slug === category);
  const collection = params.get("collection");
  const occasion = params.get("occasion");
  const flavor = params.get("flavor");
  const min = params.get("min") || "";
  const max = params.get("max") || "";
  const queryKey = `${category || ""}|${params.toString()}`;

  const apiParams = useMemo(() => {
    const p = { per_page: PER_PAGE, category: category || undefined };
    for (const k of ["q", "occasion", "collection", "flavor", "min", "max", "sort"]) if (params.get(k)) p[k] = params.get(k);
    return p;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [queryKey]);

  const load = async (page = 1) => {
    page === 1 ? setLoading(true) : setLoadingMore(true);
    setError(null);
    try {
      const { data } = await api.get("/products", { params: { ...apiParams, page } });
      setItems((prev) => (page === 1 ? data.data : [...prev, ...data.data]));
      setMeta({ page: data.current_page, last: data.last_page, total: data.total });
    } catch (e) {
      setError(errorMessage(e));
    } finally {
      setLoading(false);
      setLoadingMore(false);
    }
  };

  useEffect(() => {
    load(1);
    setQuery(params.get("q") || "");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [apiParams]);

  const setParam = (changes) => {
    const next = new URLSearchParams(params);
    Object.entries(changes).forEach(([k, v]) => (v ? next.set(k, v) : next.delete(k)));
    setParams(next, { replace: true });
  };
  const goCategory = (slug) => navigate({ pathname: slug ? `/shop/${slug}` : "/shop", search: params.toString() }, { replace: true });

  const title = current?.name || (collection && COLLECTIONS[collection]) || (occasion && `${occasion} cakes`) || (params.get("q") ? `Results for “${params.get("q")}”` : "The Collection");
  const description = current?.description || "Every cake is baked to order in small batches, finished by hand and delivered across Metro Manila.";
  useSeo({ title: current?.name || "Shop cakes", description });

  // Price is one dropdown over two URL params; a hand-typed range that matches no preset still shows.
  const priceKey = `${min}-${max}`;
  const priceOptions = PRICES.map(([lo, hi, l]) => [`${lo}-${hi}`, l]);
  if (!priceOptions.some(([k]) => k === priceKey)) priceOptions.push([priceKey, `${min ? formatPeso(min) : "₱0"} – ${max ? formatPeso(max) : "any"}`]);

  const chips = [
    params.get("q") && ["q", `“${params.get("q")}”`],
    collection && ["collection", COLLECTIONS[collection] || collection],
  ].filter(Boolean);
  const anyFilter = Boolean(category || occasion || flavor || min || max || chips.length);

  return (
    <>
      <PageHeader className="!pb-6 md:!pb-8" crumbs={[{ label: "Home", to: "/" }, { label: "Shop", to: "/shop" }, ...(current ? [{ label: current.name }] : [])]} eyebrow={current ? "Category" : "Shop"} title={title}>
        {description}
      </PageHeader>

      <div className="container-page">
        <section aria-label="Filter and sort cakes" className="border-y hairline py-4 md:py-5">
          <div className="grid grid-cols-2 gap-x-3 gap-y-3.5 sm:grid-cols-3 lg:grid-cols-[minmax(0,1.25fr)_repeat(4,minmax(0,1fr))_minmax(0,1fr)] lg:items-end">
            <form
              role="search"
              className="col-span-2 min-w-0 sm:col-span-3 lg:col-span-1"
              onSubmit={(e) => {
                e.preventDefault();
                setParam({ q: query.trim() });
              }}
            >
              <label htmlFor="shop-q" className="mb-1.5 block text-[0.68rem] font-semibold tracking-[0.14em] text-cocoa-soft uppercase">
                Search
              </label>
              <div className="relative">
                <Search size={15} className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-cocoa-soft" aria-hidden="true" />
                <input id="shop-q" type="search" enterKeyHint="search" className="field field-sm !pl-9" placeholder="Ube, bento, wedding…" value={query} onChange={(e) => setQuery(e.target.value)} />
              </div>
            </form>
            <FilterSelect id="f-category" label="Category" value={category || ""} onChange={(v) => goCategory(v || null)} options={[["", "All cakes"], ...(categories || []).map((c) => [c.slug, c.name])]} />
            <FilterSelect id="f-price" label="Price" value={priceKey} active={Boolean(min || max)} onChange={(v) => {
              const [lo, hi] = v.split("-");
              setParam({ min: lo, max: hi });
            }} options={priceOptions} />
            <FilterSelect id="f-occasion" label="Occasion" value={occasion || ""} onChange={(v) => setParam({ occasion: v })} options={[["", "Any occasion"], ...OCCASIONS.map((o) => [o.value, o.label])]} />
            <FilterSelect id="f-flavor" label="Flavour" value={flavor || ""} onChange={(v) => setParam({ flavor: v })} options={[["", "Any flavour"], ...FLAVORS.map((f) => [f, f])]} />
            <div className="col-span-2 sm:col-span-1 hairline lg:border-l lg:pl-3">
              <FilterSelect id="f-sort" label="Sort by" value={params.get("sort") || "featured"} active={false} onChange={(v) => setParam({ sort: v === "featured" ? "" : v })} options={SORTS} />
            </div>
          </div>

          {anyFilter && (
            <div className="mt-4 flex flex-wrap items-center gap-2">
              {chips.map(([key, label]) => (
                <button key={key} className="chip !min-h-8 bg-paper text-[0.8rem]" onClick={() => setParam({ [key]: "" })} aria-label={`Remove filter ${label}`}>
                  {label} <X size={13} />
                </button>
              ))}
              <button className="text-sm font-medium text-berry underline-offset-4 hover:underline" onClick={() => navigate("/shop", { replace: true })}>
                Clear all filters
              </button>
            </div>
          )}
        </section>
        <p className="sr-only" aria-live="polite">
          {loading ? "Loading cakes" : `${meta.total} ${meta.total === 1 ? "cake" : "cakes"} found`}
        </p>

        <section aria-label="Products" className="mt-8 md:mt-10">
          {error ? (
            <ErrorState message={error} onRetry={() => load(1)} />
          ) : !loading && items.length === 0 ? (
            <EmptyState
              title="No cakes match — yet"
              action={
                <div className="flex flex-col gap-3 sm:flex-row">
                  <button className="btn btn-outline" onClick={() => navigate("/shop")}>
                    Clear filters
                  </button>
                  <Link to="/design-your-cake" className="btn btn-primary">
                    Design Your Dream Cake
                  </Link>
                </div>
              }
            >
              Try a different flavour or price range, or design exactly what you have in mind.
            </EmptyState>
          ) : (
            <ProductGrid products={items} loading={loading} count={PER_PAGE} cols="md:grid-cols-3 xl:grid-cols-4" />
          )}

          {!loading && meta.page < meta.last && (
            <div className="mt-14 flex justify-center">
              <button className="btn btn-outline" onClick={() => load(meta.page + 1)} disabled={loadingMore}>
                {loadingMore ? "Loading…" : "Load more cakes"}
              </button>
            </div>
          )}
        </section>
      </div>
    </>
  );
}
