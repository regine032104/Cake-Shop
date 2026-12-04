/* Shared building blocks for the admin studio: panels, stat tiles, tables,
   pagination and two single-series charts (berry marks on cream, hairline grid). */
import { useId, useMemo, useState } from "react";
import { ChevronLeft, ChevronRight, Search } from "lucide-react";
import { formatDate, formatPeso } from "../../lib/format";

export function StudioHeader({ title, children, actions }) {
  return (
    <div className="mb-8 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
      <div>
        <h1 className="font-display text-3xl md:text-4xl">{title}</h1>
        {children && <p className="mt-1 text-sm text-cocoa-soft">{children}</p>}
      </div>
      {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
    </div>
  );
}

export function Panel({ title, action, children, className = "", pad = true }) {
  return (
    <section className={`rounded-sm border hairline bg-[#fffdf9] ${className}`}>
      {(title || action) && (
        <header className="flex items-center justify-between gap-3 border-b hairline px-5 py-4">
          <h2 className="font-display text-lg">{title}</h2>
          {action}
        </header>
      )}
      <div className={pad ? "p-5" : ""}>{children}</div>
    </section>
  );
}

export function Stat({ label, value, hint, tone = "" }) {
  return (
    <div className={`rounded-sm border hairline bg-[#fffdf9] p-5 ${tone}`}>
      <p className="text-xs font-semibold tracking-[0.14em] text-cocoa-soft uppercase">{label}</p>
      <p className="mt-3 font-display text-3xl tabular-nums">{value}</p>
      {hint && <p className="mt-1 text-xs text-cocoa-soft">{hint}</p>}
    </div>
  );
}

export function SearchBox({ value, onChange, placeholder = "Search…" }) {
  return (
    <label className="relative block min-w-0 flex-1 sm:max-w-xs">
      <span className="sr-only">{placeholder}</span>
      <Search size={16} className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-cocoa-soft" />
      <input type="search" className="field !min-h-10 pl-9 text-sm" value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} />
    </label>
  );
}

export function Select({ value, onChange, options, label }) {
  return (
    <label className="block">
      <span className="sr-only">{label}</span>
      <select className="field !min-h-10 !w-auto !py-1.5 text-sm" value={value} onChange={(e) => onChange(e.target.value)} aria-label={label}>
        {options.map(([v, l]) => (
          <option key={v} value={v}>
            {l}
          </option>
        ))}
      </select>
    </label>
  );
}

export function Pager({ data, onPage }) {
  if (!data || data.last_page <= 1) return null;
  return (
    <div className="flex items-center justify-between border-t hairline px-4 py-3 text-sm">
      <span className="text-cocoa-soft">
        {data.from}–{data.to} of {data.total}
      </span>
      <div className="flex gap-1">
        <button className="grid h-9 w-9 place-items-center rounded-xs border hairline disabled:opacity-40" disabled={data.current_page <= 1} onClick={() => onPage(data.current_page - 1)} aria-label="Previous page">
          <ChevronLeft size={16} />
        </button>
        <button className="grid h-9 w-9 place-items-center rounded-xs border hairline disabled:opacity-40" disabled={data.current_page >= data.last_page} onClick={() => onPage(data.current_page + 1)} aria-label="Next page">
          <ChevronRight size={16} />
        </button>
      </div>
    </div>
  );
}

export function Table({ head, children, empty, loading }) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[640px] text-left text-sm">
        <thead>
          <tr className="border-b hairline text-xs tracking-[0.1em] text-cocoa-soft uppercase">
            {head.map((h, i) => (
              <th key={i} scope="col" className={`px-4 py-3 font-semibold ${h.right ? "text-right" : ""}`}>
                {h.label ?? h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className={`divide-y hairline ${loading ? "opacity-50" : ""}`}>{children}</tbody>
      </table>
      {!loading && empty && <p className="px-4 py-10 text-center text-sm text-cocoa-soft">{empty}</p>}
    </div>
  );
}

export function Toggle({ checked, onChange, label }) {
  return (
    <label className="inline-flex cursor-pointer items-center gap-2 text-sm">
      <button type="button" role="switch" aria-checked={checked} onClick={() => onChange(!checked)} className={`relative h-6 w-11 rounded-full transition-colors ${checked ? "bg-berry" : "bg-cocoa/25"}`}>
        <span className={`absolute top-0.5 h-5 w-5 rounded-full bg-cream shadow transition-transform ${checked ? "translate-x-5" : "translate-x-0.5"}`} />
      </button>
      {label}
    </label>
  );
}

const niceMax = (v) => {
  if (v <= 0) return 1000;
  const p = 10 ** Math.floor(Math.log10(v));
  const n = v / p;
  return (n <= 1 ? 1 : n <= 2 ? 2 : n <= 5 ? 5 : 10) * p;
};
const compact = (v) => (v >= 1000 ? `₱${(v / 1000).toFixed(v >= 10000 ? 0 : 1).replace(/\.0$/, "")}K` : `₱${v}`);

/** Single-series area/line chart with crosshair tooltip and a table view. */
export function SalesChart({ series, valueKey = "revenue", label = "Revenue", height = 220, format = formatPeso, countKey = "orders", dateFormat, unit = "days" }) {
  const tick = dateFormat || ((d) => formatDate(d, { month: "short", day: "numeric" }));
  const tip = dateFormat || ((d) => formatDate(d, { weekday: "short", month: "short", day: "numeric" }));
  const [hover, setHover] = useState(null);
  const [asTable, setAsTable] = useState(false);
  const id = useId();
  const W = 720;
  const H = height;
  const pad = { l: 48, r: 12, t: 12, b: 26 };
  const max = useMemo(() => niceMax(Math.max(0, ...series.map((d) => d[valueKey]))), [series, valueKey]);
  const x = (i) => pad.l + (i * (W - pad.l - pad.r)) / Math.max(1, series.length - 1);
  const y = (v) => pad.t + (H - pad.t - pad.b) * (1 - v / max);
  const line = series.map((d, i) => `${i ? "L" : "M"}${x(i).toFixed(1)},${y(d[valueKey]).toFixed(1)}`).join(" ");
  const area = series.length ? `${line} L${x(series.length - 1)},${y(0)} L${x(0)},${y(0)} Z` : "";
  const ticks = [0, 0.5, 1].map((t) => t * max);
  const last = series.length - 1;
  const h = hover ?? null;

  const onMove = (e) => {
    const r = e.currentTarget.getBoundingClientRect();
    const px = ((e.clientX - r.left) / r.width) * W;
    const i = Math.round(((px - pad.l) / (W - pad.l - pad.r)) * (series.length - 1));
    setHover(Math.max(0, Math.min(series.length - 1, i)));
  };

  return (
    <div>
      <div className="mb-2 flex justify-end">
        <button className="text-xs text-berry underline underline-offset-4" onClick={() => setAsTable(!asTable)} aria-pressed={asTable}>
          {asTable ? "Show chart" : "Show as table"}
        </button>
      </div>
      {asTable ? (
        <div className="max-h-72 overflow-y-auto">
          <table className="w-full text-sm">
            <caption className="sr-only">{label} by period</caption>
            <thead>
              <tr className="text-left text-xs text-cocoa-soft uppercase">
                <th className="py-1">Date</th>
                <th className="py-1 text-right">{label}</th>
                {countKey && <th className="py-1 text-right">Orders</th>}
              </tr>
            </thead>
            <tbody className="divide-y hairline">
              {series.map((d) => (
                <tr key={d.date}>
                  <td className="py-1">{tick(d.date)}</td>
                  <td className="py-1 text-right tabular-nums">{format(d[valueKey])}</td>
                  {countKey && <td className="py-1 text-right tabular-nums">{d[countKey]}</td>}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="relative">
          <svg viewBox={`0 0 ${W} ${H}`} className="h-auto w-full touch-none" role="img" aria-labelledby={`${id}-t`} onMouseMove={onMove} onMouseLeave={() => setHover(null)} onTouchMove={(e) => onMove(e.touches[0] ? { clientX: e.touches[0].clientX, currentTarget: e.currentTarget } : e)}>
            <title id={`${id}-t`}>{`${label} over ${series.length} ${unit}, peaking at ${format(Math.max(0, ...series.map((d) => d[valueKey])))}`}</title>
            {ticks.map((t) => (
              <g key={t}>
                <line x1={pad.l} x2={W - pad.r} y1={y(t)} y2={y(t)} stroke="#49332C" strokeOpacity=".1" />
                <text x={pad.l - 8} y={y(t) + 4} textAnchor="end" fontSize="11" fill="#6E5A52">
                  {compact(t)}
                </text>
              </g>
            ))}
            {series.map((d, i) =>
              i % Math.ceil(series.length / 6) === 0 || i === last ? (
                <text key={d.date} x={x(i)} y={H - 6} textAnchor="middle" fontSize="11" fill="#6E5A52">
                  {tick(d.date)}
                </text>
              ) : null,
            )}
            <path d={area} fill="#672D40" fillOpacity=".1" />
            <path d={line} fill="none" stroke="#672D40" strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" />
            {series.length > 0 && <circle cx={x(last)} cy={y(series[last][valueKey])} r="4" fill="#672D40" stroke="#fffdf9" strokeWidth="2" />}
            {h !== null && (
              <g pointerEvents="none">
                <line x1={x(h)} x2={x(h)} y1={pad.t} y2={y(0)} stroke="#49332C" strokeOpacity=".35" />
                <circle cx={x(h)} cy={y(series[h][valueKey])} r="5" fill="#672D40" stroke="#fffdf9" strokeWidth="2" />
              </g>
            )}
          </svg>
          {h !== null && (
            <div className="pointer-events-none absolute top-2 rounded-xs bg-cocoa px-3 py-2 text-xs text-cream shadow-lg" style={{ left: `clamp(0px, calc(${(x(h) / W) * 100}% - 70px), calc(100% - 150px))` }}>
              <p className="font-semibold">{tip(series[h].date)}</p>
              <p className="tabular-nums">
                {label}: {format(series[h][valueKey])}
              </p>
              {countKey && <p className="tabular-nums">Orders: {series[h][countKey]}</p>}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

/** Horizontal single-hue bars with value at the tip and hover tooltip. */
export function BarList({ rows, format = (v) => v, empty = "No data yet." }) {
  const [hover, setHover] = useState(null);
  const max = Math.max(1, ...rows.map((r) => r.value));
  if (!rows.length) return <p className="py-6 text-center text-sm text-cocoa-soft">{empty}</p>;
  return (
    <ul className="space-y-3">
      {rows.map((r, i) => (
        <li key={r.label} className="relative" onMouseEnter={() => setHover(i)} onMouseLeave={() => setHover(null)}>
          <div className="mb-1 flex justify-between gap-3 text-sm">
            <span className="truncate">{r.label}</span>
            <span className="shrink-0 tabular-nums text-cocoa-soft">{format(r.value)}</span>
          </div>
          <div className="h-3 w-full">
            <div className="h-full rounded-r-[4px] bg-berry transition-[width] duration-500" style={{ width: `${Math.max(2, (r.value / max) * 100)}%`, opacity: hover === null || hover === i ? 1 : 0.55 }} />
          </div>
          {hover === i && r.detail && <div className="absolute right-0 -top-8 z-10 rounded-xs bg-cocoa px-2 py-1 text-xs text-cream">{r.detail}</div>}
        </li>
      ))}
    </ul>
  );
}
