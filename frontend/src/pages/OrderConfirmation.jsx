import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { Printer } from "lucide-react";
import api from "../lib/api";
import { useAuth } from "../context/AuthContext";
import { useShop } from "../context/ShopContext";
import { useSeo } from "../lib/seo";
import { formatDate, METHOD_LABELS } from "../lib/format";
import { EmptyState, SuccessSeal } from "../components/ui";
import { LoadingScreen } from "../components/brand/Brand";
import Receipt, { OrderTimeline } from "../components/shop/Receipt";
import { LAST_ORDER_KEY } from "../lib/storageKeys";

export default function OrderConfirmation() {
  useSeo({ title: "Order received", noindex: true });
  const { number } = useParams();
  const { user, ready } = useAuth();
  const { settings } = useShop();
  const [order, setOrder] = useState(() => {
    try {
      const o = JSON.parse(sessionStorage.getItem(LAST_ORDER_KEY) || "null");
      return o?.order_number === number ? o : null;
    } catch {
      return null;
    }
  });
  const [fetched, setFetched] = useState(false);
  const loading = !order && (!ready || (Boolean(user) && !fetched));

  useEffect(() => {
    if (order || !ready || !user) return;
    api
      .get(`/me/orders/${number}`)
      .then((r) => setOrder(r.data.order))
      .catch(() => {})
      .finally(() => setFetched(true));
  }, [number, user, ready, order]);

  if (loading) return <LoadingScreen label="Fetching your order…" />;
  if (!order) {
    return (
      <EmptyState
        title="Let's find your order"
        action={
          <Link to={`/track?order=${encodeURIComponent(number)}`} className="btn btn-primary">
            Track order {number}
          </Link>
        }
      >
        For your privacy, order details are only shown right after checkout or when you're signed in. Track it with the email you used.
      </EmptyState>
    );
  }

  const method = settings?.payments?.find((p) => p.id === order.payment_method);
  const awaiting = order.payment_method !== "cod" && order.payment_status !== "paid";

  return (
    <div className="container-page max-w-4xl py-10 md:py-16">
      <div className="no-print text-center">
        <div className="flex justify-center">
          <SuccessSeal size={88} />
        </div>
        <p className="eyebrow mt-6">Order received</p>
        <h1 className="display-md mt-3">Thank you, {order.customer_name.split(" ")[0]}.</h1>
        <p className="lede mx-auto mt-4 max-w-xl">
          Order <strong className="text-berry">{order.order_number}</strong> is in. We'll confirm it and send updates to {order.customer_email}. Your cake is planned for {formatDate(order.scheduled_date)}, {order.time_slot}.
        </p>
      </div>

      {awaiting && (
        <div className="no-print mt-10 rounded-sm border border-gold/60 bg-gold/10 p-6">
          <p className="font-display text-xl">Next step: {METHOD_LABELS[order.payment_method]} payment</p>
          <p className="mt-2 text-sm text-cocoa-soft">
            {order.payment_reference
              ? `We've received your reference (${order.payment_reference}). Our team will verify it manually and confirm by email — your payment shows "Awaiting verification" until then.`
              : method?.account_number
                ? `Please send your payment to ${method.account_name} · ${method.account_number}${method.bank ? ` (${method.bank})` : ""} and reply to our confirmation with your reference number.`
                : "Our team will send payment details when we confirm your order. Nothing has been charged."}
          </p>
        </div>
      )}

      <div className="no-print mt-10 rounded-sm bg-paper p-6">
        <OrderTimeline order={order} />
      </div>

      <div className="mt-10">
        <Receipt order={order} />
      </div>

      <div className="no-print mt-8 flex flex-col justify-center gap-3 sm:flex-row">
        <button className="btn btn-outline" onClick={() => window.print()}>
          <Printer size={16} /> Print receipt
        </button>
        {user ? (
          <Link to="/account/orders" className="btn btn-dark">
            View my orders
          </Link>
        ) : (
          <Link to={`/track?order=${order.order_number}`} className="btn btn-dark">
            Track this order
          </Link>
        )}
        <Link to="/shop" className="btn btn-primary">
          Keep exploring
        </Link>
      </div>
    </div>
  );
}
