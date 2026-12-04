import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { Printer, Trash2 } from "lucide-react";
import toast from "react-hot-toast";
import api, { errorMessage, fieldErrors } from "../../lib/api";
import { useFetch } from "../../hooks/useFetch";
import { useShop } from "../../context/ShopContext";
import { formatDateTime, PAYMENT_LABELS, STATUS_LABELS } from "../../lib/format";
import { ConfirmDialog, ErrorState, Field } from "../../components/ui";
import { LoadingScreen } from "../../components/brand/Brand";
import Receipt from "../../components/shop/Receipt";
import { Panel, StudioHeader } from "./kit";

function Editor({ order, onSaved }) {
  const { settings } = useShop();
  const [form, setForm] = useState({
    status: order.status,
    payment_status: order.payment_status,
    scheduled_date: order.scheduled_date,
    time_slot: order.time_slot,
    admin_notes: order.admin_notes || "",
    status_note: "",
  });
  const [errors, setErrors] = useState({});
  const [busy, setBusy] = useState(false);
  const [confirmPaid, setConfirmPaid] = useState(false);
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const save = async () => {
    setBusy(true);
    setErrors({});
    try {
      const { data } = await api.put(`/admin/orders/${order.id}`, form);
      toast.success("Order updated");
      setForm((f) => ({ ...f, status_note: "" }));
      onSaved(data.order || data);
    } catch (e) {
      setErrors(fieldErrors(e));
      toast.error(errorMessage(e));
    } finally {
      setBusy(false);
      setConfirmPaid(false);
    }
  };
  const submit = (e) => {
    e.preventDefault();
    // Marking an e-wallet/bank order as paid is a manual verification step — confirm it explicitly.
    if (form.payment_status === "paid" && order.payment_status !== "paid" && order.payment_method !== "cod") setConfirmPaid(true);
    else save();
  };

  return (
    <form onSubmit={submit} className="space-y-4">
      <Field label="Order status" id="o-status" error={errors.status}>
        <select id="o-status" className="field" value={form.status} onChange={set("status")}>
          {Object.entries(STATUS_LABELS).map(([v, l]) => (
            <option key={v} value={v}>
              {l}
            </option>
          ))}
        </select>
      </Field>
      <Field label="Note for the customer timeline (optional)" value={form.status_note} onChange={set("status_note")} maxLength={200} placeholder="Rider on the way — ETA 3:30 PM" error={errors.status_note} />
      <Field label="Payment status" id="o-pay" error={errors.payment_status} hint={order.payment_reference ? `Customer reference: ${order.payment_reference}` : undefined}>
        <select id="o-pay" className="field" value={form.payment_status} onChange={set("payment_status")}>
          {Object.entries(PAYMENT_LABELS).map(([v, l]) => (
            <option key={v} value={v}>
              {l}
            </option>
          ))}
        </select>
      </Field>
      <div className="grid grid-cols-2 gap-3">
        <Field label="Date" type="date" value={form.scheduled_date} onChange={set("scheduled_date")} error={errors.scheduled_date} />
        <Field label="Time slot" id="o-slot" error={errors.time_slot}>
          <select id="o-slot" className="field" value={form.time_slot} onChange={set("time_slot")}>
            {(settings?.time_slots || [form.time_slot]).map((s) => (
              <option key={s}>{s}</option>
            ))}
          </select>
        </Field>
      </div>
      <Field label="Internal notes (never shown to customers)" as="textarea" rows={4} maxLength={2000} value={form.admin_notes} onChange={set("admin_notes")} error={errors.admin_notes} />
      <button className="btn btn-primary w-full" disabled={busy}>
        {busy ? "Saving…" : "Save changes"}
      </button>
      <ConfirmDialog
        open={confirmPaid}
        title="Mark payment as verified?"
        message={`Only mark this order paid after you've matched the ${order.payment_reference ? `reference ${order.payment_reference}` : "payment"} in your GCash, Maya or bank account. The customer will see “Paid”.`}
        confirmLabel="Yes, payment received"
        tone="primary"
        busy={busy}
        onConfirm={save}
        onCancel={() => setConfirmPaid(false)}
      />
    </form>
  );
}

export default function OrderDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { data, loading, error, reload, setData } = useFetch(`/admin/orders/${id}`);
  const [del, setDel] = useState(false);
  const [busy, setBusy] = useState(false);
  if (loading) return <LoadingScreen />;
  if (error) return <ErrorState message={error} onRetry={reload} />;
  const order = data.order;

  const destroy = async () => {
    setBusy(true);
    try {
      await api.delete(`/admin/orders/${order.id}`);
      toast.success("Order deleted");
      navigate("/studio/orders");
    } catch (e) {
      toast.error(errorMessage(e));
      setBusy(false);
    }
  };

  return (
    <>
      <div className="no-print mb-4">
        <Link to="/studio/orders" className="text-sm text-berry underline underline-offset-4">
          ← Orders
        </Link>
      </div>
      <StudioHeader
        title={order.order_number}
        actions={
          <div className="no-print flex gap-2">
            <button className="btn btn-outline btn-sm" onClick={() => window.print()}>
              <Printer size={15} /> Print receipt
            </button>
            {order.status === "cancelled" && (
              <button className="btn btn-sm border border-danger text-danger hover:bg-danger hover:text-white" onClick={() => setDel(true)}>
                <Trash2 size={15} /> Delete
              </button>
            )}
          </div>
        }
      >
        Placed {formatDateTime(order.created_at)}
        {order.user && ` · account ${order.user.email}`}
      </StudioHeader>
      <div className="grid gap-6 xl:grid-cols-[1fr_340px]">
        <div className="space-y-6">
          <Receipt order={order} showAdmin />
          {order.items?.some((i) => i.custom_request) && (
            <Panel title="Linked custom requests" className="no-print">
              <ul className="space-y-2 text-sm">
                {order.items
                  .filter((i) => i.custom_request)
                  .map((i) => (
                    <li key={i.id}>
                      <Link to="/studio/custom-requests" className="text-berry underline underline-offset-4">
                        {i.custom_request.reference_code}
                      </Link>{" "}
                      — {i.custom_request.status}
                    </li>
                  ))}
              </ul>
            </Panel>
          )}
        </div>
        <div className="no-print space-y-6">
          <Panel title="Update order">
            <Editor key={order.updated_at} order={order} onSaved={(o) => setData({ order: { ...order, ...o } })} />
          </Panel>
          <Panel title="History">
            <ol className="space-y-3 border-l border-berry/30 pl-4 text-sm">
              {[...(order.history || [])].reverse().map((h) => (
                <li key={h.id} className="relative">
                  <span className="absolute top-1.5 -left-[21px] h-2 w-2 rounded-full bg-berry" />
                  <p className="font-medium">{STATUS_LABELS[h.status] || h.status}</p>
                  {h.note && <p className="text-cocoa-soft">{h.note}</p>}
                  <p className="text-xs text-cocoa-soft">{formatDateTime(h.created_at)}</p>
                </li>
              ))}
            </ol>
          </Panel>
        </div>
      </div>
      <ConfirmDialog open={del} title="Delete this cancelled order?" message={`${order.order_number} and its history will be permanently removed. This can't be undone.`} busy={busy} onConfirm={destroy} onCancel={() => setDel(false)} />
    </>
  );
}
