import { formatDate, formatPeso } from "../../lib/format";
import { StatusPill } from "../../components/ui";
import CrudPage from "./CrudPage";

const valueLabel = (v) => (v.type === "percent" ? `${Number(v.value)}% off` : v.type === "fixed" ? `${formatPeso(v.value)} off` : "Free delivery");

export default function Vouchers() {
  return (
    <CrudPage
      title="Vouchers"
      intro="Discount codes customers enter at checkout. Percentage vouchers are capped at 100%."
      endpoint="/admin/vouchers"
      itemName="voucher"
      describe={(v) => v.code}
      blank={{ code: "", description: "", type: "percent", value: 10, min_spend: "", max_uses: "", starts_at: "", ends_at: "", is_active: true }}
      prepare={(f) => ({
        ...f,
        code: String(f.code).toUpperCase(),
        min_spend: f.min_spend === "" || f.min_spend == null ? 0 : f.min_spend,
        max_uses: f.max_uses === "" || f.max_uses == null ? null : Number(f.max_uses),
        starts_at: f.starts_at || null,
        ends_at: f.ends_at || null,
        value: f.type === "free_delivery" ? 0 : f.value,
      })}
      columns={[
        { label: "Code", render: (v) => <span className="font-mono font-semibold">{v.code}</span> },
        { label: "Offer", render: (v) => valueLabel(v) },
        { label: "Min. spend", right: true, render: (v) => (v.min_spend ? formatPeso(v.min_spend) : "—") },
        { label: "Used", right: true, render: (v) => `${v.used_count ?? 0}${v.max_uses ? ` / ${v.max_uses}` : ""}` },
        { label: "Valid", render: (v) => (v.starts_at || v.ends_at ? `${v.starts_at ? formatDate(v.starts_at, { month: "short", day: "numeric" }) : "now"} – ${v.ends_at ? formatDate(v.ends_at, { month: "short", day: "numeric" }) : "open"}` : "Always") },
        { label: "Status", render: (v) => <StatusPill status={v.is_active ? "approved" : "rejected"} map={{ approved: "Active", rejected: "Paused" }} /> },
      ]}
      fields={[
        { name: "code", label: "Code", required: true, hint: "Letters, numbers, dashes." },
        { name: "type", label: "Type", type: "select", options: [["percent", "Percentage off"], ["fixed", "Fixed amount off"], ["free_delivery", "Free delivery"]] },
        { name: "value", label: "Value", type: "number", hint: "Percent (1–100) or pesos. Ignored for free delivery." },
        { name: "min_spend", label: "Minimum spend (₱)", type: "number" },
        { name: "max_uses", label: "Maximum uses", type: "number" },
        { name: "is_active", label: "Active", type: "checkbox" },
        { name: "starts_at", label: "Starts", type: "date" },
        { name: "ends_at", label: "Ends", type: "date" },
        { name: "description", label: "Description", type: "textarea", span: 2 },
      ]}
    />
  );
}
