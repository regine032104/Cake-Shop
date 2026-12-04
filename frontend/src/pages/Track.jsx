import { useState } from "react";
import { useSearchParams } from "react-router-dom";
import { Search } from "lucide-react";
import api, { errorMessage } from "../lib/api";
import { useSeo } from "../lib/seo";
import { formatDate, formatDateTime, STATUS_LABELS } from "../lib/format";
import { Field, PageHeader } from "../components/ui";
import Receipt, { OrderTimeline } from "../components/shop/Receipt";

export default function Track() {
  useSeo({ title: "Track your order", description: "Check the status of your Whisk & Reverie order with your order number and email." });
  const [params] = useSearchParams();
  const [form, setForm] = useState({ order_number: params.get("order") || "", email: "" });
  const [order, setOrder] = useState(null);
  const [error, setError] = useState(null);
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      const { data } = await api.post("/orders/track", { order_number: form.order_number.trim().toUpperCase(), email: form.email.trim() });
      setOrder(data.order);
    } catch (err) {
      setOrder(null);
      setError(errorMessage(err, "We couldn't find an order with those details."));
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <PageHeader crumbs={[{ label: "Home", to: "/" }, { label: "Track order" }]} eyebrow="Order tracking" title="Where's my cake?">
        Enter your order number (it starts with WR-) and the email you used at checkout.
      </PageHeader>
      <div className="container-page max-w-4xl pb-10">
        <form onSubmit={submit} className="grid gap-4 rounded-sm bg-paper p-6 sm:grid-cols-[1fr_1fr_auto] sm:items-end sm:p-8">
          <Field label="Order number" required value={form.order_number} onChange={(e) => setForm({ ...form, order_number: e.target.value })} placeholder="WR-261204-AB12" />
          <Field label="Email" type="email" required autoComplete="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
          <button className="btn btn-primary" disabled={busy}>
            <Search size={16} /> {busy ? "Looking…" : "Track"}
          </button>
          {error && (
            <p role="alert" className="field-error sm:col-span-3">
              {error}
            </p>
          )}
        </form>

        {order && (
          <div className="mt-12 space-y-10">
            <div>
              <p className="eyebrow mb-2">Status</p>
              <h2 className="display-md">{STATUS_LABELS[order.status]}</h2>
              <p className="mt-2 text-cocoa-soft">
                Scheduled for {formatDate(order.scheduled_date)}, {order.time_slot}
              </p>
              <div className="mt-8">
                <OrderTimeline order={order} />
              </div>
            </div>
            {order.history?.length > 0 && (
              <div>
                <h3 className="font-display text-xl">Updates</h3>
                <ul className="mt-4 space-y-3 border-l border-berry/30 pl-5">
                  {[...order.history].reverse().map((h) => (
                    <li key={h.id} className="relative text-sm">
                      <span className="absolute top-1.5 -left-[25px] h-2 w-2 rounded-full bg-berry" />
                      <p className="font-medium">{STATUS_LABELS[h.status] || h.status}</p>
                      {h.note && <p className="text-cocoa-soft">{h.note}</p>}
                      <p className="text-xs text-cocoa-soft">{formatDateTime(h.created_at)}</p>
                    </li>
                  ))}
                </ul>
              </div>
            )}
            <Receipt order={order} />
          </div>
        )}
      </div>
    </>
  );
}
