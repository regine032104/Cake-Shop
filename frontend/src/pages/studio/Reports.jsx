import { useMemo, useState } from "react";
import { Printer } from "lucide-react";
import { useFetch } from "../../hooks/useFetch";
import { formatDate, formatPeso, METHOD_LABELS, titleCase } from "../../lib/format";
import { ErrorState } from "../../components/ui";
import { BarList, Panel, SalesChart, Select, Stat, StudioHeader } from "./kit";

const iso = (d) => {
  const z = new Date(d.getTime() - d.getTimezoneOffset() * 60000);
  return z.toISOString().slice(0, 10);
};
const daysAgo = (n) => {
  const d = new Date();
  d.setDate(d.getDate() - n);
  return iso(d);
};
const PRESETS = [
  ["7", "Last 7 days"],
  ["30", "Last 30 days"],
  ["90", "Last 90 days"],
  ["365", "Last 12 months"],
  ["custom", "Custom range"],
];

/** The API only returns periods that had orders; fill the gaps with zeros so the line is honest. */
function fillSeries(series, from, to, group) {
  const byKey = Object.fromEntries(series.map((s) => [String(s.period).slice(0, group === "month" ? 7 : 10), s]));
  const out = [];
  const cur = new Date(`${from}T00:00:00`);
  const end = new Date(`${to}T00:00:00`);
  if (group === "month") cur.setDate(1);
  while (cur <= end && out.length < 800) {
    const key = iso(cur).slice(0, group === "month" ? 7 : 10);
    const hit = byKey[key];
    out.push({ date: group === "month" ? `${key}-01` : key, revenue: Number(hit?.revenue || 0), orders: Number(hit?.orders || 0) });
    if (group === "month") cur.setMonth(cur.getMonth() + 1);
    else cur.setDate(cur.getDate() + 1);
  }
  return out;
}

export default function Reports() {
  const [preset, setPreset] = useState("30");
  const [range, setRange] = useState({ from: daysAgo(29), to: daysAgo(0) });
  const [groupChoice, setGroupChoice] = useState("auto");
  const span = (new Date(range.to) - new Date(range.from)) / 86400000;
  const group = groupChoice === "auto" ? (span > 120 ? "month" : "day") : groupChoice;
  const { data, loading, error, reload } = useFetch("/admin/reports", { params: { ...range, group } });

  const choosePreset = (v) => {
    setPreset(v);
    if (v !== "custom") setRange({ from: daysAgo(Number(v) - 1), to: daysAgo(0) });
  };

  const series = useMemo(() => (data ? fillSeries(data.series || [], data.range.from, data.range.to, data.range.group) : []), [data]);
  const s = data?.summary;

  return (
    <>
      <StudioHeader
        title="Reports"
        actions={
          <button className="btn btn-outline btn-sm" onClick={() => window.print()}>
            <Printer size={15} /> Print
          </button>
        }
      >
        Sales from orders placed in the selected range. Cancelled orders are excluded from revenue.
      </StudioHeader>

      <div className="mb-6 flex flex-wrap items-end gap-3">
        <Select label="Date range" value={preset} onChange={choosePreset} options={PRESETS} />
        {preset === "custom" && (
          <>
            <label className="text-sm">
              <span className="sr-only">From</span>
              <input type="date" className="field !min-h-10 !w-auto text-sm" value={range.from} max={range.to} onChange={(e) => e.target.value && setRange({ ...range, from: e.target.value })} />
            </label>
            <span className="pb-2 text-sm text-cocoa-soft">to</span>
            <label className="text-sm">
              <span className="sr-only">To</span>
              <input type="date" className="field !min-h-10 !w-auto text-sm" value={range.to} min={range.from} onChange={(e) => e.target.value && setRange({ ...range, to: e.target.value })} />
            </label>
          </>
        )}
        <Select label="Group by" value={groupChoice} onChange={setGroupChoice} options={[["auto", "Group automatically"], ["day", "By day"], ["month", "By month"]]} />
      </div>

      {error ? (
        <ErrorState message={error} onRetry={reload} />
      ) : !data ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[0, 1, 2, 3].map((i) => <div key={i} className="skeleton h-28 rounded-sm" />)}
        </div>
      ) : (
        <div className={`space-y-6 ${loading ? "opacity-60" : ""}`}>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <Stat label="Revenue" value={formatPeso(s.revenue)} hint={`${formatDate(data.range.from, { month: "short", day: "numeric" })} – ${formatDate(data.range.to, { month: "short", day: "numeric", year: "numeric" })}`} />
            <Stat label="Orders" value={s.orders} hint={`${s.cancelled} cancelled`} />
            <Stat label="Average order" value={formatPeso(s.average_order)} />
            <Stat label="Discounts given" value={formatPeso(s.discounts)} />
          </div>

          <Panel title={group === "month" ? "Revenue by month" : "Revenue by day"}>
            <SalesChart series={series} unit={group === "month" ? "months" : "days"} dateFormat={group === "month" ? (d) => formatDate(d, { month: "short", year: "numeric" }) : undefined} />
          </Panel>

          <div className="grid gap-6 lg:grid-cols-2">
            <Panel title="Top cakes">
              <BarList rows={(data.top_products || []).map((p) => ({ label: p.name, value: Number(p.revenue), detail: `${p.qty} sold` }))} format={formatPeso} />
            </Panel>
            <Panel title="Revenue by category">
              <BarList rows={(data.by_category || []).map((c) => ({ label: c.category, value: Number(c.revenue), detail: `${c.qty} items` }))} format={formatPeso} />
            </Panel>
            <Panel title="Payment methods">
              <BarList rows={(data.by_payment_method || []).map((m) => ({ label: METHOD_LABELS[m.payment_method] || titleCase(m.payment_method), value: Number(m.revenue), detail: `${m.orders} orders` }))} format={formatPeso} />
            </Panel>
            <Panel title="Delivery vs pickup">
              <BarList rows={(data.by_fulfillment || []).map((f) => ({ label: titleCase(f.fulfillment), value: Number(f.orders) }))} format={(v) => `${v} orders`} />
            </Panel>
          </div>
        </div>
      )}
    </>
  );
}
