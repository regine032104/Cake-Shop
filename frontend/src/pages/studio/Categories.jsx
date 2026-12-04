import { Link } from "react-router-dom";
import { StatusPill } from "../../components/ui";
import CrudPage from "./CrudPage";

export default function Categories() {
  return (
    <CrudPage
      title="Categories"
      intro="Group cakes for the shop menu and filters. Categories with cakes in them can't be deleted until those cakes are moved."
      endpoint="/admin/categories"
      itemName="category"
      blank={{ name: "", slug: "", description: "", image_url: "", sort_order: 0, is_active: true }}
      prepare={(f) => ({ ...f, slug: f.slug || null, image_url: f.image_url || null, sort_order: Number(f.sort_order) || 0 })}
      columns={[
        { label: "Name", render: (c) => <span className="font-medium">{c.name}</span> },
        { label: "Slug", render: (c) => <Link to={`/shop/${c.slug}`} target="_blank" className="text-berry hover:underline">/{c.slug}</Link> },
        { label: "Cakes", key: "products_count", right: true },
        { label: "Order", key: "sort_order", right: true },
        { label: "Visible", render: (c) => <StatusPill status={c.is_active ? "approved" : "rejected"} map={{ approved: "Visible", rejected: "Hidden" }} /> },
      ]}
      fields={[
        { name: "name", label: "Name", required: true },
        { name: "slug", label: "URL slug", hint: "Leave blank to generate from the name." },
        { name: "description", label: "Description", type: "textarea", span: 2 },
        { name: "image_url", label: "Cover image URL (optional)", span: 2, hint: "Defaults to the most popular cake's photo." },
        { name: "sort_order", label: "Sort order", type: "number" },
        { name: "is_active", label: "Visible in the shop", type: "checkbox" },
      ]}
    />
  );
}
