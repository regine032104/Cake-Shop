/* Illustrative, procedurally drawn cake preview for the Design Studio.
   It is a styling guide only — every real cake is hand-finished and will vary. */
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

function rng(seed) {
  let s = seed;
  return () => ((s = (s * 9301 + 49297) % 233280) / 233280);
}

function heartPath(cx, cy, w, h) {
  const x = cx - w / 2;
  const y = cy - h / 2;
  return `M ${cx} ${y + h} C ${x + w * 0.1} ${y + h * 0.62}, ${x - w * 0.02} ${y + h * 0.18}, ${x + w * 0.26} ${y + h * 0.04} C ${x + w * 0.4} ${y - h * 0.02}, ${cx - w * 0.02} ${y + h * 0.12}, ${cx} ${y + h * 0.3} C ${cx + w * 0.02} ${y + h * 0.12}, ${x + w * 0.6} ${y - h * 0.02}, ${x + w * 0.74} ${y + h * 0.04} C ${x + w * 1.02} ${y + h * 0.18}, ${x + w * 0.9} ${y + h * 0.62}, ${cx} ${y + h} Z`;
}

export default function CakePreview({ config = {}, options, className = "", showLabel = true }) {
  const reduce = useReducedMotion();
  const palette = options?.palettes?.find((p) => p.id === config.palette)?.colors || DEFAULT_PALETTE;
  const [c0, c1, c2] = palette;
  const shape = config.shape || "round";
  const layers = Number(config.layers || 2);
  const tall = shape === "tall";
  const W = (WIDTH[config.size] || 200) * (tall ? 0.86 : 1);
  const H = 58 + layers * 22 + (tall ? 42 : 0);
  const cx = 200;
  const baseY = 292;
  const top = baseY - H;
  const ry = Math.max(14, W * 0.12);
  const left = cx - W / 2;
  const right = cx + W / 2;
  const frosting = config.frosting || "swiss-meringue";
  const deco = config.decoration || "minimal";
  const toppings = config.toppings || [];
  const sponge = SPONGE[config.flavor] || SPONGE["vanilla-bean"];
  const filling = FILLING[config.filling] || FILLING.buttercream;
  const ganache = frosting === "ganache";
  const bodyFill = ganache ? "#4A2A20" : c0;
  const topFill = ganache ? "#5B3427" : shadeLight(c0);
  const square = shape === "square";
  const r = rng((config.size || "").length * 13 + layers * 7 + (config.flavor || "").length);

  // Body silhouette (front)
  const body = square
    ? `M ${left} ${top} L ${left} ${baseY} L ${right} ${baseY} L ${right} ${top} Z`
    : `M ${left} ${top} L ${left} ${baseY} A ${W / 2} ${ry} 0 0 0 ${right} ${baseY} L ${right} ${top} Z`;
  const topShape = square ? (
    <path d={`M ${left} ${top} L ${left + 20} ${top - 22} L ${right - 20} ${top - 22} L ${right} ${top} Z`} fill={topFill} />
  ) : shape === "heart" ? (
    <path d={heartPath(cx, top - 4, W * 0.98, ry * 2.6)} fill={topFill} />
  ) : (
    <ellipse cx={cx} cy={top} rx={W / 2} ry={ry} fill={topFill} />
  );
  const surfaceY = square ? top - 11 : top - (shape === "heart" ? 6 : 0);

  // Filling bands between sponge layers (visible on semi-naked finishes); always at least one.
  const bands = Math.max(1, layers * 2 - 1);
  const layerLines = Array.from({ length: bands }, (_, i) => top + 6 + ((H - 6) * (i + 1)) / (bands + 1));

  return (
    <figure className={`relative ${className}`}>
      <svg viewBox="0 0 400 360" className="h-auto w-full" role="img" aria-label="Illustrative preview of your cake design">
        <defs>
          <clipPath id="cakeBody">
            <path d={body} />
          </clipPath>
          <radialGradient id="stageGlow" cx="50%" cy="80%" r="60%">
            <stop offset="0%" stopColor="#fff" stopOpacity=".7" />
            <stop offset="100%" stopColor="#fff" stopOpacity="0" />
          </radialGradient>
        </defs>
        <ellipse cx="200" cy="300" rx="190" ry="60" fill="url(#stageGlow)" />
        {/* stand */}
        <ellipse cx={cx} cy={baseY + 16} rx={W / 2 + 46} ry={ry + 12} fill="#00000012" />
        <path d={`M ${cx - 26} ${baseY + 16} Q ${cx - 8} ${baseY + 44} ${cx - 20} ${baseY + 58} H ${cx + 20} Q ${cx + 8} ${baseY + 44} ${cx + 26} ${baseY + 16} Z`} fill="#E9DCCB" />
        <ellipse cx={cx} cy={baseY + 59} rx="44" ry="7" fill="#DCCBB6" />
        <ellipse cx={cx} cy={baseY + 8} rx={W / 2 + 40} ry={ry + 10} fill="#F1E6D7" stroke="#D4B483" strokeWidth="1.2" />

        <motion.g key={`${shape}-${config.size}-${layers}`} initial={reduce ? false : { y: 10, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}>
          {/* body */}
          <path d={body} fill={bodyFill} />
          <g clipPath="url(#cakeBody)">
            {frosting === "semi-naked" && (
              <>
                <rect x={left} y={top} width={W} height={H + ry} fill={sponge} />
                {layerLines.map((y, i) => (
                  <rect key={i} x={left} y={y - 3} width={W} height={7} fill={filling} />
                ))}
                <rect x={left} y={top} width={W} height={H + ry} fill={c0} opacity=".45" />
              </>
            )}
            {/* side shading for depth */}
            <rect x={left} y={top - 20} width={W * 0.12} height={H + ry + 20} fill="#000" opacity=".05" />
            <rect x={right - W * 0.18} y={top - 20} width={W * 0.18} height={H + ry + 20} fill="#000" opacity=".07" />
            {deco === "hand-painted" && <HandPainted left={left} top={top} W={W} H={H} colors={palette} r={r} />}
          </g>
          {!square && shape !== "heart" && <path d={`M ${left} ${top} A ${W / 2} ${ry} 0 0 0 ${right} ${top}`} fill="none" stroke="#000" strokeOpacity=".06" />}
          {topShape}
          <path d={body} fill="none" stroke={c2} strokeOpacity=".28" strokeWidth="1.2" />

          {/* decorations */}
          {deco === "drip" && <Drip left={left} right={right} top={top} W={W} color={ganache ? "#2F1912" : "#6B3B22"} r={r} square={square} ry={ry} />}
          {deco === "vintage" && <Vintage left={left} right={right} top={top} baseY={baseY} W={W} color={c1} accent={c2} ry={ry} square={square} />}
          {deco === "minimal" && <Beads left={left} right={right} y={baseY - 2} color={c1} count={Math.round(W / 14)} />}
          {deco === "coquette" && <Coquette left={left} right={right} top={top} H={H} W={W} color={c2} light={c1} />}
          {deco === "buttercream-florals" && <Florals cx={cx} y={surfaceY} W={W} piped colors={[c1, c2, "#7C8B63"]} />}
          {deco === "fresh-florals" && <Florals cx={cx} y={surfaceY} W={W} colors={["#E8A3AE", "#F7E7B4", "#6F7F5C"]} />}

          {/* toppings */}
          {toppings.includes("berries") && <Berries cx={cx} y={surfaceY} W={W} r={r} />}
          {toppings.includes("macarons") && <Macarons cx={cx} y={surfaceY} W={W} colors={[c1, "#F3DFDF", "#E8D5A8"]} />}
          {toppings.includes("pearls") && <Beads left={left + 6} right={right - 6} y={top + 2} color="#FFFFFF" count={Math.round(W / 11)} size={2.6} />}
          {toppings.includes("chocolate-shards") && <Shards cx={cx} y={surfaceY} W={W} />}
          {toppings.includes("sprinkles") && <Sprinkles cx={cx} y={surfaceY} W={W} r={r} />}
          {toppings.includes("cherries") && <Cherries cx={cx} y={surfaceY} W={W} />}
          {toppings.includes("gold-leaf") && <GoldLeaf left={left} top={top} W={W} H={H} r={r} />}
          {toppings.includes("candles") && <Candles cx={cx} y={surfaceY} W={W} color={c1} reduce={reduce} />}
          {toppings.includes("acrylic-topper") && <Topper cx={cx} y={surfaceY} text={config.occasion === "Wedding" ? "Mr & Mrs" : config.occasion === "Graduation" ? "Congrats" : "Celebrate"} />}

          {/* message */}
          {config.message && (
            <text x={cx} y={top + H * 0.58} textAnchor="middle" fontFamily="Playfair Display, Georgia, serif" fontStyle="italic" fontSize={Math.max(11, Math.min(22, (W * 1.5) / Math.max(config.message.length, 8)))} fill={ganache ? "#F3E6D3" : c2 === c0 ? "#672D40" : darken(c2)}>
              {config.message.slice(0, 40)}
            </text>
          )}
        </motion.g>
      </svg>
      {showLabel && <figcaption className="mt-2 text-center text-[0.72rem] tracking-wide text-cocoa-soft">Illustrative preview only — your cake is hand-finished and will vary.</figcaption>}
    </figure>
  );
}

function shadeLight(hex) {
  return mix(hex, "#FFFFFF", 0.35);
}
function darken(hex) {
  return mix(hex, "#2B1A15", 0.25);
}
function mix(a, b, t) {
  const pa = parseInt(a.slice(1), 16);
  const pb = parseInt(b.slice(1), 16);
  const ch = (p, s) => (p >> s) & 255;
  const c = [16, 8, 0].map((s) => Math.round(ch(pa, s) * (1 - t) + ch(pb, s) * t));
  return `#${c.map((v) => v.toString(16).padStart(2, "0")).join("")}`;
}

function Beads({ left, right, y, color, count, size = 4 }) {
  const step = (right - left) / count;
  return (
    <g>
      {Array.from({ length: count + 1 }, (_, i) => (
        <circle key={i} cx={left + i * step} cy={y} r={size} fill={color} stroke="#00000014" />
      ))}
    </g>
  );
}

function Drip({ left, right, top, W, color, r, square, ry }) {
  const n = Math.round(W / 18);
  const step = W / n;
  let d = `M ${left} ${top - (square ? 0 : 2)} `;
  for (let i = 0; i < n; i++) {
    const x = left + i * step;
    const len = 10 + r() * 26;
    const yBase = square ? top : top + Math.sin((i / n) * Math.PI) * ry * 0.9;
    d += `L ${x + step * 0.2} ${yBase} Q ${x + step * 0.25} ${yBase + len} ${x + step * 0.5} ${yBase + len} Q ${x + step * 0.75} ${yBase + len} ${x + step * 0.8} ${yBase} `;
  }
  d += `L ${right} ${top} Z`;
  return <path d={d} fill={color} />;
}

function Vintage({ left, right, top, baseY, W, color, accent, ry, square }) {
  const n = Math.round(W / 16);
  const step = W / n;
  const shells = Array.from({ length: n + 1 }, (_, i) => {
    const x = left + i * step;
    const y = square ? top : top + Math.sin((i / n) * Math.PI) * ry * 0.95;
    return <path key={i} d={`M ${x - 7} ${y} Q ${x} ${y - 11} ${x + 7} ${y} Q ${x} ${y + 5} ${x - 7} ${y} Z`} fill={color} stroke={accent} strokeOpacity=".35" />;
  });
  const swags = [];
  const sw = Math.round(W / 46);
  const sstep = W / sw;
  for (let i = 0; i < sw; i++) {
    const x = left + i * sstep;
    const y = top + (baseY - top) * 0.35 + (square ? 0 : Math.sin(((i + 0.5) / sw) * Math.PI) * ry * 0.8);
    swags.push(<path key={`s${i}`} d={`M ${x + 3} ${y} Q ${x + sstep / 2} ${y + 20} ${x + sstep - 3} ${y}`} fill="none" stroke={color} strokeWidth="5" strokeLinecap="round" />);
    swags.push(<circle key={`c${i}`} cx={x + sstep - 2} cy={y} r="3.2" fill={accent} />);
  }
  return (
    <g>
      {swags}
      {shells}
      <Beads left={left} right={right} y={baseY - 1} color={color} count={n} size={4.5} />
    </g>
  );
}

function Coquette({ left, right, top, H, W, color, light }) {
  const y = top + H * 0.3;
  const bows = [left + W * 0.2, left + W * 0.5, left + W * 0.8];
  return (
    <g>
      <path d={`M ${left} ${y} Q ${(left + right) / 2} ${y + 18} ${right} ${y}`} fill="none" stroke={light} strokeWidth="4" />
      {bows.map((x, i) => (
        <g key={i} transform={`translate(${x} ${y + Math.sin(((i + 0.5) / 3) * Math.PI) * 12})`}>
          <path d="M0 0 C -14 -12 -18 6 0 0 C 18 6 14 -12 0 0 Z" fill={color} />
          <path d="M0 0 L -6 16 M0 0 L 6 16" stroke={color} strokeWidth="2.5" strokeLinecap="round" />
          <circle r="2.6" fill="#fff" />
        </g>
      ))}
      <Beads left={left} right={right} y={top + H + 1} color="#FFFFFF" count={Math.round(W / 10)} size={2.8} />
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
    <g fill="#D4B483">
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
    <g opacity=".55">
      {Array.from({ length: 6 }, (_, i) => (
        <ellipse key={i} cx={left + W * (0.1 + r() * 0.8)} cy={top + H * (0.2 + r() * 0.6)} rx={14 + r() * 16} ry={8 + r() * 10} fill={colors[(i % 2) + 1]} />
      ))}
      <path d={`M ${left + W * 0.1} ${top + H * 0.75} q ${W * 0.2} -30 ${W * 0.4} -8 t ${W * 0.4} -10`} stroke={colors[2]} strokeWidth="2" fill="none" />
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
