import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ExternalLink, Pencil, Plus, Trash2 } from "lucide-react";
import toast from "react-hot-toast";
import api, { errorMessage } from "../../lib/api";
import { useFetch } from "../../hooks/useFetch";
import { formatPeso, titleCase } from "../../lib/format";
import { ConfirmDialog, ErrorState, Img, StatusPill } from "../../components/ui";
import { Pager, Panel, SearchBox, Select, StudioHeader, Table } from "./kit";

const AVAILABILITY = ["available", "made_to_order", "limited", "sold_out"];
const AVAIL_TONE = { available: "approved", made_to_order: "pending", limited: "reviewing", sold_out: "rejected" };

export default function Products() {
  const [q, setQ] = useState("");
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("");
  const [availability, setAvailability] = useState("");
  const [page, setPage] = useState(1);
  const [remove, setRemove] = useState(null);
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    const t = setTimeout(() => {
      setQuery(q);
      setPage(1);
    }, 350);
    return () => clearTimeout(t);
  }, [q]);
  const { data, loading, error, reload } = useFetch("/admin/products", { params: { q: query || undefined, category_id: category || undefined, availability: availability || undefined, page } });
  const { data: cats } = useFetch("/admin/categories", { initial: [] });
  const categories = Array.isArray(cats) ? cats : cats?.data || [];

  const destroy = async () => {
    setBusy(true);
    try {
      await api.delete(`/admin/products/${remove.id}`);
      toast.success("Product deleted");
      setRemove(null);
      reload();
    } catch (e) {
      toast.error(errorMessage(e));
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <StudioHeader
        title="Products"
        actions={
          <Link to="/studio/products/new" className="btn btn-primary btn-sm">
            <Plus size={15} /> New cake
          </Link>
        }
      >
        Every cake in the catalogue: prices, sizes, flavours, availability and photos.
      </StudioHeader>
      <Panel pad={false}>
        <div className="flex flex-wrap gap-2 border-b hairline p-4">
          <SearchBox value={q} onChange={setQ} placeholder="Search cakes" />
          <Select label="Category" value={category} onChange={(v) => { setCategory(v); setPage(1); }} options={[["", "All categories"], ...categories.map((c) => [String(c.id), c.name])]} />
          <Select label="Availability" value={availability} onChange={(v) => { setAvailability(v); setPage(1); }} options={[["", "Any availability"], ...AVAILABILITY.map((a) => [a, titleCase(a)])]} />
        </div>
        {error ? (
          <div className="p-6"><ErrorState message={error} onRetry={reload} /></div>
        ) : (
          <>
            <Table head={["Cake", "Category", { label: "Price", right: true }, "Availability", "Flags", { label: "", right: true }]} loading={loading} empty={data && !data.data.length ? "No cakes match these filters." : null}>
              {(data?.data || []).map((p) => (
                <tr key={p.id} className="hover:bg-paper/60">
                  <td className="px-4 py-3">
                    <Link to={`/studio/products/${p.id}`} className="flex items-center gap-3">
                      <Img src={p.images?.[0]?.url} alt="" width={120} className="h-12 w-12 shrink-0 rounded-xs" />
                      <span>
                        <span className="font-medium text-berry hover:underline">{p.name}</span>
                        {!p.is_active && <span className="ml-2 badge bg-paper text-cocoa-soft">Hidden</span>}
                        <span className="block text-xs text-cocoa-soft">/{p.slug}</span>
                      </span>
                    </Link>
                  </td>
                  <td className="px-4 py-3">{p.category?.name || "—"}</td>
                  <td className="px-4 py-3 text-right tabular-nums">{formatPeso(p.price)}</td>
                  <td className="px-4 py-3"><StatusPill status={AVAIL_TONE[p.availability]} map={{ [AVAIL_TONE[p.availability]]: titleCase(p.availability) }} /></td>
                  <td className="px-4 py-3 text-xs text-cocoa-soft">{[p.is_featured && "Featured", p.is_bestseller && "Best-seller", p.is_signature && "Signature", p.is_seasonal && "Seasonal"].filter(Boolean).join(" · ") || "—"}</td>
                  <td className="px-4 py-3 text-right whitespace-nowrap">
                    <a href={`/cakes/${p.slug}`} target="_blank" rel="noreferrer" className="inline-grid h-9 w-9 place-items-center rounded-xs hover:bg-paper" aria-label={`View ${p.name} on the site`}>
                      <ExternalLink size={15} />
                    </a>
                    <Link to={`/studio/products/${p.id}`} className="inline-grid h-9 w-9 place-items-center rounded-xs hover:bg-paper" aria-label={`Edit ${p.name}`}>
                      <Pencil size={15} />
                    </Link>
                    <button className="inline-grid h-9 w-9 place-items-center rounded-xs text-danger hover:bg-rose-soft" onClick={() => setRemove(p)} aria-label={`Delete ${p.name}`}>
                      <Trash2 size={15} />
                    </button>
                  </td>
                </tr>
              ))}
            </Table>
            <Pager data={data} onPage={setPage} />
          </>
        )}
      </Panel>
      <ConfirmDialog
        open={Boolean(remove)}
        title="Delete this cake?"
        message={`“${remove?.name}” will be removed from the catalogue. Past orders keep their own copy of the name and price. To hide it temporarily instead, edit it and switch off “Visible on the site”.`}
        busy={busy}
        onConfirm={destroy}
        onCancel={() => setRemove(null)}
      />
    </>
  );
}
