import { useEffect, useRef } from "react";
import { Link, useLocation } from "react-router-dom";
import { AnimatePresence, motion } from "motion/react";
import { X, Trash2, ArrowRight } from "lucide-react";
import { useShop } from "../../context/ShopContext";
import { formatPeso } from "../../lib/format";
import { EmptyState, Img, QuantityStepper } from "../ui";

export function FreeDeliveryMeter({ subtotal }) {
  const { settings } = useShop();
  const threshold = Number(settings?.business?.free_delivery_threshold || 0);
  if (!threshold) return null;
  const pct = Math.min(100, Math.round((subtotal / threshold) * 100));
  const remaining = Math.max(0, threshold - subtotal);
  return (
    <div>
      <p className="text-sm">
        {remaining > 0 ? (
          <>
            Add <strong className="text-berry">{formatPeso(remaining)}</strong> more for free delivery in Metro Manila.
          </>
        ) : (
          <>You've unlocked free delivery.</>
        )}
      </p>
      <div className="mt-2 h-1 overflow-hidden rounded-full bg-linen" role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100} aria-label="Progress to free delivery">
        <div className="h-full bg-berry transition-all duration-500" style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}

export function CartLine({ item, compact = false }) {
  const { updateQuantity, removeFromCart } = useShop();
  const details =
    item.type === "custom"
      ? item.details
      : [item.size, item.flavor].filter(Boolean).join(" · ");
  return (
    <li className="flex gap-4 py-5">
      <Link to={item.slug ? `/cakes/${item.slug}` : "/design-your-cake"} className="shrink-0">
        {item.image ? (
          <Img src={item.image} alt="" width={200} sizes="96px" className={`${compact ? "h-24 w-20" : "h-28 w-24"} rounded-xs`} />
        ) : (
          <div className={`${compact ? "h-24 w-20" : "h-28 w-24"} grid place-items-center rounded-xs`} style={{ background: item.swatch?.[1] || "#F3DFDF" }}>
            <span className="font-display text-2xl text-cream">W&amp;R</span>
          </div>
        )}
      </Link>
      <div className="flex min-w-0 flex-1 flex-col">
        <div className="flex justify-between gap-3">
          <div className="min-w-0">
            {item.type === "custom" && <p className="eyebrow mb-1 text-[0.62rem]">Custom design</p>}
            <p className="font-display text-lg leading-tight">{item.name}</p>
            {details && <p className="mt-1 text-xs text-cocoa-soft">{details}</p>}
            {item.message && <p className="mt-1 text-xs text-cocoa-soft italic">“{item.message}”</p>}
          </div>
          <p className="shrink-0 font-medium tabular-nums">{formatPeso(item.unitPrice * item.quantity)}</p>
        </div>
        <div className="mt-auto flex items-center justify-between pt-3">
          <QuantityStepper size="sm" value={item.quantity} onChange={(q) => updateQuantity(item.key, q)} label={`Quantity of ${item.name}`} />
          <button onClick={() => removeFromCart(item.key)} className="inline-flex items-center gap-1.5 text-xs text-cocoa-soft hover:text-danger" aria-label={`Remove ${item.name}`}>
            <Trash2 size={14} /> Remove
          </button>
        </div>
      </div>
    </li>
  );
}

export default function CartDrawer() {
  const { cart, cartOpen, setCartOpen, cartEstimate, cartCount } = useShop();
  const location = useLocation();
  const panel = useRef(null);

  useEffect(() => {
    setCartOpen(false);
  }, [location.pathname, setCartOpen]);

  useEffect(() => {
    if (!cartOpen) return;
    const onKey = (e) => e.key === "Escape" && setCartOpen(false);
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    setTimeout(() => panel.current?.focus(), 60);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [cartOpen, setCartOpen]);

  return (
    <AnimatePresence>
      {cartOpen && (
        <motion.div className="fixed inset-0 z-[75]" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
          <div className="absolute inset-0 bg-cocoa/40" onClick={() => setCartOpen(false)} />
          <motion.aside
            ref={panel}
            tabIndex={-1}
            role="dialog"
            aria-modal="true"
            aria-label="Your bag"
            className="absolute top-0 right-0 flex h-[100dvh] w-full max-w-md flex-col bg-cream outline-none"
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
          >
            <div className="flex items-center justify-between border-b hairline px-5 py-2 sm:px-6">
              <h2 className="font-display text-lg">
                Your bag <span className="font-sans text-sm text-cocoa-soft">({cartCount})</span>
              </h2>
              <button onClick={() => setCartOpen(false)} className="-mr-2 grid h-10 w-10 place-items-center rounded-full hover:bg-paper" aria-label="Close bag">
                <X size={18} />
              </button>
            </div>
            {cart.length === 0 ? (
              <div className="flex flex-1 items-center">
                <EmptyState
                  title="Your bag is waiting"
                  action={
                    <div className="flex flex-col items-center gap-2">
                      <Link
                        to="/shop"
                        className="btn btn-primary"
                        onClick={() => {
                          setCartOpen(false);
                          // Already on the shop? Closing the bag alone looks like nothing happened — bring the collection into view.
                          if (location.pathname === "/shop") window.scrollTo({ top: 0, behavior: "smooth" });
                        }}
                      >
                        Explore the Collection
                      </Link>
                      <Link to="/design-your-cake" className="btn btn-ghost btn-sm" onClick={() => setCartOpen(false)}>
                        or design your own
                      </Link>
                    </div>
                  }
                >
                  Every cake is baked to order — pick a favourite or design your own.
                </EmptyState>
              </div>
            ) : (
              <>
                <div className="shrink-0 border-b hairline bg-paper/60 px-5 py-2.5 sm:px-6">
                  <FreeDeliveryMeter subtotal={cartEstimate} />
                </div>
                <ul className="min-h-0 flex-1 divide-y hairline overflow-y-auto px-5 sm:px-6">
                  {cart.map((item) => (
                    <CartLine key={item.key} item={item} compact />
                  ))}
                </ul>
                <div className="shrink-0 border-t hairline bg-cream px-5 pt-3 pb-[max(1rem,env(safe-area-inset-bottom))] sm:px-6">
                  <div className="flex items-baseline justify-between gap-3">
                    <span className="text-sm text-cocoa-soft">Estimated subtotal</span>
                    <span className="font-display text-xl tabular-nums">{formatPeso(cartEstimate)}</span>
                  </div>
                  <p className="mt-0.5 text-[0.72rem] leading-snug text-cocoa-soft">Delivery, vouchers and gift options are confirmed at checkout.</p>
                  <div className="mt-3 grid grid-cols-2 gap-2">
                    <Link to="/cart" className="btn btn-outline btn-sm">
                      View bag
                    </Link>
                    <Link to="/checkout" className="btn btn-primary btn-sm">
                      Checkout <ArrowRight size={15} />
                    </Link>
                  </div>
                </div>
              </>
            )}
          </motion.aside>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
