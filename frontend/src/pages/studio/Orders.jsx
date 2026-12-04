import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { useFetch } from "../../hooks/useFetch";
import { formatDate, formatPeso, METHOD_LABELS, PAYMENT_LABELS, STATUS_LABELS } from "../../lib/format";
import { ErrorState, StatusPill } from "../../components/ui";
import { Pager, Panel, SearchBox, Select, StudioHeader, Table } from "./kit";

const opts = (map, all) => [["", all], ...Object.entries(map)];

export default function Orders() {
  const [params, setParams] = useSearchParams();
  const [q, setQ] = useState(params.get("q") || "");
  const get = (k) => params.get(k) || "";
  const set = (patch) => {
    const next = new URLSearchParams(params);
    Object.entries(patch).forEach(([k, v]) => (v ? next.set(k, v) : next.delete(k)));
    if (!("page" in patch)) next.delete("page");
    setParams(next, { replace: true });
  };

  useEffect(() => {
    const t = setTimeout(() => q !== get("q") && set({ q }), 350);
    return () => clearTimeout(t);
  }, [q]); // eslint-disable-line react-hooks/exhaustive-deps

  const apiParams = Object.fromEntries([...params.entries()].filter(([, v]) => v));
  const { data, loading, error, reload } = useFetch("/admin/orders", { params: apiParams });

  return (
    <>
      <StudioHeader title="Orders">Search, filter and manage every order. Click an order to update its status, payment or schedule.</StudioHeader>
      <Panel pad={false}>
        <div className="flex flex-wrap items-center gap-2 border-b hairline p-4">
          <SearchBox value={q} onChange={setQ} placeholder="Order no., name, email, phone" />
          <Select label="Status" value={get("status")} onChange={(v) => set({ status: v })} options={opts(STATUS_LABELS, "All statuses")} />
          <Select label="Payment status" value={get("payment_status")} onChange={(v) => set({ payment_status: v })} options={opts(PAYMENT_LABELS, "All payments")} />
          <Select label="Payment method" value={get("payment_method")} onChange={(v) => set({ payment_method: v })} options={opts(METHOD_LABELS, "All methods")} />
          <Select label="Fulfillment" value={get("fulfillment")} onChange={(v) => set({ fulfillment: v })} options={[["", "Delivery & pickup"], ["delivery", "Delivery"], ["pickup", "Pickup"]]} />
          <label className="flex items-center gap-2 text-sm">
            <span className="text-cocoa-soft">From</span>
            <input type="date" className="field !min-h-10 !w-auto !py-1.5 text-sm" value={get("from")} onChange={(e) => set({ from: e.target.value })} aria-label="Scheduled from" />
          </label>
          <label className="flex items-center gap-2 text-sm">
            <span className="text-cocoa-soft">to</span>
            <input type="date" className="field !min-h-10 !w-auto !py-1.5 text-sm" value={get("to")} onChange={(e) => set({ to: e.target.value })} aria-label="Scheduled to" />
          </label>
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" className="h-4 w-4 accent-berry" checked={get("custom_only") === "1"} onChange={(e) => set({ custom_only: e.target.checked ? "1" : "" })} /> Custom only
          </label>
          <Select label="Sort" value={get("sort")} onChange={(v) => set({ sort: v })} options={[["", "Newest first"], ["schedule", "By scheduled date"]]} />
        </div>
        {error ? (
          <div className="p-6">
            <ErrorState message={error} onRetry={reload} />
          </div>
        ) : (
          <>
            <Table head={["Order", "Customer", "Scheduled", "Payment", "Status", { label: "Total", right: true }]} loading={loading} empty={data && !data.data.length ? "No orders match these filters." : null}>
              {(data?.data || []).map((o) => (
                <tr key={o.id} className="hover:bg-paper/60">
                  <td className="px-4 py-3">
                    <Link to={`/studio/orders/${o.id}`} className="font-medium text-berry hover:underline">
                      {o.order_number}
                    </Link>
                    <p className="text-xs text-cocoa-soft">
                      {o.items_count} item{o.items_count > 1 ? "s" : ""}
                      {o.is_gift && " · gift"}
                    </p>
                  </td>
                  <td className="px-4 py-3">
                    {o.customer_name}
                    <p className="text-xs text-cocoa-soft">{o.customer_phone}</p>
                  </td>
                  <td className="px-4 py-3">
                    {formatDate(o.scheduled_date, { month: "short", day: "numeric", year: "numeric" })}
                    <p className="text-xs text-cocoa-soft">
                      {o.fulfillment === "delivery" ? "Delivery" : "Pickup"} · {o.time_slot}
                    </p>
                  </td>
                  <td className="px-4 py-3">
                    <p className="text-xs text-cocoa-soft">{METHOD_LABELS[o.payment_method]}</p>
                    <StatusPill status={o.payment_status} map={PAYMENT_LABELS} />
                  </td>
                  <td className="px-4 py-3">
                    <StatusPill status={o.status} map={STATUS_LABELS} />
                  </td>
                  <td className="px-4 py-3 text-right tabular-nums">{formatPeso(o.total)}</td>
                </tr>
              ))}
            </Table>
            <Pager data={data} onPage={(p) => set({ page: String(p) })} />
          </>
        )}
      </Panel>
    </>
  );
}
