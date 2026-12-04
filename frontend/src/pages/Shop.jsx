import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate, useParams, useSearchParams } from "react-router-dom";
import { SlidersHorizontal, X } from "lucide-react";
import api, { errorMessage } from "../lib/api";
import { useFetch } from "../hooks/useFetch";
import { useSeo } from "../lib/seo";
import { formatPeso } from "../lib/format";
import { OCCASIONS } from "../lib/content";
import { EmptyState, ErrorState, Modal, PageHeader } from "../components/ui";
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

function Filters({ categories, category, params, setParam, onNavigateCategory }) {
  const min = params.get("min") || "";
  const max = params.get("max") || "";
  return (
    <div className="space-y-9">
      <fieldset>
        <legend className="eyebrow mb-4">Category</legend>
        <ul className="space-y-1.5 text-[0.95rem]">
          <li>
            <button onClick={() => onNavigateCategory(null)} className={`text-left hover:text-berry ${!category ? "font-semibold text-berry" : ""}`} aria-current={!category ? "true" : undefined}>
              All cakes
            </button>
          </li>
          {categories.map((c) => (
            <li key={c.slug} className="flex items-center justify-between gap-2">
              <button onClick={() => onNavigateCategory(c.slug)} className={`text-left hover:text-berry ${category === c.slug ? "font-semibold text-berry" : ""}`} aria-current={category === c.slug ? "true" : undefined}>
                {c.name}
              </button>
              <span className="text-xs text-cocoa-soft tabular-nums">{c.products_count}</span>
            </li>
          ))}
        </ul>
      </fieldset>
      <fieldset>
        <legend className="eyebrow mb-4">Price</legend>
        <div className="space-y-2">
          {PRICES.map(([lo, hi, label]) => {
            const active = min === lo && max === hi;
            return (
              <label key={label} className="flex cursor-pointer items-center gap-3 text-[0.95rem]">
                <input type="radio" name="price" className="h-4 w-4 accent-berry" checked={active} onChange={() => setParam({ min: lo, max: hi })} />
                {label}
              </label>
            );
          })}
        </div>
      </fieldset>
      <fieldset>
        <legend className="eyebrow mb-4">Occasion</legend>
        <div className="flex flex-wrap gap-2">
          {OCCASIONS.map((o) => (
            <button key={o.value} className="chip" aria-pressed={params.get("occasion") === o.value} onClick={() => setParam({ occasion: params.get("occasion") === o.value ? "" : o.value })}>
              {o.label}
            </button>
          ))}
        </div>
      </fieldset>
      <fieldset>
        <legend className="eyebrow mb-4">Flavour</legend>
        <div className="flex flex-wrap gap-2">
          {FLAVORS.map((f) => (
            <button key={f} className="chip" aria-pressed={params.get("flavor") === f} onClick={() => setParam({ flavor: params.get("flavor") === f ? "" : f })}>
              {f}
            </button>
          ))}
        </div>
      </fieldset>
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
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [query, setQuery] = useState(params.get("q") || "");

  const current = (categories || []).find((c) => c.slug === category);
  const collection = params.get("collection");
  const occasion = params.get("occasion");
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
  const goCategory = (slug) => {
    setFiltersOpen(false);
    navigate({ pathname: slug ? `/shop/${slug}` : "/shop", search: params.toString() });
  };

  const title = current?.name || (collection && COLLECTIONS[collection]) || (occasion && `${OCCASIONS.find((o) => o.value === occasion)?.label || occasion} cakes`) || (params.get("q") ? `Results for “${params.get("q")}”` : "The Collection");
  const description = current?.description || "Every cake is baked to order in small batches, finished by hand and delivered across Metro Manila.";
  useSeo({ title: current?.name || "Shop cakes", description });

  const chips = [
    params.get("q") && ["q", `“${params.get("q")}”`],
    occasion && ["occasion", occasion],
    params.get("flavor") && ["flavor", params.get("flavor")],
    collection && ["collection", COLLECTIONS[collection] || collection],
    (params.get("min") || params.get("max")) && ["price", `${params.get("min") ? formatPeso(params.get("min")) : "₱0"} – ${params.get("max") ? formatPeso(params.get("max")) : "any"}`],
  ].filter(Boolean);
  const activeCount = chips.length + (category ? 1 : 0);

  const filters = <Filters categories={categories || []} category={category} params={params} setParam={setParam} onNavigateCategory={goCategory} />;

  return (
    <>
      <PageHeader crumbs={[{ label: "Home", to: "/" }, { label: "Shop", to: "/shop" }, ...(current ? [{ label: current.name }] : [])]} eyebrow={current ? "Category" : "Shop"} title={title}>
        {description}
      </PageHeader>

      <div className="container-page grid gap-10 lg:grid-cols-[230px_1fr] xl:gap-14">
        <aside className="hidden lg:block" aria-label="Filters">
          <form
            className="mb-9"
            role="search"
            onSubmit={(e) => {
              e.preventDefault();
              setParam({ q: query.trim() });
            }}
          >
            <label htmlFor="shop-q" className="eyebrow mb-3 block">
              Search
            </label>
            <input id="shop-q" type="search" className="field" placeholder="Ube, bento, wedding…" value={query} onChange={(e) => setQuery(e.target.value)} />
          </form>
          {filters}
        </aside>

        <section aria-label="Products">
          <div className="sticky top-[68px] z-20 -mx-[clamp(1.1rem,4vw,2.75rem)] mb-8 flex items-center justify-between gap-3 border-y hairline bg-cream/95 px-[clamp(1.1rem,4vw,2.75rem)] py-3 backdrop-blur md:top-20 lg:static lg:mx-0 lg:border-x-0 lg:border-t-0 lg:px-0 lg:pt-0 lg:pb-5">
            <button className="btn btn-outline btn-sm lg:hidden" onClick={() => setFiltersOpen(true)}>
              <SlidersHorizontal size={15} /> Filters{activeCount ? ` (${activeCount})` : ""}
            </button>
            <p className="hidden text-sm text-cocoa-soft lg:block" aria-live="polite">
              {loading ? "Loading cakes…" : `${meta.total} ${meta.total === 1 ? "cake" : "cakes"}`}
            </p>
            <label className="flex items-center gap-2 text-sm">
              <span className="hidden text-cocoa-soft sm:inline">Sort by</span>
              <select className="field !min-h-[38px] !w-auto !py-1.5 pr-8 text-sm" value={params.get("sort") || "featured"} onChange={(e) => setParam({ sort: e.target.value === "featured" ? "" : e.target.value })} aria-label="Sort products">
                {SORTS.map(([v, l]) => (
                  <option key={v} value={v}>
                    {l}
                  </option>
                ))}
              </select>
            </label>
          </div>

          {chips.length > 0 && (
            <div className="mb-8 flex flex-wrap items-center gap-2">
              {chips.map(([key, label]) => (
                <button key={key} className="chip bg-paper" onClick={() => setParam(key === "price" ? { min: "", max: "" } : { [key]: "" })} aria-label={`Remove filter ${label}`}>
                  {label} <X size={13} />
                </button>
              ))}
              <button className="btn-ghost text-sm" onClick={() => setParams({}, { replace: true })}>
                Clear all
              </button>
            </div>
          )}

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
            <ProductGrid products={items} loading={loading} count={PER_PAGE} cols="sm:grid-cols-2 xl:grid-cols-3" />
          )}

          {!loading && meta.page < meta.last && (
            <div className="mt-14 flex flex-col items-center gap-3">
              <p className="text-sm text-cocoa-soft">
                Showing {items.length} of {meta.total}
              </p>
              <button className="btn btn-outline" onClick={() => load(meta.page + 1)} disabled={loadingMore}>
                {loadingMore ? "Loading…" : "Load more cakes"}
              </button>
            </div>
          )}
        </section>
      </div>

      <Modal open={filtersOpen} onClose={() => setFiltersOpen(false)} title="Filter cakes">
        <form
          className="mb-8"
          role="search"
          onSubmit={(e) => {
            e.preventDefault();
            setParam({ q: query.trim() });
            setFiltersOpen(false);
          }}
        >
          <label htmlFor="shop-q-m" className="eyebrow mb-3 block">
            Search
          </label>
          <input id="shop-q-m" type="search" className="field" placeholder="Ube, bento, wedding…" value={query} onChange={(e) => setQuery(e.target.value)} />
        </form>
        {filters}
        <div className="sticky bottom-0 -mx-6 mt-8 grid grid-cols-2 gap-3 border-t hairline bg-cream px-6 pt-4 sm:-mx-8 sm:px-8">
          <button className="btn btn-outline" onClick={() => navigate("/shop")}>
            Clear
          </button>
          <button className="btn btn-primary" onClick={() => setFiltersOpen(false)}>
            Show {meta.total} cakes
          </button>
        </div>
      </Modal>
    </>
  );
}
