import { useEffect, useId, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { ChevronDown, Minus, Plus, Star, X, ChevronRight } from "lucide-react";
import { imageSrcSet, imageUrl } from "../../lib/images";
import { mediaUrl } from "../../lib/api";
import { CakeStandArt } from "../brand/Brand";

/* ---------- Image: lazy, responsive, fades in, never shifts layout ---------- */
export function Img({ src, alt, ratio, width = 800, sizes = "(min-width: 1024px) 33vw, 100vw", className = "", imgClassName = "", priority = false, ...rest }) {
  const [loaded, setLoaded] = useState(false);
  const [failed, setFailed] = useState(false);
  const resolved = mediaUrl(src);
  const style = ratio ? { aspectRatio: ratio } : undefined;
  return (
    <div className={`relative overflow-hidden bg-paper ${className}`} style={style}>
      {!failed && resolved ? (
        <img
          ref={(el) => {
            // Cached images can finish before React attaches onLoad.
            if (el?.complete && el.naturalWidth && !loaded) setLoaded(true);
          }}
          src={imageUrl(resolved, width)}
          srcSet={imageSrcSet(resolved)}
          sizes={sizes}
          alt={alt}
          loading={priority ? "eager" : "lazy"}
          fetchPriority={priority ? "high" : undefined}
          decoding="async"
          onLoad={() => setLoaded(true)}
          onError={() => setFailed(true)}
          className={`h-full w-full object-cover transition-opacity duration-700 ${loaded ? "opacity-100" : "opacity-0"} ${imgClassName}`}
          {...rest}
        />
      ) : (
        <div className="grid h-full w-full place-items-center p-6" role="img" aria-label={alt}>
          <CakeStandArt className="w-1/2 max-w-32 opacity-60" />
        </div>
      )}
    </div>
  );
}

/* ---------- Scroll reveal (disabled for reduced motion) ---------- */
export function Reveal({ children, delay = 0, y = 24, className = "", as = "div" }) {
  const reduce = useReducedMotion();
  const Comp = motion[as] || motion.div;
  if (reduce) {
    const Plain = as;
    return <Plain className={className}>{children}</Plain>;
  }
  return (
    <Comp
      className={className}
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-60px" }}
      transition={{ duration: 0.8, delay, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </Comp>
  );
}

/* ---------- Section heading ---------- */
export function SectionHeading({ eyebrow, title, children, align = "left", action, className = "" }) {
  return (
    <div className={`flex flex-col gap-5 md:flex-row md:items-end md:justify-between ${align === "center" ? "md:flex-col md:items-center text-center" : ""} ${className}`}>
      <div className={align === "center" ? "mx-auto max-w-2xl" : "max-w-2xl"}>
        {eyebrow && <p className="eyebrow mb-4">{eyebrow}</p>}
        <h2 className="display-lg">{title}</h2>
        {children && <p className="lede mt-4">{children}</p>}
      </div>
      {action}
    </div>
  );
}

/* ---------- Page header for inner pages ---------- */
export function PageHeader({ eyebrow, title, children, crumbs, className = "" }) {
  return (
    <header className={`container-page pt-8 pb-10 md:pt-12 md:pb-14 ${className}`}>
      {crumbs && <Breadcrumbs items={crumbs} />}
      {eyebrow && <p className="eyebrow mt-6 mb-4">{eyebrow}</p>}
      <h1 className="display-lg max-w-3xl">{title}</h1>
      {children && <div className="lede mt-5 max-w-2xl">{children}</div>}
    </header>
  );
}

export function Breadcrumbs({ items }) {
  return (
    <nav aria-label="Breadcrumb" className="text-sm text-cocoa-soft">
      <ol className="flex flex-wrap items-center gap-1.5">
        {items.map((c, i) => (
          <li key={c.label} className="flex items-center gap-1.5">
            {i > 0 && <ChevronRight size={14} aria-hidden="true" />}
            {c.to && i < items.length - 1 ? (
              <Link to={c.to} className="link-underline hover:text-berry">
                {c.label}
              </Link>
            ) : (
              <span aria-current={i === items.length - 1 ? "page" : undefined} className="text-cocoa">
                {c.label}
              </span>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
}

/* ---------- Empty state with brand illustration ---------- */
export function EmptyState({ title, children, action, art }) {
  return (
    <div className="mx-auto flex max-w-md flex-col items-center px-6 py-16 text-center">
      {art || <CakeStandArt className="mb-6 w-36" />}
      <h3 className="font-display text-2xl">{title}</h3>
      {children && <p className="mt-3 text-cocoa-soft">{children}</p>}
      {action && <div className="mt-7">{action}</div>}
    </div>
  );
}

export function ErrorState({ message, onRetry }) {
  return (
    <div role="alert" className="mx-auto max-w-md rounded-sm border border-danger/30 bg-rose-soft/50 px-6 py-8 text-center">
      <p className="font-display text-xl text-berry">Something didn't rise as planned.</p>
      <p className="mt-2 text-sm text-cocoa-soft">{message}</p>
      {onRetry && (
        <button onClick={onRetry} className="btn btn-outline btn-sm mt-5">
          Try again
        </button>
      )}
    </div>
  );
}

/* ---------- Product card skeleton ---------- */
export function CardSkeleton() {
  return (
    <div aria-hidden="true">
      <div className="skeleton aspect-[4/5] w-full" />
      <div className="skeleton mt-4 h-3 w-20" />
      <div className="skeleton mt-3 h-5 w-3/4" />
      <div className="skeleton mt-3 h-4 w-24" />
    </div>
  );
}

/* ---------- Modal & confirm dialog ---------- */
export function Modal({ open, onClose, title, children, size = "md", labelledBy }) {
  const ref = useRef(null);
  const id = useId();
  useEffect(() => {
    if (!open) return;
    const prev = document.activeElement;
    const onKey = (e) => {
      if (e.key === "Escape") onClose?.();
      if (e.key === "Tab" && ref.current) {
        const f = ref.current.querySelectorAll('button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])');
        if (!f.length) return;
        const first = f[0];
        const last = f[f.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    setTimeout(() => ref.current?.querySelector("input, button, textarea, select")?.focus(), 50);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
      prev?.focus?.();
    };
  }, [open, onClose]);

  const widths = { sm: "max-w-md", md: "max-w-xl", lg: "max-w-3xl" };
  return (
    <AnimatePresence>
      {open && (
        <motion.div className="fixed inset-0 z-[80] flex items-end justify-center sm:items-center sm:p-6" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
          <div className="absolute inset-0 bg-cocoa/45 backdrop-blur-[2px]" onClick={onClose} />
          <motion.div
            ref={ref}
            role="dialog"
            aria-modal="true"
            aria-labelledby={labelledBy || id}
            className={`relative max-h-[92vh] w-full overflow-y-auto rounded-t-md bg-cream p-6 shadow-2xl sm:rounded-md sm:p-8 ${widths[size]}`}
            initial={{ y: 40, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 30, opacity: 0 }}
            transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
          >
            <div className="mb-5 flex items-start justify-between gap-4">
              {title && (
                <h2 id={id} className="font-display text-2xl">
                  {title}
                </h2>
              )}
              <button onClick={onClose} className="-mt-1 -mr-2 grid h-10 w-10 place-items-center rounded-full hover:bg-paper" aria-label="Close dialog">
                <X size={20} />
              </button>
            </div>
            {children}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export function ConfirmDialog({ open, title = "Are you sure?", message, confirmLabel = "Delete", tone = "danger", busy, onConfirm, onCancel }) {
  return (
    <Modal open={open} onClose={onCancel} title={title} size="sm">
      <p className="text-cocoa-soft">{message}</p>
      <div className="mt-7 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
        <button className="btn btn-outline" onClick={onCancel} disabled={busy}>
          Keep it
        </button>
        <button className={`btn ${tone === "danger" ? "bg-danger text-white hover:bg-[#8d2833]" : "btn-primary"}`} onClick={onConfirm} disabled={busy}>
          {busy ? "Working…" : confirmLabel}
        </button>
      </div>
    </Modal>
  );
}

/* ---------- Accordion ---------- */
export function Accordion({ items, defaultOpen = -1, className = "" }) {
  const [open, setOpen] = useState(defaultOpen);
  const base = useId();
  return (
    <div className={`divide-y hairline border-y ${className}`}>
      {items.map((item, i) => {
        const isOpen = open === i;
        return (
          <div key={item.q || item.title}>
            <h3>
              <button
                className="flex w-full items-center justify-between gap-6 py-5 text-left font-display text-lg md:text-xl"
                aria-expanded={isOpen}
                aria-controls={`${base}-${i}`}
                onClick={() => setOpen(isOpen ? -1 : i)}
              >
                {item.q || item.title}
                <ChevronDown className={`shrink-0 text-berry transition-transform duration-300 ${isOpen ? "rotate-180" : ""}`} size={20} aria-hidden="true" />
              </button>
            </h3>
            <AnimatePresence initial={false}>
              {isOpen && (
                <motion.div
                  id={`${base}-${i}`}
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: "auto", opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.3 }}
                  className="overflow-hidden"
                >
                  <div className="pb-6 text-cocoa-soft">{item.a || item.content}</div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        );
      })}
    </div>
  );
}

/* ---------- Form field ---------- */
export function Field({ label, error, hint, id, className = "", as = "input", children, ...props }) {
  const auto = useId();
  const fid = id || auto;
  const Comp = as;
  return (
    <div className={className}>
      {label && (
        <label htmlFor={fid} className="field-label">
          {label}
          {props.required && <span className="text-berry"> *</span>}
        </label>
      )}
      {children || (
        <Comp
          id={fid}
          className="field"
          aria-invalid={error ? "true" : undefined}
          aria-describedby={error ? `${fid}-err` : hint ? `${fid}-hint` : undefined}
          {...props}
        />
      )}
      {error ? (
        <p id={`${fid}-err`} className="field-error">
          {error}
        </p>
      ) : hint ? (
        <p id={`${fid}-hint`} className="field-hint">
          {hint}
        </p>
      ) : null}
    </div>
  );
}

/* ---------- Rating stars ---------- */
export function Stars({ value = 0, size = 14, label = true }) {
  const rounded = Math.round(value);
  return (
    <span className="inline-flex items-center gap-0.5" aria-label={label ? `Rated ${value} out of 5` : undefined} role={label ? "img" : undefined}>
      {[1, 2, 3, 4, 5].map((n) => (
        <Star key={n} size={size} className={n <= rounded ? "fill-gold text-gold" : "text-cocoa/25"} aria-hidden="true" />
      ))}
    </span>
  );
}

/* ---------- Quantity stepper ---------- */
export function QuantityStepper({ value, onChange, min = 1, max = 20, size = "md", label = "Quantity" }) {
  const h = size === "sm" ? "h-9" : "h-12";
  return (
    <div className={`inline-flex items-center border hairline rounded-sm ${h}`} role="group" aria-label={label}>
      <button type="button" className="grid h-full w-10 place-items-center hover:bg-paper disabled:opacity-40" onClick={() => onChange(value - 1)} disabled={value <= min} aria-label="Decrease quantity">
        <Minus size={15} />
      </button>
      <span className="w-9 text-center tabular-nums" aria-live="polite">
        {value}
      </span>
      <button type="button" className="grid h-full w-10 place-items-center hover:bg-paper disabled:opacity-40" onClick={() => onChange(value + 1)} disabled={value >= max} aria-label="Increase quantity">
        <Plus size={15} />
      </button>
    </div>
  );
}

/* ---------- Animated success seal ---------- */
export function SuccessSeal({ size = 96 }) {
  const reduce = useReducedMotion();
  return (
    <motion.svg width={size} height={size} viewBox="0 0 64 64" initial={reduce ? false : { scale: 0.6, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ type: "spring", stiffness: 220, damping: 16 }} aria-hidden="true">
      <circle cx="32" cy="32" r="28" fill="#672D40" />
      <circle cx="32" cy="32" r="23" fill="none" stroke="#D4B483" strokeWidth="1" strokeDasharray="1.5 2.2" />
      <motion.path
        d="M21 33 L29 41 L44 24"
        fill="none"
        stroke="#FFF8F0"
        strokeWidth="3.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        initial={reduce ? false : { pathLength: 0 }}
        animate={{ pathLength: 1 }}
        transition={{ delay: 0.35, duration: 0.6, ease: "easeOut" }}
      />
    </motion.svg>
  );
}

export function StatusPill({ status, map }) {
  const tones = {
    pending: "bg-gold/25 text-gold-deep",
    confirmed: "bg-rose-soft text-berry",
    preparing: "bg-rose-soft text-berry",
    ready: "bg-[#e5ecdf] text-success",
    out_for_delivery: "bg-[#e5ecdf] text-success",
    completed: "bg-[#e5ecdf] text-success",
    cancelled: "bg-cocoa/10 text-cocoa-soft",
    unpaid: "bg-cocoa/10 text-cocoa",
    pending_verification: "bg-gold/25 text-gold-deep",
    paid: "bg-[#e5ecdf] text-success",
    refunded: "bg-cocoa/10 text-cocoa-soft",
    new: "bg-gold/25 text-gold-deep",
    reviewing: "bg-rose-soft text-berry",
    quoted: "bg-rose-soft text-berry",
    accepted: "bg-[#e5ecdf] text-success",
    declined: "bg-cocoa/10 text-cocoa-soft",
    ordered: "bg-[#e5ecdf] text-success",
    approved: "bg-[#e5ecdf] text-success",
    rejected: "bg-cocoa/10 text-cocoa-soft",
  };
  return <span className={`badge ${tones[status] || "bg-paper text-cocoa"}`}>{map?.[status] || String(status).replace(/_/g, " ")}</span>;
}
