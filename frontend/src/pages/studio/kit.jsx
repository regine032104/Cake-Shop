/* Shared building blocks for the admin studio: panels, stat tiles, tables,
   pagination and two single-series charts (berry marks on cream, hairline grid). */
import { useId, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, ChevronLeft, ChevronRight, Search } from "lucide-react";
import { formatDate, formatPeso } from "../../lib/format";

export function StudioHeader({ title, children, actions, eyebrow }) {
  return (
    <div className="mb-8 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
      <div>
        {eyebrow && <p className="eyebrow mb-3">{eyebrow}</p>}
        <h1 className="font-display text-3xl md:text-4xl">{title}</h1>
        {children && <p className="mt-1 text-sm text-cocoa-soft">{children}</p>}
      </div>
      {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
    </div>
  );
}

/** A block of a studio page. Like the storefront, it sits on the page itself — a ruled
    Playfair heading over its content, no card around it. */
export function Panel({ title, action, children, className = "" }) {
  return (
    <section className={className}>
      {(title || action) && (
        <header className="mb-5 flex items-end justify-between gap-3 border-b hairline pb-3">
          <h2 className="font-display text-xl md:text-[1.4rem]">{title}</h2>
          {action}
        </header>
      )}
      <div className={title || action ? "pb-4" : ""}>{children}</div>
    </section>
  );
}

/** Open, editorial section for overview pages: a ruled heading and the content on the page itself — no card. */
export function Section({ title, action, children, className = "" }) {
  return (
    <section className={className}>
      <header className="mb-5 flex items-end justify-between gap-4 border-b hairline pb-3">
        <h2 className="font-display text-2xl">{title}</h2>
        {action}
      </header>
      {children}
    </section>
  );
}

/** A row of headline figures between two hairlines, divided like a printed menu. */
export function StatRow({ children }) {
  return <dl className="grid grid-cols-2 border-y hairline lg:grid-cols-4">{children}</dl>;
}

export function Stat({ label, value, hint }) {
  return (
    <div className="py-6 odd:pr-5 even:border-l even:pl-5 max-lg:[&:nth-child(-n+2)]:border-b lg:border-l lg:px-8 lg:first:border-l-0 lg:first:pl-0 lg:last:pr-0">
      <dt className="eyebrow text-cocoa-soft">{label}</dt>
      <dd className="mt-3 font-display text-4xl leading-none tabular-nums md:text-[2.75rem]">{value}</dd>
      {hint && <dd className="mt-2 text-xs text-cocoa-soft">{hint}</dd>}
    </div>
  );
}

/** Small link used beside a section heading. */
export function SectionLink({ to, children }) {
  return (
    <Link to={to} className="link-underline inline-flex items-center gap-1.5 pb-0.5 text-[0.8rem] font-medium text-berry">
      {children} <ArrowRight size={13} aria-hidden="true" />
    </Link>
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
    <div className="flex items-center justify-between border-t hairline pt-4 text-sm">
      <span className="text-cocoa-soft tabular-nums">
        {data.from}–{data.to} of {data.total}
      </span>
      <div className="flex items-center gap-1">
        <button className="grid h-9 w-9 place-items-center rounded-full transition-colors hover:bg-paper disabled:opacity-35 disabled:hover:bg-transparent" disabled={data.current_page <= 1} onClick={() => onPage(data.current_page - 1)} aria-label="Previous page">
          <ChevronLeft size={16} />
        </button>
        <span className="px-1 text-xs text-cocoa-soft tabular-nums">
          Page {data.current_page} of {data.last_page}
        </span>
        <button className="grid h-9 w-9 place-items-center rounded-full transition-colors hover:bg-paper disabled:opacity-35 disabled:hover:bg-transparent" disabled={data.current_page >= data.last_page} onClick={() => onPage(data.current_page + 1)} aria-label="Next page">
          <ChevronRight size={16} />
        </button>
      </div>
    </div>
  );
}

export function Table({ head, children, empty, loading }) {
  return (
    <div className="overflow-x-auto">
      {/* Rows run flush with the page edge, like the storefront's lists; cells keep their own spacing between columns. */}
      <table className="w-full min-w-[640px] text-left text-sm [&_td:first-child]:pl-0 [&_td:last-child]:pr-0 [&_th:first-child]:pl-0 [&_th:last-child]:pr-0 [&_tbody_tr]:transition-colors [&_td]:py-3.5">
        <thead>
          <tr className="border-y hairline">
            {head.map((h, i) => (
              <th key={i} scope="col" className={`eyebrow px-4 py-3 text-[0.66rem] text-cocoa-soft ${h.right ? "text-right" : ""}`}>
                {h.label ?? h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className={`divide-y hairline ${loading ? "opacity-50" : ""}`}>{children}</tbody>
      </table>
      {!loading && empty && <p className="py-12 text-center font-display text-lg text-cocoa-soft italic">{empty}</p>}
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

/** Single-series area/line chart with crosshair tooltip and a table view.
    With a `heading` it renders as an open Section, the table toggle sitting on the heading rule. */
export function SalesChart({ heading, className = "", width = 720, series, valueKey = "revenue", label = "Revenue", height = 220, format = formatPeso, countKey = "orders", dateFormat, unit = "days" }) {
  const tick = dateFormat || ((d) => formatDate(d, { month: "short", day: "numeric" }));
  const tip = dateFormat || ((d) => formatDate(d, { weekday: "short", month: "short", day: "numeric" }));
  const [hover, setHover] = useState(null);
  const [asTable, setAsTable] = useState(false);
  const id = useId();
  const fillId = `g${id.replace(/[^\w-]/g, "")}-fill`;
  const W = width;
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

  const toggle = (
    <button className="link-underline pb-0.5 text-[0.8rem] font-medium text-berry" onClick={() => setAsTable(!asTable)} aria-pressed={asTable}>
      {asTable ? "Show chart" : "Show as table"}
    </button>
  );

  const body = (
    <>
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
                <text key={d.date} x={x(i)} y={H - 6} textAnchor={i === last ? "end" : i === 0 ? "start" : "middle"} fontSize="11" fill="#6E5A52">
                  {tick(d.date)}
                </text>
              ) : null,
            )}
            <defs>
              <linearGradient id={fillId} x1="0" x2="0" y1="0" y2="1">
                <stop offset="0" stopColor="#672D40" stopOpacity=".16" />
                <stop offset="1" stopColor="#672D40" stopOpacity=".02" />
              </linearGradient>
            </defs>
            <path d={area} fill={`url(#${fillId})`} />
            <path d={line} fill="none" stroke="#672D40" strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" />
            {series.length > 0 && <circle cx={x(last)} cy={y(series[last][valueKey])} r="4" fill="#672D40" stroke="#fff8f0" strokeWidth="2" />}
            {h !== null && (
              <g pointerEvents="none">
                <line x1={x(h)} x2={x(h)} y1={pad.t} y2={y(0)} stroke="#49332C" strokeOpacity=".35" />
                <circle cx={x(h)} cy={y(series[h][valueKey])} r="5" fill="#672D40" stroke="#fff8f0" strokeWidth="2" />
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
    </>
  );

  if (heading) {
    return (
      <Section title={heading} action={toggle} className={className}>
        {body}
      </Section>
    );
  }
  return (
    <div className={className}>
      <div className="mb-2 flex justify-end">{toggle}</div>
      {body}
    </div>
  );
}

/** Horizontal single-hue bars; every value (and its detail) is printed beside its label. */
export function BarList({ rows, format = (v) => v, empty = "No data yet." }) {
  const max = Math.max(1, ...rows.map((r) => r.value));
  if (!rows.length) return <p className="py-6 text-sm text-cocoa-soft">{empty}</p>;
  return (
    <ul className="space-y-4">
      {rows.map((r) => (
        <li key={r.label}>
          <div className="mb-1.5 flex items-baseline justify-between gap-3 text-sm">
            <span className="truncate">{r.label}</span>
            <span className="shrink-0 tabular-nums">
              {format(r.value)}
              {r.detail && <span className="text-cocoa-soft"> · {r.detail}</span>}
            </span>
          </div>
          <div className="h-1.5 w-full rounded-full bg-linen/80">
            <div className="h-full rounded-full bg-berry transition-[width] duration-500" style={{ width: `${Math.max(2, (r.value / max) * 100)}%` }} />
          </div>
        </li>
      ))}
    </ul>
  );
}
