import { Link } from "react-router-dom";
import { AlertTriangle, ArrowRight, CalendarDays } from "lucide-react";
import { formatDate, formatDateTime, formatPeso, METHOD_LABELS, PAYMENT_LABELS, STATUS_LABELS } from "../../lib/format";
import { StatusPill } from "../../components/ui";
import { LoadingScreen } from "../../components/brand/Brand";
import { BarList, Panel, SalesChart, Stat, StudioHeader } from "./kit";

export default function Dashboard({ data }) {
  if (!data) return <LoadingScreen label="Counting the day's cakes…" />;
  const t = data.totals;
  const alerts = [
    t.payments_to_verify > 0 && [`${t.payments_to_verify} payment${t.payments_to_verify > 1 ? "s" : ""} awaiting verification`, "/studio/orders?payment_status=pending_verification"],
    t.custom_requests_open > 0 && [`${t.custom_requests_open} custom request${t.custom_requests_open > 1 ? "s" : ""} to review`, "/studio/custom-requests"],
    t.reviews_pending > 0 && [`${t.reviews_pending} review${t.reviews_pending > 1 ? "s" : ""} waiting for moderation`, "/studio/reviews"],
    t.low_stock > 0 && [`${t.low_stock} inventory item${t.low_stock > 1 ? "s" : ""} at or below reorder level`, "/studio/inventory"],
  ].filter(Boolean);
  const statusRows = Object.entries(STATUS_LABELS)
    .map(([k, label]) => ({ label, value: data.status_breakdown?.[k] || 0 }))
    .filter((r) => r.value > 0);

  return (
    <>
      <StudioHeader title="Good day at the studio." actions={<Link to="/studio/orders" className="btn btn-primary btn-sm">View orders</Link>}>
        Live figures from your database · {formatDate(new Date(), { weekday: "long", month: "long", day: "numeric" })}
      </StudioHeader>

      {alerts.length > 0 && (
        <ul className="mb-6 grid gap-2 sm:grid-cols-2">
          {alerts.map(([text, to]) => (
            <li key={text}>
              <Link to={to} className="flex items-center gap-3 rounded-sm border border-gold/50 bg-gold/10 px-4 py-3 text-sm hover:bg-gold/20">
                <AlertTriangle size={16} className="shrink-0 text-gold-deep" aria-label="Needs attention" />
                <span className="flex-1">{text}</span>
                <ArrowRight size={15} />
              </Link>
            </li>
          ))}
        </ul>
      )}

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Stat label="Sales (all time)" value={formatPeso(t.sales)} hint="Excludes cancelled orders" />
        <Stat label="Sales · last 30 days" value={formatPeso(t.sales_30d)} />
        <Stat label="Orders" value={t.orders} hint={`${t.pending} pending · ${t.in_progress} in progress`} />
        <Stat label="Customers" value={t.customers} hint={`${t.completed} orders completed`} />
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-3">
        <Panel title="Revenue · last 30 days" className="xl:col-span-2">
          <SalesChart series={data.sales_series} />
        </Panel>
        <Panel title="Orders by status">
          <BarList rows={statusRows} empty="No orders yet." />
        </Panel>
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-3">
        <Panel title="Upcoming bakes" className="xl:col-span-2" action={<Link to="/studio/orders?sort=schedule" className="text-xs text-berry underline underline-offset-4">Schedule view</Link>} pad={false}>
          {data.upcoming?.length ? (
            <ul className="divide-y hairline">
              {data.upcoming.map((o) => (
                <li key={o.id}>
                  <Link to={`/studio/orders/${o.id}`} className="flex items-center gap-4 px-5 py-3 text-sm hover:bg-paper/60">
                    <span className="grid w-14 shrink-0 place-items-center rounded-xs bg-rose-soft py-1.5 text-center leading-tight">
                      <span className="text-[0.62rem] tracking-wide text-berry uppercase">{formatDate(o.scheduled_date, { month: "short" })}</span>
                      <span className="font-display text-xl">{formatDate(o.scheduled_date, { day: "numeric" })}</span>
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block font-medium">{o.customer_name}</span>
                      <span className="block text-xs text-cocoa-soft">
                        {o.order_number} · {o.fulfillment === "delivery" ? "Delivery" : "Pickup"} · {o.time_slot}
                      </span>
                    </span>
                    <StatusPill status={o.status} map={STATUS_LABELS} />
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <p className="flex items-center gap-2 px-5 py-8 text-sm text-cocoa-soft">
              <CalendarDays size={16} /> Nothing scheduled yet.
            </p>
          )}
        </Panel>
        <Panel title="Best-sellers">
          <BarList rows={(data.best_sellers || []).map((b) => ({ label: b.name, value: b.qty, detail: formatPeso(b.revenue) }))} format={(v) => `${v} sold`} />
        </Panel>
      </div>

      <Panel title="Recent orders" className="mt-6" pad={false} action={<Link to="/studio/orders" className="text-xs text-berry underline underline-offset-4">All orders</Link>}>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[640px] text-sm">
            <thead>
              <tr className="border-b hairline text-left text-xs tracking-[0.1em] text-cocoa-soft uppercase">
                <th className="px-5 py-3">Order</th>
                <th className="px-5 py-3">Customer</th>
                <th className="px-5 py-3">Placed</th>
                <th className="px-5 py-3">Payment</th>
                <th className="px-5 py-3">Status</th>
                <th className="px-5 py-3 text-right">Total</th>
              </tr>
            </thead>
            <tbody className="divide-y hairline">
              {data.recent_orders.map((o) => (
                <tr key={o.id} className="hover:bg-paper/60">
                  <td className="px-5 py-3">
                    <Link to={`/studio/orders/${o.id}`} className="font-medium text-berry hover:underline">
                      {o.order_number}
                    </Link>
                  </td>
                  <td className="px-5 py-3">{o.customer_name}</td>
                  <td className="px-5 py-3 text-cocoa-soft">{formatDateTime(o.created_at)}</td>
                  <td className="px-5 py-3">
                    <span className="mr-2 text-cocoa-soft">{METHOD_LABELS[o.payment_method]}</span>
                    <StatusPill status={o.payment_status} map={PAYMENT_LABELS} />
                  </td>
                  <td className="px-5 py-3">
                    <StatusPill status={o.status} map={STATUS_LABELS} />
                  </td>
                  <td className="px-5 py-3 text-right tabular-nums">{formatPeso(o.total)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Panel>
    </>
  );
}
