import { useState } from "react";
import { Link } from "react-router-dom";
import { Check, Trash2, X } from "lucide-react";
import toast from "react-hot-toast";
import api, { errorMessage } from "../../lib/api";
import { useFetch } from "../../hooks/useFetch";
import { formatDate } from "../../lib/format";
import { ConfirmDialog, ErrorState, Stars, StatusPill } from "../../components/ui";
import { Pager, Panel, Select, StudioHeader } from "./kit";

export default function Reviews() {
  const [status, setStatus] = useState("pending");
  const [page, setPage] = useState(1);
  const [remove, setRemove] = useState(null);
  const [busy, setBusy] = useState(false);
  const { data, loading, error, reload } = useFetch("/admin/reviews", { params: { status: status || undefined, page } });

  const moderate = async (r, s) => {
    try {
      await api.put(`/admin/reviews/${r.id}`, { status: s });
      toast.success(s === "approved" ? "Review published" : "Review hidden");
      reload();
    } catch (e) {
      toast.error(errorMessage(e));
    }
  };
  const destroy = async () => {
    setBusy(true);
    try {
      await api.delete(`/admin/reviews/${remove.id}`);
      toast.success("Review deleted");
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
      <StudioHeader title="Reviews">Customer reviews wait here until you publish them. Ratings update automatically. Sample reviews are labelled on the site.</StudioHeader>
      <Panel pad={false}>
        <div className="pb-5">
          <Select label="Status" value={status} onChange={(v) => { setStatus(v); setPage(1); }} options={[["pending", "Awaiting moderation"], ["approved", "Published"], ["rejected", "Hidden"], ["", "All reviews"]]} />
        </div>
        {error ? (
          <div className="py-6"><ErrorState message={error} onRetry={reload} /></div>
        ) : (
          <>
            {!loading && !data?.data?.length && <p className="py-12 text-center font-display text-lg text-cocoa-soft italic">Nothing here — all caught up.</p>}
            <ul className={`divide-y hairline ${data?.data?.length ? "border-y hairline" : ""} ${loading ? "opacity-50" : ""}`}>
              {(data?.data || []).map((r) => (
                <li key={r.id} className="flex flex-col gap-3 py-5 md:flex-row md:items-start">
                  <div className="flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <Stars value={r.rating} />
                      {r.title && <p className="font-display text-lg">{r.title}</p>}
                      <StatusPill status={r.status} />
                      {r.is_sample && <span className="badge bg-paper text-cocoa-soft">Sample</span>}
                    </div>
                    <p className="mt-2 text-sm">{r.body}</p>
                    <p className="mt-2 text-xs text-cocoa-soft">
                      {r.name} · {formatDate(r.created_at)}
                      {r.product && (
                        <>
                          {" · "}
                          <Link to={`/cakes/${r.product.slug}`} target="_blank" className="text-berry hover:underline">
                            {r.product.name}
                          </Link>
                        </>
                      )}
                    </p>
                  </div>
                  <div className="flex shrink-0 gap-2">
                    {r.status !== "approved" && (
                      <button className="btn btn-primary btn-sm" onClick={() => moderate(r, "approved")}>
                        <Check size={15} /> Publish
                      </button>
                    )}
                    {r.status !== "rejected" && (
                      <button className="btn btn-outline btn-sm" onClick={() => moderate(r, "rejected")}>
                        <X size={15} /> Hide
                      </button>
                    )}
                    <button className="grid h-[38px] w-[38px] place-items-center rounded-xs text-danger hover:bg-rose-soft" onClick={() => setRemove(r)} aria-label="Delete review">
                      <Trash2 size={16} />
                    </button>
                  </div>
                </li>
              ))}
            </ul>
            <Pager data={data} onPage={setPage} />
          </>
        )}
      </Panel>
      <ConfirmDialog open={Boolean(remove)} title="Delete this review?" message="It will be permanently removed and the cake's rating recalculated. This can't be undone." busy={busy} onConfirm={destroy} onCancel={() => setRemove(null)} />
    </>
  );
}
