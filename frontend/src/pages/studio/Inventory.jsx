import { useState } from "react";
import { AlertTriangle } from "lucide-react";
import { formatPeso } from "../../lib/format";
import CrudPage from "./CrudPage";
import { Select } from "./kit";

export default function Inventory() {
  const [cat, setCat] = useState("");
  const [lowOnly, setLowOnly] = useState(false);
  return (
    <CrudPage
      title="Inventory"
      intro="Ingredients, packaging and decorations. Items at or below their reorder level are flagged."
      endpoint="/admin/inventory"
      itemName="item"
      filter={(i) => (!cat || i.category === cat) && (!lowOnly || i.is_low)}
      toolbar={
        <>
          <Select label="Category" value={cat} onChange={setCat} options={[["", "All categories"], ["ingredient", "Ingredients"], ["packaging", "Packaging"], ["decoration", "Decorations"]]} />
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" className="h-4 w-4 accent-berry" checked={lowOnly} onChange={(e) => setLowOnly(e.target.checked)} /> Low stock only
          </label>
        </>
      }
      blank={{ name: "", category: "ingredient", unit: "kg", quantity: 0, reorder_level: 0, cost_per_unit: "", supplier: "" }}
      prepare={(f) => ({ ...f, cost_per_unit: f.cost_per_unit === "" ? null : f.cost_per_unit, supplier: f.supplier || null })}
      columns={[
        {
          label: "Item",
          render: (i) => (
            <span className="flex items-center gap-2 font-medium">
              {i.is_low && <AlertTriangle size={15} className="text-gold-deep" aria-label="Low stock" />}
              {i.name}
            </span>
          ),
        },
        { label: "Category", render: (i) => <span className="capitalize">{i.category}</span> },
        { label: "In stock", right: true, render: (i) => <span className={i.is_low ? "font-semibold text-danger" : ""}>{Number(i.quantity)} {i.unit}</span> },
        { label: "Reorder at", right: true, render: (i) => `${Number(i.reorder_level)} ${i.unit}` },
        { label: "Cost / unit", right: true, render: (i) => (i.cost_per_unit != null ? formatPeso(i.cost_per_unit, true) : "—") },
        { label: "Supplier", key: "supplier" },
      ]}
      fields={[
        { name: "name", label: "Name", required: true, span: 2 },
        { name: "category", label: "Category", type: "select", options: [["ingredient", "Ingredient"], ["packaging", "Packaging"], ["decoration", "Decoration"]] },
        { name: "unit", label: "Unit", required: true, hint: "kg, L, pcs, boxes…" },
        { name: "quantity", label: "Quantity in stock", type: "number", required: true },
        { name: "reorder_level", label: "Reorder level", type: "number", required: true },
        { name: "cost_per_unit", label: "Cost per unit (₱)", type: "number" },
        { name: "supplier", label: "Supplier" },
      ]}
    />
  );
}
