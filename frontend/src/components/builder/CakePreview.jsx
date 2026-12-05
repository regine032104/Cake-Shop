/* Illustrative, procedurally drawn cake preview for the Design Studio.
   Every choice in the builder changes something you can see: shape and size set the
   silhouette, layers the height, the palette colours the frosting, each frosting has its
   own finish, and the "Inside" slice shows the sponge, filling and number of layers.
   It is a styling guide only — every real cake is hand-finished and will vary. */
import { useId } from "react";
import { motion, useReducedMotion } from "motion/react";

const SPONGE = {
  "vanilla-bean": "#F1D9A8",
  "dark-chocolate": "#5A3426",
  "red-velvet": "#9E2B35",
  "ube-macapuno": "#8C6BB1",
  matcha: "#9DB26B",
  "lemon-chiffon": "#F3DE8A",
  "salted-caramel": "#C89B5E",
  "earl-grey": "#CDB89A",
  pistachio: "#B9C48A",
  mango: "#F4C25A",
};
const FILLING = {
  buttercream: "#FFF4E2",
  ganache: "#3E2219",
  "salted-caramel": "#B9783A",
  "strawberry-compote": "#C8414F",
  raspberry: "#A8233E",
  "lemon-curd": "#F2CF4A",
  "mango-cream": "#F6B83C",
  "cream-cheese": "#FFF9F0",
};
const WIDTH = { "4in": 150, "6in": 190, "8in": 228, "10in": 262, "12in": 292 };
const DEFAULT_PALETTE = ["#FFF8F0", "#F3E6D3", "#D4B483"];
const CHOCOLATE = "#4A2A20";

function rng(seed) {
  let s = seed;
  return () => ((s = (s * 9301 + 49297) % 233280) / 233280);
}

function heartPath(cx, cy, w, h) {
  const x = cx - w / 2;
  const y = cy - h / 2;
  return `M ${cx} ${y + h} C ${x + w * 0.1} ${y + h * 0.62}, ${x - w * 0.02} ${y + h * 0.18}, ${x + w * 0.26} ${y + h * 0.04} C ${x + w * 0.4} ${y - h * 0.02}, ${cx - w * 0.02} ${y + h * 0.12}, ${cx} ${y + h * 0.3} C ${cx + w * 0.02} ${y + h * 0.12}, ${x + w * 0.6} ${y - h * 0.02}, ${x + w * 0.74} ${y + h * 0.04} C ${x + w * 1.02} ${y + h * 0.18}, ${x + w * 0.9} ${y + h * 0.62}, ${cx} ${y + h} Z`;
}

/* ---------- colour helpers ---------- */
function mix(a, b, t) {
  const pa = parseInt(a.slice(1), 16);
  const pb = parseInt(b.slice(1), 16);
  const ch = (p, s) => (p >> s) & 255;
  const c = [16, 8, 0].map((s) => Math.round(ch(pa, s) * (1 - t) + ch(pb, s) * t));
  return `#${c.map((v) => v.toString(16).padStart(2, "0")).join("")}`;
}
function luminance(hex) {
  const n = parseInt(hex.slice(1), 16);
  const [r, g, b] = [16, 8, 0].map((s) => ((n >> s) & 255) / 255).map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}
function contrast(a, b) {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}
const best = (bg, candidates) => candidates.reduce((pick, c) => (contrast(c, bg) > contrast(pick, bg) ? c : pick));
/** First candidate that reads against bg (palette colours come first), else the most readable one. */
const firstReadable = (bg, candidates, min) => candidates.find((c) => contrast(c, bg) >= min) || best(bg, candidates);

/** Frosting colour and the matching top surface for each finish. */
function finishColours(frosting, [c0, c1], sponge) {
  switch (frosting) {
    case "ganache":
      return { body: CHOCOLATE, top: "#5B3427" };
    case "whipped":
      return { body: mix(c1, "#FFFFFF", 0.4), top: mix(c1, "#FFFFFF", 0.6) };
    case "cream-cheese":
      return { body: mix(c1, "#FFF9F0", 0.5), top: mix(c1, "#FFF9F0", 0.68) };
    case "semi-naked":
      return { body: sponge, top: mix(c0, "#FFFFFF", 0.25) };
    case "fondant":
      return { body: c1, top: mix(c1, "#FFFFFF", 0.2) };
    default: // swiss-meringue buttercream
      return { body: c1, top: mix(c1, "#FFFFFF", 0.32) };
  }
}

export default function CakePreview({ config = {}, options, className = "", showLabel = true, showInside = true }) {
  const reduce = useReducedMotion();
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const palette = options?.palettes?.find((p) => p.id === config.palette)?.colors || DEFAULT_PALETTE;
  const [c0, c1, c2] = palette;
  const shape = config.shape || "round";
  const layers = Math.min(3, Math.max(1, Number(config.layers || 2)));
  const tall = shape === "tall";
  const square = shape === "square";
  const heart = shape === "heart";
  const W = (WIDTH[config.size] || 200) * (tall ? 0.86 : 1);
  const H = 58 + layers * 22 + (tall ? 42 : 0);
  const cx = 200;
  const baseY = 292;
  const top = baseY - H;
  const half = W / 2;
  const ry = Math.max(14, W * 0.12);
  const left = cx - half;
  const right = cx + half;
  const frosting = config.frosting || "swiss-meringue";
  const deco = config.decoration || "minimal";
  const toppings = config.toppings || [];
  const sponge = SPONGE[config.flavor] || SPONGE["vanilla-bean"];
  const filling = FILLING[config.filling] || FILLING.buttercream;
  const ganache = frosting === "ganache";
  const { body: bodyFill, top: topFill } = finishColours(frosting, palette, sponge);
  const surface = frosting === "semi-naked" ? topFill : bodyFill;
  // Piping must read against the frosting it sits on.
  const pipe = firstReadable(surface, [c0, "#FFFFFF", c2, mix(c2, "#2B1A15", 0.35)], 1.15);
  const accent = firstReadable(surface, [c2, mix(c2, "#2B1A15", 0.35), c0, "#672D40"], 1.6);
  const ink = firstReadable(surface, [mix(c2, "#2B1A15", 0.45), "#672D40", "#49332C", "#FFF8F0"], 3.2);
  const r = rng((config.size || "").length * 13 + layers * 7 + (config.flavor || "").length);
  const id = (name) => `${name}-${uid}`;
  // heartPath's outline reaches ~78% of its box width (widest 19% above centre), so scale the box up.
  const heartW = W / 0.784;
  const heartH = ry * 2.6;

  /** y of the cake's front edge at x, for a horizontal "level" (top rim, base, a band). */
  const edge = (x, level) => {
    const t = Math.max(-1, Math.min(1, (x - cx) / half));
    if (square) return level;
    if (heart) return level - 4 - 0.19 * heartH + 0.69 * heartH * (1 - Math.abs(t) ** 1.6);
    return level + ry * Math.sqrt(1 - t * t);
  };
  const edgePath = (level, from = left, to = right, steps = 28) =>
    Array.from({ length: steps + 1 }, (_, i) => {
      const x = from + ((to - from) * i) / steps;
      return `${i ? "L" : "M"} ${x.toFixed(1)} ${edge(x, level).toFixed(1)}`;
    }).join(" ");

  // Silhouette. A heart is an extruded heart: stacked outlines from base to top.
  const heartStack = heart ? Array.from({ length: Math.ceil(H / 3) + 1 }, (_, i) => heartPath(cx, Math.max(top, baseY - i * 3) - 4, heartW, heartH)) : [];
  const bodyPath = square
    ? `M ${left} ${top} L ${left} ${baseY} L ${right} ${baseY} L ${right} ${top} Z`
    : `M ${left} ${top} L ${left} ${baseY} A ${half} ${ry} 0 0 0 ${right} ${baseY} L ${right} ${top} Z`;
  const bodyShapes = heart ? heartStack.map((d, i) => <path key={i} d={d} />) : <path d={bodyPath} />;

  const topShape = square ? (
    <path d={`M ${left} ${top} L ${left + 20} ${top - 22} L ${right - 20} ${top - 22} L ${right} ${top} Z`} fill={topFill} />
  ) : heart ? (
    <path d={heartPath(cx, top - 4, heartW, heartH)} fill={topFill} />
  ) : (
    <ellipse cx={cx} cy={top} rx={half} ry={ry} fill={topFill} />
  );
  const surfaceY = square ? top - 11 : top - (heart ? 6 : 0);

  // Filling bands between sponge layers (seen through a semi-naked finish).
  const spongeH = H / layers;
  const fillingLevels = Array.from({ length: Math.max(1, layers - 1) }, (_, i) => (layers === 1 ? top + H * 0.5 : top + spongeH * (i + 1)));
  const fontSize = Math.max(11, Math.min(22, (W * 1.5) / Math.max((config.message || "").length, 8)));
  const upper = deco === "vintage" ? edge(cx, top + H * 0.28) + 20 : deco === "coquette" ? edge(cx, top + H * 0.3) + 24 : deco === "drip" ? edge(cx, top) + 30 : edge(cx, top) + 8;
  const lower = edge(cx, baseY) - 9;
  const messageY = Math.min(lower - 2, (upper + lower) / 2 + fontSize * 0.35);
  const dripColour = ganache ? "#2F1912" : /caramel/.test(`${config.flavor} ${config.filling}`) ? "#A86A2C" : "#5A3426";

  return (
    <figure className={`relative ${className}`}>
      <svg viewBox="0 0 400 360" className="h-auto w-full" role="img" aria-label="Illustrative preview of your cake design">
        <defs>
          <clipPath id={id("body")}>{bodyShapes}</clipPath>
          <radialGradient id={id("glow")} cx="50%" cy="80%" r="60%">
            <stop offset="0%" stopColor="#fff" stopOpacity=".7" />
            <stop offset="100%" stopColor="#fff" stopOpacity="0" />
          </radialGradient>
          <linearGradient id={id("sheen")} x1="0" x2="1">
            <stop offset="0" stopColor="#fff" stopOpacity="0" />
            <stop offset=".5" stopColor="#fff" stopOpacity={ganache ? 0.3 : frosting === "fondant" ? 0.32 : 0.2} />
            <stop offset="1" stopColor="#fff" stopOpacity="0" />
          </linearGradient>
        </defs>
        <ellipse cx="200" cy="300" rx="190" ry="60" fill={`url(#${id("glow")})`} />
        {/* stand */}
        <ellipse cx={cx} cy={baseY + 16} rx={half + 46} ry={ry + 12} fill="#00000012" />
        <path d={`M ${cx - 26} ${baseY + 16} Q ${cx - 8} ${baseY + 44} ${cx - 20} ${baseY + 58} H ${cx + 20} Q ${cx + 8} ${baseY + 44} ${cx + 26} ${baseY + 16} Z`} fill="#E9DCCB" />
        <ellipse cx={cx} cy={baseY + 59} rx="44" ry="7" fill="#DCCBB6" />
        <ellipse cx={cx} cy={baseY + 8} rx={half + 40} ry={ry + 10} fill="#F1E6D7" stroke="#D4B483" strokeWidth="1.2" />

        <motion.g key={`${shape}-${config.size}-${layers}`} initial={reduce ? false : { y: 10, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}>
          {/* body */}
          <g fill={bodyFill}>{bodyShapes}</g>
          <g clipPath={`url(#${id("body")})`}>
            {frosting === "semi-naked" && (
              <>
                {fillingLevels.map((y, i) => (
                  <path key={i} d={edgePath(y)} stroke={filling} strokeWidth="7" fill="none" />
                ))}
                {/* thin scraped coat */}
                <rect x={left - 4} y={top - 30} width={W + 8} height={H + ry * 3} fill={c0} opacity=".42" />
                {Array.from({ length: 5 }, (_, i) => (
                  <rect key={i} x={left + W * (0.08 + r() * 0.8)} y={top + H * (0.1 + r() * 0.7)} width={14 + r() * 26} height={6 + r() * 10} rx="3" fill={c0} opacity=".55" />
                ))}
              </>
            )}
            <Finish frosting={frosting} left={left} W={W} top={top} H={H} ry={ry} edgePath={edgePath} sheen={`url(#${id("sheen")})`} body={bodyFill} r={r} />
            {/* side shading for depth */}
            <rect x={left} y={top - 30} width={W * 0.12} height={H + ry * 3} fill="#000" opacity=".05" />
            <rect x={right - W * 0.18} y={top - 30} width={W * 0.18} height={H + ry * 3} fill="#000" opacity=".08" />
            {deco === "hand-painted" && <HandPainted left={left} top={top} W={W} H={H} colors={[pipe, accent]} r={r} />}
          </g>
          {!square && !heart && <path d={`M ${left} ${top} A ${half} ${ry} 0 0 0 ${right} ${top}`} fill="none" stroke="#000" strokeOpacity=".07" />}
          {topShape}
          {frosting === "whipped" && <WhippedRim left={left} W={W} edge={edge} top={top} colour={topFill} />}
          {frosting === "fondant" && <path d={edgePath(top)} stroke="#FFFFFF" strokeOpacity=".7" strokeWidth="1.6" fill="none" />}
          {!heart && <path d={bodyPath.replace(/ Z$/, "")} fill="none" stroke={c2} strokeOpacity=".28" strokeWidth="1.2" />}
          {heart && <path d={heartStack[0]} fill="none" stroke={c2} strokeOpacity=".3" strokeWidth="1.2" />}

          {/* decorations */}
          {deco === "drip" && <Drip left={left} W={W} top={top} edge={edge} color={dripColour} r={r} />}
          {deco === "vintage" && <Vintage left={left} W={W} top={top} baseY={baseY} edge={edge} color={pipe} accent={accent} />}
          {deco === "minimal" && <Beads left={left} right={right} level={baseY - 2} edge={edge} color={pipe} count={Math.round(W / 14)} />}
          {deco === "coquette" && <Coquette left={left} right={right} top={top} H={H} W={W} edge={edge} baseY={baseY} color={accent} light={pipe} />}
          {deco === "buttercream-florals" && <Florals cx={cx} y={surfaceY} W={W} piped colors={[pipe, accent, "#7C8B63"]} />}
          {deco === "fresh-florals" && <Florals cx={cx} y={surfaceY} W={W} colors={["#E8A3AE", "#F7E7B4", "#6F7F5C"]} />}

          {/* toppings */}
          {toppings.includes("berries") && <Berries cx={cx} y={surfaceY} W={W} r={r} />}
          {toppings.includes("macarons") && <Macarons cx={cx} y={surfaceY} W={W} colors={[c1, "#F3DFDF", "#E8D5A8"]} />}
          {toppings.includes("pearls") && <Beads left={left + 6} right={right - 6} level={top + 2} edge={edge} color="#FFFFFF" count={Math.round(W / 11)} size={2.6} />}
          {toppings.includes("chocolate-shards") && <Shards cx={cx} y={surfaceY} W={W} />}
          {toppings.includes("sprinkles") && <Sprinkles cx={cx} y={surfaceY} W={W} r={r} />}
          {toppings.includes("cherries") && <Cherries cx={cx} y={surfaceY} W={W} />}
          {toppings.includes("gold-leaf") && <GoldLeaf left={left} top={top} W={W} H={H} r={r} />}
          {toppings.includes("candles") && <Candles cx={cx} y={surfaceY} W={W} color={c1} reduce={reduce} />}
          {toppings.includes("acrylic-topper") && <Topper cx={cx} y={surfaceY} text={config.occasion === "Wedding" ? "Mr & Mrs" : config.occasion === "Graduation" ? "Congrats" : "Celebrate"} />}

          {/* message, piped on the front */}
          {config.message && (
            <text x={cx} y={messageY} textAnchor="middle" fontFamily="Playfair Display, Georgia, serif" fontStyle="italic" fontSize={fontSize} fill={ink}>
              {config.message.slice(0, 40)}
            </text>
          )}
        </motion.g>

        {showInside && <InsideSlice x={318} y={10} layers={layers} sponge={sponge} filling={filling} coat={frosting === "semi-naked" ? c0 : bodyFill} topCoat={topFill} naked={frosting === "semi-naked"} />}
      </svg>
      {showLabel && <figcaption className="mt-2 text-center text-[0.72rem] tracking-wide text-cocoa-soft">Illustrative preview only — your cake is hand-finished and will vary.</figcaption>}
    </figure>
  );
}

/* ---------- finishes ---------- */
function Finish({ frosting, left, W, top, H, ry, edgePath, sheen, body, r }) {
  if (frosting === "semi-naked") return null;
  const glossBand = <rect x={left + W * 0.16} y={top - 30} width={W * (frosting === "ganache" ? 0.12 : 0.22)} height={H + ry * 3} fill={sheen} />;
  if (frosting === "ganache" || frosting === "swiss-meringue") return glossBand;
  if (frosting === "fondant") {
    // perfectly smooth, crisp: a clean sheen and a soft rolled edge under the rim
    return (
      <>
        {glossBand}
        <path d={edgePath(top + 5)} stroke="#FFFFFF" strokeOpacity=".22" strokeWidth="6" fill="none" />
      </>
    );
  }
  if (frosting === "whipped") {
    // soft, airy swoops
    return Array.from({ length: 4 }, (_, i) => {
      const y = top + H * (0.2 + i * 0.2);
      return <path key={i} d={edgePath(y)} stroke="#FFFFFF" strokeOpacity=".4" strokeWidth={5 + r() * 4} strokeLinecap="round" fill="none" strokeDasharray={`${18 + r() * 30} ${10 + r() * 14}`} />;
    });
  }
  // cream cheese: rustic palette-knife streaks
  return Array.from({ length: 6 }, (_, i) => {
    const y = top + H * (0.12 + i * 0.15);
    return <path key={i} d={edgePath(y)} stroke={i % 2 ? mix(body, "#000000", 0.08) : "#FFFFFF"} strokeOpacity={i % 2 ? 0.5 : 0.45} strokeWidth={i % 2 ? 1.4 : 3} fill="none" />;
  });
}

function WhippedRim({ left, W, edge, top, colour }) {
  const n = Math.round(W / 15);
  return (
    <g fill={colour}>
      {Array.from({ length: n + 1 }, (_, i) => {
        const x = left + (W * i) / n;
        return <circle key={i} cx={x} cy={edge(x, top)} r="7" />;
      })}
    </g>
  );
}

/** Cut slice beside the cake: frosting coat, each sponge layer and the filling between. */
function InsideSlice({ x, y, layers, sponge, filling, coat, topCoat, naked }) {
  const w = 64;
  const h = 66;
  const coatT = naked ? 3 : 6;
  const coatS = naked ? 2 : 5;
  const fillH = 5;
  const fills = Math.max(1, layers - 1);
  const spongeH = (h - coatT - fills * fillH) / layers;
  const rows = [];
  let yy = y + 12 + coatT;
  if (layers === 1) {
    rows.push(<rect key="f" x={x} y={yy} width={w - coatS} height={fillH} fill={filling} />);
    yy += fillH;
    rows.push(<rect key="s" x={x} y={yy} width={w - coatS} height={h - coatT - fillH} fill={sponge} />);
  } else {
    for (let i = 0; i < layers; i++) {
      rows.push(<rect key={`s${i}`} x={x} y={yy} width={w - coatS} height={spongeH} fill={sponge} />);
      yy += spongeH;
      if (i < layers - 1) {
        rows.push(<rect key={`f${i}`} x={x} y={yy} width={w - coatS} height={fillH} fill={filling} />);
        yy += fillH;
      }
    }
  }
  return (
    <g>
      <text x={x + w / 2} y={y + 6} textAnchor="middle" fontFamily="DM Sans, system-ui, sans-serif" fontSize="8" fontWeight="600" letterSpacing="1.4" fill="#7A655D">
        INSIDE
      </text>
      <g stroke="#00000018">
        <rect x={x - 0.5} y={y + 11.5} width={w + 1} height={h + 1} rx="3" fill="#FFF8F0" />
        {rows}
        <rect x={x} y={y + 12} width={w} height={coatT} fill={topCoat} />
        <rect x={x + w - coatS} y={y + 12} width={coatS} height={h} fill={coat} />
      </g>
    </g>
  );
}

/* ---------- decorations ---------- */
function Beads({ left, right, level, edge, color, count, size = 4 }) {
  const step = (right - left) / count;
  return (
    <g>
      {Array.from({ length: count + 1 }, (_, i) => {
        const x = left + i * step;
        return <circle key={i} cx={x} cy={edge(x, level)} r={size} fill={color} stroke="#00000014" />;
      })}
    </g>
  );
}

function Drip({ left, W, top, edge, color, r }) {
  const n = Math.round(W / 18);
  const step = W / n;
  let d = `M ${left} ${edge(left, top) - 2} `;
  for (let i = 0; i < n; i++) {
    const x = left + i * step;
    const len = 10 + r() * 26;
    const y0 = edge(x + step * 0.2, top);
    const y1 = edge(x + step * 0.8, top);
    d += `L ${x + step * 0.2} ${y0} Q ${x + step * 0.25} ${y0 + len} ${x + step * 0.5} ${y0 + len} Q ${x + step * 0.75} ${y1 + len} ${x + step * 0.8} ${y1} `;
  }
  d += `L ${left + W} ${edge(left + W, top)} L ${left + W} ${top - 2} L ${left} ${top - 2} Z`;
  return (
    <g>
      <path d={d} fill={color} />
      <path d={d} fill="none" stroke="#FFFFFF" strokeOpacity=".18" strokeWidth="1.2" />
    </g>
  );
}

function Vintage({ left, W, top, baseY, edge, color, accent }) {
  const n = Math.round(W / 16);
  const step = W / n;
  const shells = Array.from({ length: n + 1 }, (_, i) => {
    const x = left + i * step;
    const y = edge(x, top);
    return <path key={i} d={`M ${x - 7} ${y} Q ${x} ${y - 11} ${x + 7} ${y} Q ${x} ${y + 5} ${x - 7} ${y} Z`} fill={color} stroke={accent} strokeOpacity=".35" />;
  });
  const swags = [];
  const sw = Math.max(3, Math.round(W / 46));
  const sstep = W / sw;
  const level = top + (baseY - top) * 0.28;
  for (let i = 0; i < sw; i++) {
    const x = left + i * sstep;
    const ya = edge(x + 3, level);
    const yb = edge(x + sstep - 3, level);
    const ym = edge(x + sstep / 2, level) + 16;
    swags.push(<path key={`s${i}`} d={`M ${x + 3} ${ya} Q ${x + sstep / 2} ${ym} ${x + sstep - 3} ${yb}`} fill="none" stroke={color} strokeWidth="5" strokeLinecap="round" />);
    swags.push(<circle key={`c${i}`} cx={x + sstep - 2} cy={yb} r="3.2" fill={accent} />);
  }
  return (
    <g>
      {swags}
      {shells}
      <Beads left={left} right={left + W} level={baseY - 1} edge={edge} color={color} count={n} size={4.5} />
    </g>
  );
}

function Coquette({ left, right, top, H, W, edge, baseY, color, light }) {
  const level = top + H * 0.3;
  const xs = Array.from({ length: 25 }, (_, i) => left + (W * i) / 24);
  const ribbon = xs.map((x, i) => `${i ? "L" : "M"} ${x} ${edge(x, level) + 6}`).join(" ");
  const bows = [left + W * 0.2, left + W * 0.5, left + W * 0.8];
  return (
    <g>
      <path d={ribbon} fill="none" stroke={light} strokeWidth="4" />
      {bows.map((x, i) => (
        <g key={i} transform={`translate(${x} ${edge(x, level) + 6})`}>
          <path d="M0 0 C -14 -12 -18 6 0 0 C 18 6 14 -12 0 0 Z" fill={color} />
          <path d="M0 0 L -6 16 M0 0 L 6 16" stroke={color} strokeWidth="2.5" strokeLinecap="round" />
          <circle r="2.6" fill="#fff" />
        </g>
      ))}
      <Beads left={left} right={right} level={baseY} edge={edge} color="#FFFFFF" count={Math.round(W / 10)} size={2.8} />
    </g>
  );
}

function Flower({ x, y, s, color, center = "#F4D27A", piped }) {
  if (piped) {
    return (
      <g transform={`translate(${x} ${y})`}>
        <circle r={s} fill={color} />
        <path d={`M ${-s * 0.55} 0 A ${s * 0.55} ${s * 0.55} 0 1 1 ${s * 0.3} ${s * 0.3} A ${s * 0.3} ${s * 0.3} 0 1 1 0 ${-s * 0.2}`} fill="none" stroke="#00000030" strokeWidth="1.2" />
      </g>
    );
  }
  return (
    <g transform={`translate(${x} ${y})`}>
      {[0, 72, 144, 216, 288].map((a) => (
        <ellipse key={a} rx={s * 0.5} ry={s * 0.85} transform={`rotate(${a}) translate(0 ${-s * 0.6})`} fill={color} />
      ))}
      <circle r={s * 0.35} fill={center} />
    </g>
  );
}

function Florals({ cx, y, W, colors, piped }) {
  const [a, b, leaf] = colors;
  const x0 = cx - W * 0.28;
  return (
    <g>
      <ellipse cx={x0 - 12} cy={y + 4} rx="11" ry="5" transform={`rotate(-25 ${x0 - 12} ${y + 4})`} fill={leaf} />
      <ellipse cx={x0 + 30} cy={y + 2} rx="11" ry="5" transform={`rotate(20 ${x0 + 30} ${y + 2})`} fill={leaf} />
      <Flower x={x0} y={y - 4} s={13} color={a} piped={piped} />
      <Flower x={x0 + 20} y={y - 9} s={10} color={b} piped={piped} />
      <Flower x={x0 + 8} y={y + 6} s={8} color={b} piped={piped} />
      <Flower x={cx + W * 0.3} y={y + 2} s={9} color={a} piped={piped} />
      <ellipse cx={cx + W * 0.3 + 13} cy={y + 4} rx="9" ry="4" transform={`rotate(25 ${cx + W * 0.3 + 13} ${y + 4})`} fill={leaf} />
    </g>
  );
}

function Berries({ cx, y, W, r }) {
  const pts = Array.from({ length: 9 }, () => [cx + (r() - 0.5) * W * 0.4, y - 4 + (r() - 0.5) * 10]);
  return (
    <g>
      {pts.map(([x, yy], i) => (
        <g key={i}>
          <circle cx={x} cy={yy} r={i % 3 === 0 ? 6 : 4.5} fill={i % 3 === 0 ? "#C3324A" : i % 3 === 1 ? "#3E3A6E" : "#A8233E"} />
          {i % 3 === 0 && <path d={`M ${x - 2} ${yy - 6} l 2 -3 l 2 3`} stroke="#5E7B3A" strokeWidth="1.5" fill="none" />}
        </g>
      ))}
    </g>
  );
}

function Macarons({ cx, y, W, colors }) {
  const xs = [-0.22, -0.07, 0.08, 0.22].map((t) => cx + t * W);
  return (
    <g>
      {xs.map((x, i) => (
        <g key={i} transform={`translate(${x} ${y - 8}) rotate(${(i - 1.5) * 12})`}>
          <rect x="-11" y="-8" width="22" height="7" rx="3.5" fill={colors[i % 3]} stroke="#0000001a" />
          <rect x="-10" y="-1.5" width="20" height="3" fill="#FFF8F0" />
          <rect x="-11" y="1.5" width="22" height="7" rx="3.5" fill={colors[i % 3]} stroke="#0000001a" />
        </g>
      ))}
    </g>
  );
}

function Shards({ cx, y, W }) {
  return (
    <g fill="#3E2219">
      <path d={`M ${cx - W * 0.12} ${y} l 6 -34 l 10 32 z`} />
      <path d={`M ${cx - W * 0.02} ${y} l 2 -26 l 12 24 z`} fill="#5A3426" />
      <path d={`M ${cx + W * 0.08} ${y} l 9 -30 l 7 30 z`} />
    </g>
  );
}

function Sprinkles({ cx, y, W, r }) {
  const colors = ["#E8A3AE", "#F4DE8F", "#B9D5EA", "#C9B8E2", "#B5C2A3"];
  return (
    <g>
      {Array.from({ length: 28 }, (_, i) => {
        const x = cx + (r() - 0.5) * W * 0.8;
        const yy = y + (r() - 0.5) * 14;
        return <rect key={i} x={x} y={yy} width="6" height="2" rx="1" fill={colors[i % 5]} transform={`rotate(${r() * 180} ${x} ${yy})`} />;
      })}
    </g>
  );
}

function Cherries({ cx, y, W }) {
  const xs = [-0.3, -0.1, 0.1, 0.3].map((t) => cx + t * W);
  return (
    <g>
      {xs.map((x, i) => (
        <g key={i}>
          <path d={`M ${x} ${y - 4} q 4 -14 10 -18`} stroke="#5E7B3A" strokeWidth="1.6" fill="none" />
          <circle cx={x} cy={y - 2} r="6.5" fill="#A31F34" />
          <circle cx={x - 2} cy={y - 4} r="1.6" fill="#fff" opacity=".6" />
        </g>
      ))}
    </g>
  );
}

function GoldLeaf({ left, top, W, H, r }) {
  return (
    <g fill="#D4B483" stroke="#B8954F" strokeWidth=".5">
      {Array.from({ length: 7 }, (_, i) => {
        const x = left + W * (0.55 + r() * 0.35);
        const y = top + H * (0.15 + r() * 0.6);
        return <path key={i} d={`M ${x} ${y} l ${4 + r() * 6} ${-2 - r() * 3} l ${2 + r() * 4} ${5 + r() * 4} l ${-6 - r() * 4} ${2 + r() * 2} z`} />;
      })}
    </g>
  );
}

function HandPainted({ left, top, W, H, colors, r }) {
  return (
    <g opacity=".6">
      {Array.from({ length: 6 }, (_, i) => (
        <ellipse key={i} cx={left + W * (0.1 + r() * 0.8)} cy={top + H * (0.2 + r() * 0.6)} rx={14 + r() * 16} ry={8 + r() * 10} fill={colors[i % 2]} />
      ))}
      <path d={`M ${left + W * 0.1} ${top + H * 0.75} q ${W * 0.2} -30 ${W * 0.4} -8 t ${W * 0.4} -10`} stroke={colors[1]} strokeWidth="2" fill="none" />
    </g>
  );
}

function Candles({ cx, y, W, color, reduce }) {
  const xs = [-0.18, 0, 0.18].map((t) => cx + t * W);
  return (
    <g>
      {xs.map((x, i) => (
        <g key={i}>
          <rect x={x - 3} y={y - 46} width="6" height="44" rx="2" fill={i === 1 ? "#FFF8F0" : color} stroke="#0000001f" />
          <motion.path
            d={`M ${x} ${y - 60} q 5 7 0 11 q -5 -4 0 -11 z`}
            fill="#F4B942"
            animate={reduce ? undefined : { scaleY: [1, 1.15, 0.95, 1] }}
            transition={{ duration: 1.4, repeat: Infinity, delay: i * 0.2 }}
            style={{ transformOrigin: `${x}px ${y - 48}px` }}
          />
        </g>
      ))}
    </g>
  );
}

function Topper({ cx, y, text }) {
  return (
    <g>
      <path d={`M ${cx - 22} ${y} V ${y - 26} M ${cx + 22} ${y} V ${y - 26}`} stroke="#D4B483" strokeWidth="2" />
      <text x={cx} y={y - 32} textAnchor="middle" fontFamily="Playfair Display, Georgia, serif" fontStyle="italic" fontSize="22" fill="#C9A66B" stroke="#8A6A33" strokeWidth=".4">
        {text}
      </text>
    </g>
  );
}
