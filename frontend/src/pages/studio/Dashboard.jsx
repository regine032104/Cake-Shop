import { Link } from "react-router-dom";
import { ArrowRight, CalendarDays } from "lucide-react";
import { formatDate, formatDateTime, formatPeso, METHOD_LABELS, PAYMENT_LABELS, STATUS_LABELS } from "../../lib/format";
import { StatusPill } from "../../components/ui";
import { LoadingScreen } from "../../components/brand/Brand";
import { BarList, SalesChart, Section, SectionLink, Stat, StatRow, StudioHeader } from "./kit";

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
      <StudioHeader
        eyebrow={formatDate(new Date(), { weekday: "long", month: "long", day: "numeric" })}
        title="Good day at the studio."
        actions={
          <Link to="/studio/orders" className="btn btn-primary btn-sm">
            View orders
          </Link>
        }
      >
        Live figures from your orders, customers and kitchen.
      </StudioHeader>

      {alerts.length > 0 && (
        <div className="mb-10 flex flex-col gap-x-8 gap-y-2 border-l-2 border-gold py-1 pl-4 text-sm sm:flex-row sm:flex-wrap sm:items-center">
          <span className="eyebrow text-gold-deep">Needs attention</span>
          {alerts.map(([text, to]) => (
            <Link key={text} to={to} className="group inline-flex items-center gap-2 hover:text-berry">
              <span className="link-underline pb-0.5">{text}</span>
              <ArrowRight size={14} className="text-cocoa-soft transition-transform group-hover:translate-x-0.5 group-hover:text-berry" aria-hidden="true" />
            </Link>
          ))}
        </div>
      )}

      <StatRow>
        <Stat label="Sales · all time" value={formatPeso(t.sales)} hint="Excludes cancelled orders" />
        <Stat label="Sales · 30 days" value={formatPeso(t.sales_30d)} hint="Rolling 30 days" />
        <Stat label="Orders" value={t.orders} hint={`${t.pending} pending · ${t.in_progress} in progress`} />
        <Stat label="Customers" value={t.customers} hint={`${t.completed} orders completed`} />
      </StatRow>

      <div className="mt-14 grid gap-x-14 gap-y-14 xl:grid-cols-3">
        <SalesChart heading="Revenue · last 30 days" className="xl:col-span-2" series={data.sales_series} />
        <Section title="Orders by status">
          <BarList rows={statusRows} empty="No orders yet." />
        </Section>
      </div>

      <div className="mt-14 grid gap-x-14 gap-y-14 xl:grid-cols-3">
        <Section title="Upcoming bakes" className="xl:col-span-2" action={<SectionLink to="/studio/orders?sort=schedule">Schedule view</SectionLink>}>
          {data.upcoming?.length ? (
            <ul className="-mt-2 divide-y hairline">
              {data.upcoming.map((o) => (
                <li key={o.id}>
                  <Link to={`/studio/orders/${o.id}`} className="group flex items-center gap-5 py-4 text-sm">
                    <span className="w-12 shrink-0 border-r hairline pr-4 text-center leading-none">
                      <span className="block text-[0.62rem] font-semibold tracking-[0.2em] text-berry uppercase">{formatDate(o.scheduled_date, { month: "short" })}</span>
                      <span className="mt-1 block font-display text-3xl">{formatDate(o.scheduled_date, { day: "numeric" })}</span>
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block font-display text-lg leading-snug group-hover:text-berry">{o.customer_name}</span>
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
            <p className="flex items-center gap-2 py-6 text-sm text-cocoa-soft">
              <CalendarDays size={16} /> Nothing scheduled yet.
            </p>
          )}
        </Section>
        <Section title="Best-sellers">
          <BarList rows={(data.best_sellers || []).map((b) => ({ label: b.name, value: b.qty, detail: formatPeso(b.revenue) }))} format={(v) => `${v} sold`} />
        </Section>
      </div>

      <Section title="Recent orders" className="mt-14" action={<SectionLink to="/studio/orders">All orders</SectionLink>}>
        <div className="-mt-2 overflow-x-auto">
          <table className="w-full min-w-[680px] text-sm">
            <thead>
              <tr className="border-b hairline text-left">
                {["Order", "Customer", "Placed", "Payment", "Status"].map((h) => (
                  <th key={h} scope="col" className="eyebrow py-3 pr-6 text-[0.66rem] text-cocoa-soft">
                    {h}
                  </th>
                ))}
                <th scope="col" className="eyebrow py-3 text-right text-[0.66rem] text-cocoa-soft">
                  Total
                </th>
              </tr>
            </thead>
            <tbody className="divide-y hairline">
              {data.recent_orders.map((o) => (
                <tr key={o.id} className="transition-colors hover:bg-paper/50">
                  <td className="py-3.5 pr-6">
                    <Link to={`/studio/orders/${o.id}`} className="font-medium text-berry hover:underline hover:underline-offset-4">
                      {o.order_number}
                    </Link>
                  </td>
                  <td className="py-3.5 pr-6">{o.customer_name}</td>
                  <td className="py-3.5 pr-6 text-cocoa-soft">{formatDateTime(o.created_at)}</td>
                  <td className="py-3.5 pr-6">
                    <span className="mr-2 text-cocoa-soft">{METHOD_LABELS[o.payment_method]}</span>
                    <StatusPill status={o.payment_status} map={PAYMENT_LABELS} />
                  </td>
                  <td className="py-3.5 pr-6">
                    <StatusPill status={o.status} map={STATUS_LABELS} />
                  </td>
                  <td className="py-3.5 text-right font-display text-base tabular-nums">{formatPeso(o.total)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Section>
    </>
  );
}
