import { Check } from "lucide-react";
import { formatDate, formatDateTime, formatPeso, METHOD_LABELS, PAYMENT_LABELS, STATUS_LABELS, titleCase } from "../../lib/format";
import { mediaUrl } from "../../lib/api";
import { Seal } from "../brand/Brand";
import { StatusPill } from "../ui";

const FLOW = ["pending", "confirmed", "preparing", "ready", "completed"];

export function OrderTimeline({ order }) {
  if (order.status === "cancelled") {
    return <p className="rounded-xs bg-cocoa/10 px-4 py-3 text-sm">This order was cancelled. If you have already paid, our team will contact you about a refund.</p>;
  }
  const flow = order.fulfillment === "delivery" ? ["pending", "confirmed", "preparing", "out_for_delivery", "completed"] : FLOW;
  const idx = Math.max(0, flow.indexOf(order.status === "ready" && order.fulfillment === "delivery" ? "preparing" : order.status));
  const when = Object.fromEntries((order.history || []).map((h) => [h.status, h.created_at]));
  return (
    <ol className="grid grid-cols-5 gap-1" aria-label="Order progress">
      {flow.map((s, i) => {
        const done = i <= idx;
        return (
          <li key={s} className="flex flex-col items-center text-center" aria-current={i === idx ? "step" : undefined}>
            <div className="flex w-full items-center">
              <span className={`h-px flex-1 ${i === 0 ? "opacity-0" : done ? "bg-berry" : "bg-cocoa/20"}`} />
              <span className={`grid h-8 w-8 shrink-0 place-items-center rounded-full border text-xs ${done ? "border-berry bg-berry text-cream" : "border-cocoa/25 text-cocoa-soft"}`}>{done ? <Check size={14} /> : i + 1}</span>
              <span className={`h-px flex-1 ${i === flow.length - 1 ? "opacity-0" : i < idx ? "bg-berry" : "bg-cocoa/20"}`} />
            </div>
            <span className={`mt-2 text-[0.7rem] leading-tight sm:text-xs ${done ? "text-cocoa" : "text-cocoa-soft"}`}>{STATUS_LABELS[s] || titleCase(s)}</span>
            {when[s] && <span className="mt-0.5 hidden text-[0.65rem] text-cocoa-soft sm:block">{formatDateTime(when[s])}</span>}
          </li>
        );
      })}
    </ol>
  );
}

function itemDetails(item) {
  const o = item.options || {};
  if (item.type === "custom" && o.config) {
    const c = o.config;
    return [c.size, c.shape, c.flavor, c.filling, c.frosting, c.palette, c.decoration].filter(Boolean).map(titleCase).join(" · ");
  }
  return [o.size, o.flavor].filter(Boolean).join(" · ");
}

export default function Receipt({ order, showAdmin = false }) {
  const g = order.gift || {};
  return (
    <article className="print-area rounded-sm border hairline bg-[#fffdf9] p-6 sm:p-10">
      <header className="flex flex-col gap-5 border-b border-dashed border-cocoa/25 pb-6 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex items-center gap-3">
          <Seal size={46} />
          <div>
            <p className="font-display text-xl text-berry">Whisk &amp; Reverie</p>
            <p className="text-[0.62rem] font-semibold tracking-[0.3em] text-cocoa-soft uppercase">Artisan Cake Studio</p>
          </div>
        </div>
        <div className="sm:text-right">
          <p className="text-xs tracking-[0.18em] text-cocoa-soft uppercase">Order</p>
          <p className="font-display text-2xl">{order.order_number}</p>
          <p className="text-sm text-cocoa-soft">Placed {formatDateTime(order.created_at)}</p>
        </div>
      </header>

      <div className="grid gap-6 border-b border-dashed border-cocoa/25 py-6 text-sm sm:grid-cols-3">
        <div>
          <p className="eyebrow mb-2 text-[0.65rem]">Customer</p>
          <p className="font-medium">{order.customer_name}</p>
          <p className="text-cocoa-soft">{order.customer_email}</p>
          <p className="text-cocoa-soft">{order.customer_phone}</p>
        </div>
        <div>
          <p className="eyebrow mb-2 text-[0.65rem]">{order.fulfillment === "delivery" ? "Delivery" : "Pickup"}</p>
          <p className="font-medium">
            {formatDate(order.scheduled_date, { weekday: "short", month: "long", day: "numeric", year: "numeric" })}
          </p>
          <p className="text-cocoa-soft">{order.time_slot}</p>
          {order.fulfillment === "delivery" ? (
            <p className="text-cocoa-soft">
              {order.address}, {order.city}
            </p>
          ) : (
            <p className="text-cocoa-soft">Studio pickup</p>
          )}
        </div>
        <div>
          <p className="eyebrow mb-2 text-[0.65rem]">Payment</p>
          <p className="font-medium">{METHOD_LABELS[order.payment_method] || order.payment_method}</p>
          <div className="mt-1 flex flex-wrap gap-1.5">
            <StatusPill status={order.payment_status} map={PAYMENT_LABELS} />
            <StatusPill status={order.status} map={STATUS_LABELS} />
          </div>
          {order.payment_reference && <p className="mt-1 text-cocoa-soft">Ref: {order.payment_reference}</p>}
        </div>
      </div>

      <table className="w-full text-sm">
        <caption className="sr-only">Items</caption>
        <thead>
          <tr className="text-left text-xs tracking-[0.14em] text-cocoa-soft uppercase">
            <th className="py-3 font-semibold">Item</th>
            <th className="py-3 text-center font-semibold">Qty</th>
            <th className="py-3 text-right font-semibold">Amount</th>
          </tr>
        </thead>
        <tbody className="divide-y hairline">
          {(order.items || []).map((item) => (
            <tr key={item.id} className="align-top">
              <td className="py-3 pr-4">
                <p className="font-medium">{item.name}</p>
                <p className="text-xs text-cocoa-soft">{itemDetails(item)}</p>
                {(item.options?.message || item.options?.config?.message) && <p className="text-xs text-cocoa-soft italic">“{item.options.message || item.options.config.message}”</p>}
                {showAdmin && item.options?.config?.instructions && <p className="mt-1 text-xs">Notes: {item.options.config.instructions}</p>}
                {showAdmin && item.options?.reference_media_id && (
                  <a href={mediaUrl(`/api/media/${item.options.reference_media_id}`)} target="_blank" rel="noreferrer" className="mt-2 inline-block">
                    <img src={mediaUrl(`/api/media/${item.options.reference_media_id}`)} alt="Customer reference" className="h-24 w-24 rounded-xs object-cover" />
                  </a>
                )}
              </td>
              <td className="py-3 text-center tabular-nums">{item.quantity}</td>
              <td className="py-3 text-right tabular-nums">{formatPeso(item.line_total, true)}</td>
            </tr>
          ))}
        </tbody>
      </table>

      <dl className="mt-4 ml-auto max-w-xs space-y-1.5 border-t border-dashed border-cocoa/25 pt-4 text-sm">
        <div className="flex justify-between">
          <dt className="text-cocoa-soft">Subtotal</dt>
          <dd className="tabular-nums">{formatPeso(order.subtotal, true)}</dd>
        </div>
        {order.discount > 0 && (
          <div className="flex justify-between text-success">
            <dt>Discount {order.voucher_code && `(${order.voucher_code})`}</dt>
            <dd className="tabular-nums">−{formatPeso(order.discount, true)}</dd>
          </div>
        )}
        <div className="flex justify-between">
          <dt className="text-cocoa-soft">{order.fulfillment === "delivery" ? "Delivery" : "Pickup"}</dt>
          <dd className="tabular-nums">{order.delivery_fee > 0 ? formatPeso(order.delivery_fee, true) : "Free"}</dd>
        </div>
        {order.gift_fee > 0 && (
          <div className="flex justify-between">
            <dt className="text-cocoa-soft">Gift extras</dt>
            <dd className="tabular-nums">{formatPeso(order.gift_fee, true)}</dd>
          </div>
        )}
        <div className="flex justify-between border-t hairline pt-2 text-base">
          <dt className="font-semibold">Total</dt>
          <dd className="font-display text-xl tabular-nums">{formatPeso(order.total, true)}</dd>
        </div>
      </dl>

      {order.is_gift && (
        <div className="mt-6 rounded-xs bg-rose-soft/60 p-4 text-sm">
          <p className="eyebrow mb-1 text-[0.65rem]">Gift</p>
          <p>
            For <strong>{g.recipient_name}</strong>
            {g.recipient_phone && ` · ${g.recipient_phone}`}
            {g.sender_name && ` · from ${g.sender_name}`}
          </p>
          {g.card_message && <p className="mt-1 italic">“{g.card_message}”</p>}
          <p className="mt-1 text-xs text-cocoa-soft">{[g.wrap && "Gift wrap", g.premium_card && "Premium card", g.hide_price && "Price hidden from recipient"].filter(Boolean).join(" · ")}</p>
        </div>
      )}
      {order.notes && <p className="mt-4 text-sm text-cocoa-soft">Notes: {order.notes}</p>}
      <footer className="mt-8 border-t border-dashed border-cocoa/25 pt-4 text-center text-xs text-cocoa-soft">
        Thank you for celebrating with us · Sweet moments, beautifully crafted.
        <br />
        This is an order receipt. Payments by GCash, Maya or bank transfer are verified manually by our team.
      </footer>
    </article>
  );
}
