import { useEffect, useState } from "react";
import api, { errorMessage } from "../lib/api";
import { useShop } from "../context/ShopContext";

/** Server-side price for the current bag (authoritative totals, vouchers, fees). */
export function useQuote({ fulfillment = "delivery", voucher = "", gift = null } = {}) {
  const { apiItems } = useShop();
  const [quote, setQuote] = useState(null);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);
  const key = JSON.stringify([apiItems, fulfillment, voucher, gift]);
  useEffect(() => {
    if (!apiItems.length) {
      setQuote(null);
      return;
    }
    let live = true;
    setLoading(true);
    const t = setTimeout(() => {
      api
        .post("/cart/quote", { items: apiItems, fulfillment, voucher_code: voucher || null, gift })
        .then((r) => live && (setQuote(r.data), setError(null)))
        .catch((e) => live && setError({ message: errorMessage(e), fields: e.response?.data?.errors || {} }))
        .finally(() => live && setLoading(false));
    }, 200);
    return () => {
      live = false;
      clearTimeout(t);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);
  return { quote, error, loading };
}
