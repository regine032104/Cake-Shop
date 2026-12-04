const peso = new Intl.NumberFormat("en-PH", { style: "currency", currency: "PHP", maximumFractionDigits: 0 });
const pesoExact = new Intl.NumberFormat("en-PH", { style: "currency", currency: "PHP", minimumFractionDigits: 2 });

/** ₱1,950 — whole pesos for display; pass exact=true for receipts. */
export const formatPeso = (value, exact = false) => (exact ? pesoExact : peso).format(Number(value || 0));

export const formatDate = (value, opts = { month: "long", day: "numeric", year: "numeric" }) => {
  if (!value) return "";
  const d = typeof value === "string" && value.length === 10 ? new Date(value + "T00:00:00") : new Date(value);
  return new Intl.DateTimeFormat("en-PH", opts).format(d);
};

export const formatDateTime = (value) =>
  value ? new Intl.DateTimeFormat("en-PH", { dateStyle: "medium", timeStyle: "short" }).format(new Date(value)) : "";

export const todayPlus = (days) => {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return d.toISOString().slice(0, 10);
};

export const titleCase = (s = "") => s.replace(/[_-]+/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());

export const STATUS_LABELS = {
  pending: "Order received",
  confirmed: "Confirmed",
  preparing: "In the oven",
  ready: "Ready",
  out_for_delivery: "Out for delivery",
  completed: "Completed",
  cancelled: "Cancelled",
};

export const PAYMENT_LABELS = {
  unpaid: "Unpaid",
  pending_verification: "Awaiting verification",
  paid: "Paid",
  refunded: "Refunded",
};

export const METHOD_LABELS = { cod: "Cash on delivery / pickup", gcash: "GCash", maya: "Maya", bank_transfer: "Bank transfer" };
