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
            className="absolute inset-y-0 right-0 flex w-full max-w-md flex-col bg-cream outline-none"
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
          >
            <div className="flex items-center justify-between border-b hairline px-6 py-5">
              <h2 className="font-display text-2xl">
                Your bag <span className="text-base text-cocoa-soft">({cartCount})</span>
              </h2>
              <button onClick={() => setCartOpen(false)} className="-mr-2 grid h-11 w-11 place-items-center rounded-full hover:bg-paper" aria-label="Close bag">
                <X size={20} />
              </button>
            </div>
            {cart.length === 0 ? (
              <div className="flex flex-1 items-center">
                <EmptyState
                  title="Your bag is waiting"
                  action={
                    <Link to="/shop" className="btn btn-primary" onClick={() => setCartOpen(false)}>
                      Explore the Collection
                    </Link>
                  }
                >
                  Every cake is baked to order — pick a favourite or design your own.
                </EmptyState>
              </div>
            ) : (
              <>
                <div className="border-b hairline bg-paper/60 px-6 py-4">
                  <FreeDeliveryMeter subtotal={cartEstimate} />
                </div>
                <ul className="flex-1 divide-y hairline overflow-y-auto px-6">
                  {cart.map((item) => (
                    <CartLine key={item.key} item={item} compact />
                  ))}
                </ul>
                <div className="border-t hairline px-6 pt-5 pb-6 safe-bottom">
                  <div className="flex items-baseline justify-between">
                    <span className="text-sm text-cocoa-soft">Estimated subtotal</span>
                    <span className="font-display text-2xl tabular-nums">{formatPeso(cartEstimate)}</span>
                  </div>
                  <p className="mt-1 text-xs text-cocoa-soft">Delivery, vouchers and gift options are confirmed at checkout.</p>
                  <div className="mt-5 grid grid-cols-2 gap-3">
                    <Link to="/cart" className="btn btn-outline">
                      View bag
                    </Link>
                    <Link to="/checkout" className="btn btn-primary">
                      Checkout <ArrowRight size={16} />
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
