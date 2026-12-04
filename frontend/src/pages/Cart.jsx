import { useEffect, useState } from "react";
import { useQuote } from "../hooks/useQuote";
import VoucherInput from "../components/shop/VoucherInput";
import { VOUCHER_KEY } from "../lib/storageKeys";
import { Link, useNavigate } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { useShop } from "../context/ShopContext";
import { useSeo } from "../lib/seo";
import { formatDate, formatPeso } from "../lib/format";
import { EmptyState, PageHeader } from "../components/ui";
import { CartLine, FreeDeliveryMeter } from "../components/layout/CartDrawer";

export default function Cart() {
  useSeo({ title: "Your bag", noindex: true });
  const { cart, clearCart } = useShop();
  const [voucher, setVoucher] = useState(() => sessionStorage.getItem(VOUCHER_KEY) || "");
  const { quote, error, loading } = useQuote({ voucher });
  const navigate = useNavigate();

  useEffect(() => {
    voucher ? sessionStorage.setItem(VOUCHER_KEY, voucher) : sessionStorage.removeItem(VOUCHER_KEY);
  }, [voucher]);

  const voucherError = error?.fields?.voucher_code?.[0];
  const itemError = error && !voucherError ? error.message : null;

  if (!cart.length) {
    return (
      <div className="container-page py-12">
        <EmptyState
          title="Your bag is empty"
          action={
            <div className="flex flex-col gap-3 sm:flex-row">
              <Link to="/shop" className="btn btn-primary">
                Explore the Collection
              </Link>
              <Link to="/design-your-cake" className="btn btn-outline">
                Design Your Dream Cake
              </Link>
            </div>
          }
        >
          Nothing here yet — every cake is baked fresh once you order.
        </EmptyState>
      </div>
    );
  }

  return (
    <>
      <PageHeader crumbs={[{ label: "Home", to: "/" }, { label: "Bag" }]} title="Your bag" />
      <div className="container-page grid gap-10 pb-10 grid-cols-1 lg:grid-cols-12 lg:gap-16">
        <section className="lg:col-span-7" aria-label="Items in your bag">
          <div className="mb-2 rounded-xs bg-paper px-5 py-4">
            <FreeDeliveryMeter subtotal={quote?.subtotal ?? 0} />
          </div>
          <ul className="divide-y hairline border-b hairline">
            {cart.map((item) => (
              <CartLine key={item.key} item={item} />
            ))}
          </ul>
          <div className="mt-4 flex justify-between text-sm">
            <Link to="/shop" className="link-underline text-berry">
              ← Continue shopping
            </Link>
            <button className="text-cocoa-soft hover:text-danger" onClick={clearCart}>
              Empty bag
            </button>
          </div>
        </section>

        <aside className="lg:col-span-5" aria-label="Order summary">
          <div className="rounded-sm bg-paper p-6 lg:sticky lg:top-28 sm:p-8">
            <h2 className="font-display text-2xl">Summary</h2>
            <div className="mt-6">
              <VoucherInput value={voucher} onApply={setVoucher} error={voucherError} />
            </div>
            {itemError && (
              <p role="alert" className="mt-4 rounded-xs bg-rose-soft px-3 py-2 text-sm text-berry">
                {itemError}
              </p>
            )}
            <dl className={`mt-6 space-y-2 text-sm transition-opacity ${loading ? "opacity-50" : ""}`} aria-busy={loading}>
              <div className="flex justify-between">
                <dt className="text-cocoa-soft">Subtotal</dt>
                <dd className="tabular-nums">{quote ? formatPeso(quote.subtotal) : "—"}</dd>
              </div>
              {quote?.discount > 0 && (
                <div className="flex justify-between text-success">
                  <dt>Voucher {quote.voucher?.code}</dt>
                  <dd className="tabular-nums">−{formatPeso(quote.discount)}</dd>
                </div>
              )}
              <div className="flex justify-between">
                <dt className="text-cocoa-soft">Delivery (Metro Manila)</dt>
                <dd className="tabular-nums">{quote ? (quote.delivery_fee ? formatPeso(quote.delivery_fee) : "Free") : "—"}</dd>
              </div>
              <div className="flex items-baseline justify-between border-t hairline pt-4">
                <dt className="font-semibold">Estimated total</dt>
                <dd className="font-display text-3xl tabular-nums">{quote ? formatPeso(quote.total) : "—"}</dd>
              </div>
            </dl>
            {quote?.earliest_date && <p className="mt-4 text-sm text-cocoa-soft">Earliest available date: <strong className="text-cocoa">{formatDate(quote.earliest_date)}</strong>. Choose your date and time at checkout.</p>}
            <button className="btn btn-primary mt-6 w-full" onClick={() => navigate("/checkout")} disabled={Boolean(itemError)}>
              Continue to checkout <ArrowRight size={16} />
            </button>
            <p className="mt-3 text-center text-xs text-cocoa-soft">Pickup is free. Prices in Philippine pesos.</p>
          </div>
        </aside>
      </div>
    </>
  );
}
