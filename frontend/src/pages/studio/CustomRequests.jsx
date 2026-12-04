import { useState } from "react";
import toast from "react-hot-toast";
import api, { errorMessage, fieldErrors } from "../../lib/api";
import { useFetch } from "../../hooks/useFetch";
import { formatDate, formatDateTime, formatPeso, titleCase } from "../../lib/format";
import { ErrorState, Field, Img, Modal, StatusPill } from "../../components/ui";
import CakePreview from "../../components/builder/CakePreview";
import { Pager, Panel, Select, StudioHeader, Table } from "./kit";

const STATUSES = ["new", "reviewing", "quoted", "accepted", "declined", "ordered"];

function RequestModal({ request, options, onClose, onSaved }) {
  const [form, setForm] = useState({ status: request.status, quoted_price: request.quoted_price ?? "", admin_notes: request.admin_notes || "" });
  const [errors, setErrors] = useState({});
  const [busy, setBusy] = useState(false);
  const c = request.config || {};
  const save = async (e) => {
    e.preventDefault();
    setBusy(true);
    try {
      const r = await api.put(`/admin/custom-requests/${request.id}`, { ...form, quoted_price: form.quoted_price === "" ? null : form.quoted_price });
      toast.success("Request updated");
      onSaved(r.data);
    } catch (err) {
      setErrors(fieldErrors(err));
      toast.error(errorMessage(err));
    } finally {
      setBusy(false);
    }
  };
  return (
    <Modal open onClose={onClose} title={`Request ${request.reference_code}`} size="lg">
      <div className="grid gap-6 md:grid-cols-2">
        <div>
          <div className="rounded-sm bg-rose-soft/60 p-3">
            <CakePreview config={c} options={options} />
          </div>
          {request.reference_image_url && (
            <a href={request.reference_image_url} target="_blank" rel="noreferrer" className="mt-4 block">
              <p className="mb-1 text-xs text-cocoa-soft">Customer reference (opens full size)</p>
              <Img src={request.reference_image_url} alt="Customer reference" width={600} className="max-h-64 rounded-xs" />
            </a>
          )}
        </div>
        <div className="text-sm">
          <dl className="grid grid-cols-[7rem_1fr] gap-y-1.5">
            <dt className="text-cocoa-soft">Customer</dt>
            <dd>{request.name}</dd>
            <dt className="text-cocoa-soft">Contact</dt>
            <dd>
              {request.email}
              {request.phone && ` · ${request.phone}`}
            </dd>
            <dt className="text-cocoa-soft">Event</dt>
            <dd>
              {formatDate(request.event_date)} · {c.occasion}
            </dd>
            <dt className="text-cocoa-soft">Design</dt>
            <dd>{[c.shape, c.size, `${c.layers} layers`, c.flavor, c.filling, c.frosting, c.palette, c.decoration].filter(Boolean).map(titleCase).join(", ")}</dd>
            {c.toppings?.length > 0 && (
              <>
                <dt className="text-cocoa-soft">Toppings</dt>
                <dd>{c.toppings.map(titleCase).join(", ")}</dd>
              </>
            )}
            {c.message && (
              <>
                <dt className="text-cocoa-soft">Message</dt>
                <dd className="italic">“{c.message}”</dd>
              </>
            )}
            {c.instructions && (
              <>
                <dt className="text-cocoa-soft">Instructions</dt>
                <dd>{c.instructions}</dd>
              </>
            )}
            <dt className="text-cocoa-soft">Estimate</dt>
            <dd className="font-medium">{formatPeso(request.estimated_price)}</dd>
          </dl>
          <form onSubmit={save} className="mt-6 space-y-4 border-t hairline pt-5">
            <Field label="Status" id="cr-status" error={errors.status}>
              <select id="cr-status" className="field" value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}>
                {STATUSES.map((s) => (
                  <option key={s} value={s}>
                    {titleCase(s)}
                  </option>
                ))}
              </select>
            </Field>
            <Field label="Quoted price (₱)" type="number" min={0} step="any" value={form.quoted_price} onChange={(e) => setForm({ ...form, quoted_price: e.target.value })} error={errors.quoted_price} hint="Visible to the customer in their account." />
            <Field label="Internal notes" as="textarea" rows={3} value={form.admin_notes} onChange={(e) => setForm({ ...form, admin_notes: e.target.value })} error={errors.admin_notes} />
            <button className="btn btn-primary w-full" disabled={busy}>
              {busy ? "Saving…" : "Save"}
            </button>
          </form>
        </div>
      </div>
    </Modal>
  );
}

export default function CustomRequests() {
  const [status, setStatus] = useState("");
  const [page, setPage] = useState(1);
  const [open, setOpen] = useState(null);
  const { data, loading, error, reload } = useFetch("/admin/custom-requests", { params: { status: status || undefined, page } });
  const { data: options } = useFetch("/builder-options");

  return (
    <>
      <StudioHeader title="Custom requests">Designs sent from the Design Studio for a quote, with reference images and event dates.</StudioHeader>
      <Panel pad={false}>
        <div className="border-b hairline p-4">
          <Select label="Status" value={status} onChange={(v) => { setStatus(v); setPage(1); }} options={[["", "All statuses"], ...STATUSES.map((s) => [s, titleCase(s)])]} />
        </div>
        {error ? (
          <div className="p-6"><ErrorState message={error} onRetry={reload} /></div>
        ) : (
          <>
            <Table head={["Reference", "Customer", "Event date", "Design", { label: "Estimate", right: true }, "Status", "Received"]} loading={loading} empty={data && !data.data.length ? "No custom requests yet." : null}>
              {(data?.data || []).map((r) => (
                <tr key={r.id} className="cursor-pointer hover:bg-paper/60" onClick={() => setOpen(r)}>
                  <td className="px-4 py-3">
                    <button className="font-medium text-berry hover:underline">{r.reference_code}</button>
                    {r.reference_image_url && <p className="text-xs text-cocoa-soft">Has reference image</p>}
                  </td>
                  <td className="px-4 py-3">{r.name}<p className="text-xs text-cocoa-soft">{r.email}</p></td>
                  <td className="px-4 py-3">{formatDate(r.event_date, { month: "short", day: "numeric", year: "numeric" })}</td>
                  <td className="px-4 py-3 text-xs">{[r.config?.size, r.config?.flavor, r.config?.decoration].filter(Boolean).map(titleCase).join(" · ")}</td>
                  <td className="px-4 py-3 text-right tabular-nums">{formatPeso(r.quoted_price ?? r.estimated_price)}{r.quoted_price != null && <p className="text-xs text-cocoa-soft">quoted</p>}</td>
                  <td className="px-4 py-3"><StatusPill status={r.status} /></td>
                  <td className="px-4 py-3 text-xs text-cocoa-soft">{formatDateTime(r.created_at)}</td>
                </tr>
              ))}
            </Table>
            <Pager data={data} onPage={setPage} />
          </>
        )}
      </Panel>
      {open && <RequestModal request={open} options={options} onClose={() => setOpen(null)} onSaved={() => { setOpen(null); reload(); }} />}
    </>
  );
}
