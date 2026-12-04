/* Whisk & Reverie — original brand marks and decorative motifs.
   Motif: the scalloped "piping edge" seal, a line-drawn whisk, and Lambeth-style swags. */
import { motion, useReducedMotion } from "motion/react";

const SCALLOP =
  "M32.00 5.00A3.2 3.2 0 0 1 41.23 6.63A3.2 3.2 0 0 1 49.36 11.32A3.2 3.2 0 0 1 55.38 18.50A3.2 3.2 0 0 1 58.59 27.31A3.2 3.2 0 0 1 58.59 36.69A3.2 3.2 0 0 1 55.38 45.50A3.2 3.2 0 0 1 49.36 52.68A3.2 3.2 0 0 1 41.23 57.37A3.2 3.2 0 0 1 32.00 59.00A3.2 3.2 0 0 1 22.77 57.37A3.2 3.2 0 0 1 14.64 52.68A3.2 3.2 0 0 1 8.62 45.50A3.2 3.2 0 0 1 5.41 36.69A3.2 3.2 0 0 1 5.41 27.31A3.2 3.2 0 0 1 8.62 18.50A3.2 3.2 0 0 1 14.64 11.32A3.2 3.2 0 0 1 22.77 6.63A3.2 3.2 0 0 1 32.00 5.00Z";

/** Monogram seal: scalloped edge + whisk. */
export function Seal({ size = 44, tone = "berry", className = "", title }) {
  const fill = tone === "cream" ? "#FFF8F0" : tone === "cocoa" ? "#49332C" : "#672D40";
  const stroke = tone === "cream" ? "#672D40" : "#FFF8F0";
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" className={className} role={title ? "img" : undefined} aria-hidden={title ? undefined : true} aria-label={title}>
      <path d={SCALLOP} fill={fill} />
      <circle cx="32" cy="32" r="21.5" fill="none" stroke="#D4B483" strokeWidth="1" strokeDasharray="1.5 2.2" />
      <g transform="rotate(-28 32 32)" fill="none" stroke={stroke} strokeLinecap="round" strokeWidth="2">
        <path d="M32 38 C23.5 31 23.5 17.5 32 13 C40.5 17.5 40.5 31 32 38Z" />
        <path d="M32 38 C28 31 28 18.5 32 14.2 C36 18.5 36 31 32 38Z" strokeWidth="1.5" />
        <path d="M32 14.2 V38" strokeWidth="1.2" />
        <path d="M32 38.5 V50" strokeWidth="3.4" />
      </g>
      <circle cx="45.5" cy="19" r="1.8" fill="#D4B483" />
    </svg>
  );
}

/** Primary logo lockup: seal + wordmark (+ optional descriptor). */
export function Logo({ compact = false, light = false, descriptor = true }) {
  const color = light ? "text-cream" : "text-berry";
  return (
    <span className={`inline-flex items-center gap-2.5 ${color}`}>
      <Seal size={compact ? 34 : 40} tone={light ? "cream" : "berry"} />
      <span className="flex flex-col leading-none">
        <span className="font-display text-[1.32rem] tracking-[-0.01em] sm:text-[1.45rem]">
          Whisk <em className={`font-display italic ${light ? "text-gold" : "text-cocoa-soft"}`}>&amp;</em> Reverie
        </span>
        {descriptor && !compact && (
          <span className={`mt-1 text-[0.58rem] font-semibold tracking-[0.34em] uppercase ${light ? "text-cream/70" : "text-cocoa-soft"}`}>
            Artisan Cake Studio
          </span>
        )}
      </span>
    </span>
  );
}

/** Lambeth-style scalloped border, used as a section divider. */
export function ScallopEdge({ className = "", color = "currentColor", flip = false }) {
  return (
    <svg className={`block h-3 w-full ${className}`} viewBox="0 0 120 12" preserveAspectRatio="none" aria-hidden="true" style={flip ? { transform: "scaleY(-1)" } : undefined}>
      <defs>
        <pattern id={`scallop-${flip ? "f" : "n"}`} width="12" height="12" patternUnits="userSpaceOnUse">
          <path d="M0 0 H12 V2 A6 6 0 0 1 0 2 Z" fill={color} />
        </pattern>
      </defs>
      <rect width="120" height="12" fill={`url(#scallop-${flip ? "f" : "n"})`} />
    </svg>
  );
}

/** Small ornamental rule: line · piping bead · line */
export function Ornament({ className = "" }) {
  return (
    <span className={`inline-flex items-center gap-3 text-gold ${className}`} aria-hidden="true">
      <span className="h-px w-10 bg-current" />
      <svg width="18" height="10" viewBox="0 0 18 10">
        <path d="M1 5 Q4.5 0 9 5 T17 5" fill="none" stroke="currentColor" strokeWidth="1.2" />
        <circle cx="9" cy="5" r="1.6" fill="currentColor" />
      </svg>
      <span className="h-px w-10 bg-current" />
    </span>
  );
}

/** Rotating circular text badge used on hero imagery. */
export function CircleBadge({ text = "Baked to order · Finished by hand · ", size = 132, className = "" }) {
  const reduce = useReducedMotion();
  return (
    <div className={`relative ${className}`} style={{ width: size, height: size }} aria-hidden="true">
      <motion.svg viewBox="0 0 120 120" className="absolute inset-0" animate={reduce ? undefined : { rotate: 360 }} transition={{ duration: 36, repeat: Infinity, ease: "linear" }}>
        <defs>
          <path id="circlePath" d="M60,60 m-46,0 a46,46 0 1,1 92,0 a46,46 0 1,1 -92,0" />
        </defs>
        <text fontSize="9.6" letterSpacing="2.4" fill="currentColor" style={{ textTransform: "uppercase", fontFamily: "DM Sans, sans-serif", fontWeight: 600 }}>
          <textPath href="#circlePath">{text.repeat(2)}</textPath>
        </text>
      </motion.svg>
      <div className="absolute inset-0 grid place-items-center">
        <Seal size={size * 0.42} tone="cream" />
      </div>
    </div>
  );
}

/** Line illustration: cake on a pedestal stand. Used in empty states and loaders. */
export function CakeStandArt({ className = "", stroke = "#672D40" }) {
  return (
    <svg viewBox="0 0 160 140" className={className} fill="none" stroke={stroke} strokeWidth="1.6" strokeLinecap="round" aria-hidden="true">
      <path d="M38 76 V52 Q38 46 44 46 H116 Q122 46 122 52 V76" />
      <path d="M38 60 Q48 68 58 60 T78 60 T98 60 T122 60" />
      <path d="M50 46 V38 Q50 32 56 32 H104 Q110 32 110 38 V46" />
      <path d="M50 38 Q58 44 66 38 T82 38 T98 38 T110 38" />
      <path d="M80 32 V22" />
      <path d="M80 22 c-3 -4 0 -8 0 -10 c0 2 3 6 0 10Z" fill="#D4B483" stroke="#D4B483" />
      <path d="M26 78 H134" />
      <path d="M70 78 Q80 96 70 114 H90 Q80 96 90 78" />
      <path d="M58 116 H102" />
      <circle cx="62" cy="40" r="1.4" fill={stroke} />
      <circle cx="96" cy="54" r="1.4" fill={stroke} />
      <circle cx="56" cy="66" r="1.4" fill={stroke} />
    </svg>
  );
}

export function WhiskArt({ className = "", stroke = "#672D40" }) {
  return (
    <svg viewBox="0 0 80 160" className={className} fill="none" stroke={stroke} strokeWidth="1.6" strokeLinecap="round" aria-hidden="true">
      <path d="M40 96 C18 78 18 34 40 14 C62 34 62 78 40 96Z" />
      <path d="M40 96 C29 78 29 36 40 18 C51 36 51 78 40 96Z" />
      <path d="M40 18 V96" />
      <rect x="35" y="96" width="10" height="52" rx="5" />
    </svg>
  );
}

/** Branded full-page loader (route chunks, initial auth). */
export function LoadingScreen({ label = "Preheating the oven…" }) {
  const reduce = useReducedMotion();
  return (
    <div className="grid min-h-[60vh] place-items-center" role="status" aria-live="polite">
      <div className="flex flex-col items-center gap-4 text-berry">
        <motion.div animate={reduce ? undefined : { rotate: [0, -12, 12, 0] }} transition={{ duration: 1.6, repeat: Infinity, ease: "easeInOut" }}>
          <Seal size={58} />
        </motion.div>
        <p className="eyebrow">{label}</p>
      </div>
    </div>
  );
}
