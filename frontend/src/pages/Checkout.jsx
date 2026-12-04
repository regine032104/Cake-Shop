import { useEffect, useMemo, useState } from "react";
import { Link, Navigate, useSearchParams } from "react-router-dom";
import { Gift, Lock, Store, Truck, Info } from "lucide-react";
import toast from "react-hot-toast";
import api, { errorMessage, fieldErrors } from "../lib/api";
import { useShop } from "../context/ShopContext";
import { useAuth } from "../context/AuthContext";
import { useSeo } from "../lib/seo";
import { formatDate, formatPeso } from "../lib/format";
import { Field, Img } from "../components/ui";
import { useQuote } from "../hooks/useQuote";
import VoucherInput from "../components/shop/VoucherInput";
import { GIFT_KEY, LAST_ORDER_KEY, VOUCHER_KEY } from "../lib/storageKeys";

function Section({ n, title, children, aside }) {
  return (
    <section className="border-b hairline py-8 first:pt-0">
      <div className="mb-6 flex items-baseline justify-between gap-4">
        <h2 className="flex items-baseline gap-3 font-display text-2xl">
          <span className="text-base text-berry">{n}</span> {title}
        </h2>
        {aside}
      </div>
      {children}
    </section>
  );
}

export default function Checkout() {
  useSeo({ title: "Checkout", noindex: true });
  const { cart, apiItems, settings, clearCart } = useShop();
  const { user } = useAuth();
  // Set before the bag is cleared so the empty-bag redirect below never wins the race.
  const [placed, setPlaced] = useState(null);
  const [params] = useSearchParams();
  const giftDraft = useMemo(() => {
    try {
      return JSON.parse(sessionStorage.getItem(GIFT_KEY) || "null");
    } catch {
      return null;
    }
  }, []);

  const [form, setForm] = useState({
    name: user ? `${user.first_name} ${user.last_name}` : "",
    email: user?.email || "",
    phone: user?.phone_number || "",
    fulfillment: "delivery",
    address: user?.address || "",
    city: user?.city || "",
    scheduled_date: "",
    time_slot: "",
    payment_method: "cod",
    payment_reference: "",
    notes: "",
  });
  const [gift, setGift] = useState(() => ({
    enabled: params.get("gift") === "1" || Boolean(giftDraft),
    recipient_name: "",
    recipient_phone: "",
    sender_name: "",
    card_message: "",
    wrap: false,
    premium_card: false,
    hide_price: true,
    ...(giftDraft || {}),
  }));
  const [voucher, setVoucher] = useState(() => sessionStorage.getItem(VOUCHER_KEY) || "");
  const [errors, setErrors] = useState({});
  const [busy, setBusy] = useState(false);
  const [agreed, setAgreed] = useState(false);

  const giftPayload = gift.enabled ? { enabled: true, wrap: gift.wrap, premium_card: gift.premium_card } : null;
  const { quote, error: quoteError, loading } = useQuote({ fulfillment: form.fulfillment, voucher, gift: giftPayload });
  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.type === "checkbox" ? e.target.checked : e.target.value }));
  const setG = (k) => (e) => setGift((g) => ({ ...g, [k]: e.target.type === "checkbox" ? e.target.checked : e.target.value }));

  useEffect(() => {
    if (quote?.earliest_date && (!form.scheduled_date || form.scheduled_date < quote.earliest_date)) setForm((f) => ({ ...f, scheduled_date: quote.earliest_date }));
  }, [quote?.earliest_date]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    voucher ? sessionStorage.setItem(VOUCHER_KEY, voucher) : sessionStorage.removeItem(VOUCHER_KEY);
  }, [voucher]);

  if (placed) return <Navigate to={`/order/${placed}`} replace />;
  if (!cart.length) return <Navigate to="/cart" replace />;

  const methods = (settings?.payments || []).filter((p) => p.enabled);
  const method = methods.find((m) => m.id === form.payment_method);
  const slots = settings?.time_slots || [];
  const voucherError = quoteError?.fields?.voucher_code?.[0];

  const submit = async (e) => {
    e.preventDefault();
    if (!agreed) {
      setErrors({ agreed: "Please confirm the order details and policies." });
      return;
    }
    setBusy(true);
    setErrors({});
    try {
      const payload = {
        items: apiItems,
        customer: { name: form.name, email: form.email, phone: form.phone },
        fulfillment: form.fulfillment,
        address: form.fulfillment === "delivery" ? form.address : null,
        city: form.fulfillment === "delivery" ? form.city : null,
        scheduled_date: form.scheduled_date,
        time_slot: form.time_slot,
        payment_method: form.payment_method,
        payment_reference: form.payment_method !== "cod" && form.payment_reference.trim() ? form.payment_reference.trim() : null,
        notes: form.notes || null,
        voucher_code: voucher || null,
        gift: gift.enabled ? gift : null,
      };
      const { data } = await api.post("/orders", payload);
      sessionStorage.setItem(LAST_ORDER_KEY, JSON.stringify(data.order));
      sessionStorage.removeItem(GIFT_KEY);
      sessionStorage.removeItem(VOUCHER_KEY);
      setPlaced(data.order.order_number);
      clearCart();
    } catch (err) {
      const fe = fieldErrors(err);
      setErrors(fe);
      toast.error(errorMessage(err, "We couldn't place your order."));
      const first = document.querySelector("[aria-invalid='true']");
      first?.scrollIntoView({ behavior: "smooth", block: "center" });
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="container-page pt-8 pb-16 md:pt-12">
      <div className="flex items-center justify-between">
        <h1 className="display-md">Checkout</h1>
        <p className="flex items-center gap-2 text-sm text-cocoa-soft">
          <Lock size={14} /> Secure checkout
        </p>
      </div>
      {!user && (
        <p className="mt-4 text-sm text-cocoa-soft">
          Have an account?{" "}
          <Link to="/login" state={{ from: "/checkout" }} className="link-underline text-berry">
            Sign in
          </Link>{" "}
          to track orders in one place — or continue as a guest.
        </p>
      )}

      <form onSubmit={submit} noValidate className="mt-10 grid gap-10 grid-cols-1 lg:grid-cols-12 lg:gap-16">
        <div className="lg:col-span-7">
          <Section n="01" title="Your details">
            <div className="grid gap-4 sm:grid-cols-2">
              <Field className="sm:col-span-2" label="Full name" required autoComplete="name" value={form.name} onChange={set("name")} error={errors["customer.name"]} />
              <Field label="Email" type="email" required autoComplete="email" value={form.email} onChange={set("email")} error={errors["customer.email"]} hint="Your receipt and updates go here." />
              <Field label="Mobile number" type="tel" required autoComplete="tel" value={form.phone} onChange={set("phone")} error={errors["customer.phone"]} placeholder="0917 123 4567" />
            </div>
          </Section>

          <Section n="02" title="Delivery or pickup">
            <div className="grid gap-3 sm:grid-cols-2" role="radiogroup" aria-label="Fulfillment">
              {[
                ["delivery", Truck, "Deliver it", quote ? (quote.delivery_fee ? `${formatPeso(quote.delivery_fee)} · free over ${formatPeso(settings.business.free_delivery_threshold)}` : "Free delivery") : "Metro Manila & nearby"],
                ["pickup", Store, "I'll pick it up", "Free · from our studio"],
              ].map(([v, Icon, label, note]) => (
                <button type="button" key={v} role="radio" aria-checked={form.fulfillment === v} className="tile flex-row items-center gap-4" onClick={() => setForm((f) => ({ ...f, fulfillment: v }))}>
                  <Icon size={22} className="shrink-0 text-berry" />
                  <span>
                    <span className="block font-medium">{label}</span>
                    <span className="text-xs text-cocoa-soft">{note}</span>
                  </span>
                </button>
              ))}
            </div>
            {form.fulfillment === "delivery" ? (
              <div className="mt-5 grid gap-4 sm:grid-cols-3">
                <Field className="sm:col-span-2" label="Street address" required autoComplete="street-address" value={form.address} onChange={set("address")} error={errors.address} placeholder="Unit, building, street, barangay" />
                <Field label="City" required autoComplete="address-level2" value={form.city} onChange={set("city")} error={errors.city} placeholder="Quezon City" />
                <p className="text-xs text-cocoa-soft sm:col-span-3">We deliver to {settings?.business?.delivery_areas || "Metro Manila"}.</p>
              </div>
            ) : (
              <p className="mt-5 rounded-xs bg-paper px-4 py-3 text-sm">
                Pickup from {settings?.business?.address}. We'll message you when your cake is ready.
              </p>
            )}
          </Section>

          <Section n="03" title="Date & time">
            <div className="grid gap-4 sm:grid-cols-2">
              <Field
                label={form.fulfillment === "delivery" ? "Delivery date" : "Pickup date"}
                type="date"
                required
                min={quote?.earliest_date}
                value={form.scheduled_date}
                onChange={set("scheduled_date")}
                error={errors.scheduled_date}
                hint={quote?.earliest_date ? `Earliest available: ${formatDate(quote.earliest_date)}` : undefined}
              />
              <fieldset>
                <legend className="field-label">
                  Time slot <span className="text-berry">*</span>
                </legend>
                <div className="grid grid-cols-2 gap-2">
                  {slots.map((s) => (
                    <button type="button" key={s} className="tile !py-2.5 text-center text-sm" aria-pressed={form.time_slot === s} onClick={() => setForm((f) => ({ ...f, time_slot: s }))}>
                      {s}
                    </button>
                  ))}
                </div>
                {errors.time_slot && <p className="field-error">{errors.time_slot}</p>}
              </fieldset>
            </div>
          </Section>

          <Section
            n="04"
            title="Sending it as a gift?"
            aside={
              <label className="flex cursor-pointer items-center gap-2 text-sm">
                <input type="checkbox" className="h-5 w-5 accent-berry" checked={gift.enabled} onChange={setG("enabled")} /> Yes, it's a gift
              </label>
            }
          >
            {gift.enabled ? (
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Recipient's name" required value={gift.recipient_name} onChange={setG("recipient_name")} error={errors["gift.recipient_name"]} />
                <Field label="Recipient's mobile" type="tel" value={gift.recipient_phone} onChange={setG("recipient_phone")} hint="So our rider can coordinate the surprise." />
                <Field label="From" value={gift.sender_name} onChange={setG("sender_name")} placeholder="Your name as it should appear" />
                <Field className="sm:col-span-2" label="Card message" as="textarea" rows={3} maxLength={300} value={gift.card_message} onChange={setG("card_message")} hint={`${gift.card_message.length}/300 · handwritten-style card included free`} />
                <div className="space-y-3 sm:col-span-2">
                  <label className="flex cursor-pointer items-center gap-3 text-sm">
                    <input type="checkbox" className="h-5 w-5 accent-berry" checked={gift.wrap} onChange={setG("wrap")} /> Ribbon & gift wrap <span className="text-cocoa-soft">+{formatPeso(settings.gift_wrap_fee)}</span>
                  </label>
                  <label className="flex cursor-pointer items-center gap-3 text-sm">
                    <input type="checkbox" className="h-5 w-5 accent-berry" checked={gift.premium_card} onChange={setG("premium_card")} /> Premium letterpress card <span className="text-cocoa-soft">+{formatPeso(settings.greeting_card_fee)}</span>
                  </label>
                  <label className="flex cursor-pointer items-center gap-3 text-sm">
                    <input type="checkbox" className="h-5 w-5 accent-berry" checked={gift.hide_price} onChange={setG("hide_price")} /> Hide prices from the recipient
                  </label>
                </div>
              </div>
            ) : (
              <p className="flex items-center gap-2 text-sm text-cocoa-soft">
                <Gift size={16} /> Add a card message, wrapping and recipient details.
              </p>
            )}
          </Section>

          <Section n="05" title="Payment">
            <div className="space-y-2.5" role="radiogroup" aria-label="Payment method">
              {methods.map((m) => (
                <div key={m.id}>
                  <button type="button" role="radio" aria-checked={form.payment_method === m.id} className="tile w-full" onClick={() => setForm((f) => ({ ...f, payment_method: m.id }))}>
                    <span className="font-medium">{m.label}</span>
                    <span className="text-xs text-cocoa-soft">{m.instructions}</span>
                  </button>
                  {form.payment_method === m.id && m.id !== "cod" && (
                    <div className="mt-2 rounded-xs border hairline bg-paper/60 p-4 text-sm">
                      {m.account_number ? (
                        <dl className="mb-4 grid grid-cols-[8rem_1fr] gap-1">
                          {m.bank && (
                            <>
                              <dt className="text-cocoa-soft">Bank</dt>
                              <dd>{m.bank}</dd>
                            </>
                          )}
                          <dt className="text-cocoa-soft">Account name</dt>
                          <dd>{m.account_name}</dd>
                          <dt className="text-cocoa-soft">Account number</dt>
                          <dd className="font-medium tabular-nums">{m.account_number}</dd>
                        </dl>
                      ) : (
                        <p className="mb-4 flex gap-2 text-cocoa-soft">
                          <Info size={16} className="mt-0.5 shrink-0" /> Our team will send our {m.label} account details when we confirm your order by email or text. Place the order now and send your reference once you have paid.
                        </p>
                      )}
                      <Field label="Payment reference number (optional)" value={form.payment_reference} onChange={set("payment_reference")} maxLength={60} error={errors.payment_reference} hint="If you've already paid, enter the reference so we can match it." />
                    </div>
                  )}
                </div>
              ))}
            </div>
            <p className="mt-4 flex gap-2 rounded-xs bg-gold/15 px-4 py-3 text-sm text-cocoa">
              <Lock size={16} className="mt-0.5 shrink-0 text-gold-deep" />
              We don't process cards on this site. E-wallet and bank payments are checked by our team before baking — your order shows “Awaiting verification” until then.
            </p>
          </Section>

          <Section n="06" title="Anything else?">
            <Field label="Order notes" as="textarea" rows={3} maxLength={1000} value={form.notes} onChange={set("notes")} placeholder="Allergies, gate codes, candle requests…" error={errors.notes} />
          </Section>
        </div>

        <aside className="lg:col-span-5" aria-label="Order summary">
          <div className="rounded-sm bg-paper p-6 sm:p-8 lg:sticky lg:top-28">
            <h2 className="font-display text-2xl">Your order</h2>
            <ul className="mt-5 max-h-72 space-y-4 overflow-y-auto pr-1">
              {cart.map((i) => (
                <li key={i.key} className="flex gap-3 text-sm">
                  <div className="relative shrink-0">
                    {i.image ? <Img src={i.image} alt="" width={120} sizes="56px" className="h-16 w-14 rounded-xs" /> : <div className="h-16 w-14 rounded-xs" style={{ background: i.swatch?.[1] || "#F3DFDF" }} />}
                    <span className="absolute -top-2 -right-2 grid h-5 min-w-5 place-items-center rounded-full bg-cocoa px-1 text-[0.65rem] text-cream">{i.quantity}</span>
                  </div>
                  <div className="flex-1">
                    <p className="font-medium">{i.name}</p>
                    <p className="text-xs text-cocoa-soft">{i.type === "custom" ? i.details : [i.size, i.flavor].filter(Boolean).join(" · ")}</p>
                  </div>
                  <p className="tabular-nums">{formatPeso(i.unitPrice * i.quantity)}</p>
                </li>
              ))}
            </ul>
            <div className="mt-6 border-t hairline pt-5">
              <VoucherInput value={voucher} onApply={setVoucher} error={voucherError} />
            </div>
            {quoteError && !voucherError && (
              <p role="alert" className="mt-4 rounded-xs bg-rose-soft px-3 py-2 text-sm text-berry">
                {quoteError.message}
              </p>
            )}
            <dl className={`mt-5 space-y-2 text-sm ${loading ? "opacity-50" : ""}`} aria-busy={loading}>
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
                <dt className="text-cocoa-soft">{form.fulfillment === "delivery" ? "Delivery" : "Pickup"}</dt>
                <dd className="tabular-nums">{quote ? (quote.delivery_fee ? formatPeso(quote.delivery_fee) : "Free") : "—"}</dd>
              </div>
              {quote?.gift_fee > 0 && (
                <div className="flex justify-between">
                  <dt className="text-cocoa-soft">Gift extras</dt>
                  <dd className="tabular-nums">{formatPeso(quote.gift_fee)}</dd>
                </div>
              )}
              <div className="flex items-baseline justify-between border-t hairline pt-4">
                <dt className="font-semibold">Total</dt>
                <dd className="font-display text-3xl tabular-nums">{quote ? formatPeso(quote.total) : "—"}</dd>
              </div>
            </dl>
            <label className="mt-6 flex cursor-pointer items-start gap-3 text-sm">
              <input type="checkbox" className="mt-0.5 h-5 w-5 shrink-0 accent-berry" checked={agreed} onChange={(e) => setAgreed(e.target.checked)} aria-invalid={errors.agreed ? "true" : undefined} />
              <span>
                I've checked my order and agree to the{" "}
                <Link to="/terms" target="_blank" className="link-underline text-berry">
                  terms
                </Link>{" "}
                and{" "}
                <Link to="/privacy" target="_blank" className="link-underline text-berry">
                  privacy policy
                </Link>
                .
              </span>
            </label>
            {errors.agreed && <p className="field-error">{errors.agreed}</p>}
            {errors.items && <p className="field-error">{errors.items}</p>}
            <button className="btn btn-primary mt-5 w-full" disabled={busy || !quote || Boolean(quoteError && !voucherError)}>
              {busy ? "Placing your order…" : `Place order${quote ? ` · ${formatPeso(quote.total)}` : ""}`}
            </button>
            <p className="mt-3 text-center text-xs text-cocoa-soft">You won't be charged online. {method?.id === "cod" ? "Pay when you receive your cake." : "We'll verify your payment manually."}</p>
          </div>
        </aside>
      </form>
    </div>
  );
}
