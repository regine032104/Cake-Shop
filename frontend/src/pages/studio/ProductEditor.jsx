import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, ImagePlus, Plus, Trash2 } from "lucide-react";
import toast from "react-hot-toast";
import api, { errorMessage, fieldErrors } from "../../lib/api";
import { useFetch } from "../../hooks/useFetch";
import { titleCase } from "../../lib/format";
import { ErrorState, Field, Img } from "../../components/ui";
import { Panel, StudioHeader, Toggle } from "./kit";

const AVAILABILITY = ["available", "made_to_order", "limited", "sold_out"];
const CUSTOM_DEFAULTS = { message: true, message_max: 40, candles: true, topper: true, color_theme: true, notes: true, tasting: false };
const BLANK = {
  name: "",
  slug: "",
  category_id: "",
  tagline: "",
  description: "",
  price: "",
  compare_at_price: "",
  sizes: [{ label: '6"', servings: "8–10", price: "" }],
  flavors: [],
  ingredients: "",
  allergens: [],
  servings: "",
  prep_time_hours: 24,
  lead_time_days: 2,
  availability: "available",
  stock: "",
  occasions: [],
  styles: [],
  customization: CUSTOM_DEFAULTS,
  images: [],
  collection: "",
  is_featured: false,
  is_bestseller: false,
  is_signature: false,
  is_seasonal: false,
  is_active: true,
};

const toList = (s) => String(s).split(",").map((x) => x.trim()).filter(Boolean);
const nullIfEmpty = (v) => (v === "" || v == null ? null : v);

function ListField({ label, value, onChange, hint, error }) {
  const [text, setText] = useState((value || []).join(", "));
  return <Field label={label} value={text} onChange={(e) => setText(e.target.value)} onBlur={() => onChange(toList(text))} hint={hint || "Separate with commas."} error={error} />;
}

function Editor({ initial, categories }) {
  const navigate = useNavigate();
  const [form, setForm] = useState(() => ({ ...BLANK, ...initial, customization: { ...CUSTOM_DEFAULTS, ...(initial?.customization || {}) } }));
  const [errors, setErrors] = useState({});
  const [busy, setBusy] = useState(false);
  const [uploading, setUploading] = useState(false);
  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }));
  const setSize = (i, k, v) => set("sizes", form.sizes.map((s, j) => (j === i ? { ...s, [k]: v } : s)));
  const setImage = (i, k, v) => set("images", form.images.map((s, j) => (j === i ? { ...s, [k]: v } : s)));
  const setCustom = (k, v) => set("customization", { ...form.customization, [k]: v });

  const upload = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) return toast.error("Please choose a JPG, PNG or WebP image.");
    if (file.size > 3 * 1024 * 1024) return toast.error("Images must be 3 MB or smaller.");
    setUploading(true);
    try {
      const body = new FormData();
      body.append("file", file);
      const r = await api.post("/admin/products/upload", body);
      set("images", [...form.images, { url: r.data.url, alt: form.name, credit: "" }]);
      toast.success("Photo uploaded");
    } catch (err) {
      toast.error(errorMessage(err));
    } finally {
      setUploading(false);
    }
  };

  const save = async (e) => {
    e.preventDefault();
    setBusy(true);
    setErrors({});
    const payload = {
      ...form,
      slug: nullIfEmpty(form.slug),
      category_id: nullIfEmpty(form.category_id),
      compare_at_price: nullIfEmpty(form.compare_at_price),
      stock: nullIfEmpty(form.stock),
      collection: nullIfEmpty(form.collection),
      prep_time_hours: nullIfEmpty(form.prep_time_hours),
      lead_time_days: nullIfEmpty(form.lead_time_days),
      sizes: form.sizes.filter((s) => s.label),
      images: form.images.filter((i) => i.url),
      customization: { ...form.customization, message_max: Number(form.customization.message_max) || 40 },
    };
    try {
      const r = form.id ? await api.put(`/admin/products/${form.id}`, payload) : await api.post("/admin/products", payload);
      toast.success(form.id ? "Cake saved" : "Cake created");
      if (!form.id) navigate(`/studio/products/${r.data.id}`, { replace: true });
      else setForm((f) => ({ ...f, ...r.data }));
    } catch (err) {
      setErrors(fieldErrors(err));
      toast.error(errorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  const sizeError = Object.entries(errors).find(([k]) => k.startsWith("sizes"))?.[1];
  const imageError = Object.entries(errors).find(([k]) => k.startsWith("images"))?.[1];

  return (
    <form onSubmit={save} className="grid gap-6 xl:grid-cols-[1fr_22rem]">
      <div className="space-y-6">
        <Panel title="Basics">
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Name" required value={form.name} onChange={(e) => set("name", e.target.value)} error={errors.name} />
            <Field label="URL slug" value={form.slug || ""} onChange={(e) => set("slug", e.target.value)} error={errors.slug} hint="Leave blank to generate from the name." />
            <Field label="Category" id="pe-cat" error={errors.category_id}>
              <select id="pe-cat" className="field" value={form.category_id || ""} onChange={(e) => set("category_id", e.target.value)}>
                <option value="">Uncategorised</option>
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>{c.name}</option>
                ))}
              </select>
            </Field>
            <Field label="Collection" value={form.collection || ""} onChange={(e) => set("collection", e.target.value)} error={errors.collection} hint="e.g. Garden Party, Holiday" />
            <Field className="sm:col-span-2" label="Tagline" value={form.tagline || ""} onChange={(e) => set("tagline", e.target.value)} error={errors.tagline} />
            <Field className="sm:col-span-2" label="Description" as="textarea" rows={5} required value={form.description || ""} onChange={(e) => set("description", e.target.value)} error={errors.description} />
          </div>
        </Panel>

        <Panel title="Pricing & sizes">
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Starting price (₱)" type="number" min={0} step="any" required value={form.price} onChange={(e) => set("price", e.target.value)} error={errors.price} />
            <Field label="Compare-at price (₱)" type="number" min={0} step="any" value={form.compare_at_price ?? ""} onChange={(e) => set("compare_at_price", e.target.value)} error={errors.compare_at_price} hint="Shown struck through when higher than the price." />
          </div>
          <p className="field-label mt-6">Sizes</p>
          <div className="space-y-2">
            {form.sizes.map((s, i) => (
              <div key={i} className="grid grid-cols-[1fr_1fr_1fr_auto] gap-2">
                <input className="field" aria-label={`Size ${i + 1} label`} placeholder='Label, e.g. 8"' value={s.label} onChange={(e) => setSize(i, "label", e.target.value)} />
                <input className="field" aria-label={`Size ${i + 1} servings`} placeholder="Serves, e.g. 12–15" value={s.servings || ""} onChange={(e) => setSize(i, "servings", e.target.value)} />
                <input className="field" aria-label={`Size ${i + 1} price`} type="number" min={0} step="any" placeholder="Price ₱" value={s.price} onChange={(e) => setSize(i, "price", e.target.value)} />
                <button type="button" className="grid w-11 place-items-center rounded-xs text-danger hover:bg-rose-soft" onClick={() => set("sizes", form.sizes.filter((_, j) => j !== i))} aria-label={`Remove size ${i + 1}`}>
                  <Trash2 size={15} />
                </button>
              </div>
            ))}
          </div>
          {sizeError && <p className="field-error">{sizeError}</p>}
          {form.sizes.length < 8 && (
            <button type="button" className="btn btn-outline btn-sm mt-3" onClick={() => set("sizes", [...form.sizes, { label: "", servings: "", price: "" }])}>
              <Plus size={15} /> Add size
            </button>
          )}
        </Panel>

        <Panel title="Flavours & details">
          <div className="grid gap-4 sm:grid-cols-2">
            <ListField label="Flavours" value={form.flavors} onChange={(v) => set("flavors", v)} error={errors.flavors} />
            <ListField label="Allergens" value={form.allergens} onChange={(v) => set("allergens", v)} error={errors.allergens} hint="e.g. gluten, dairy, eggs, nuts" />
            <ListField label="Occasions" value={form.occasions} onChange={(v) => set("occasions", v)} error={errors.occasions} hint="e.g. birthday, wedding, anniversary" />
            <ListField label="Styles" value={form.styles} onChange={(v) => set("styles", v)} error={errors.styles} hint="e.g. floral, minimalist, vintage" />
            <Field className="sm:col-span-2" label="Ingredients" as="textarea" rows={3} value={form.ingredients || ""} onChange={(e) => set("ingredients", e.target.value)} error={errors.ingredients} />
            <Field label="Servings" value={form.servings || ""} onChange={(e) => set("servings", e.target.value)} error={errors.servings} hint="e.g. 8–30 depending on size" />
            <Field label="Preparation time (hours)" type="number" min={1} value={form.prep_time_hours ?? ""} onChange={(e) => set("prep_time_hours", e.target.value)} error={errors.prep_time_hours} />
          </div>
        </Panel>

        <Panel title="Photos" action={<span className="text-xs text-cocoa-soft">{form.images.length} / 8</span>}>
          <ul className="space-y-3">
            {form.images.map((img, i) => (
              <li key={i} className="grid gap-3 sm:grid-cols-[6rem_1fr_auto]">
                <Img src={img.url} alt={img.alt || ""} width={200} className="aspect-square w-24 rounded-xs" />
                <div className="grid gap-2">
                  <input className="field text-sm" aria-label={`Photo ${i + 1} URL`} value={img.url} onChange={(e) => setImage(i, "url", e.target.value)} placeholder="https://… or uploaded file" />
                  <input className="field text-sm" aria-label={`Photo ${i + 1} alt text`} value={img.alt || ""} onChange={(e) => setImage(i, "alt", e.target.value)} placeholder="Alt text — describe the cake" />
                  <input className="field text-sm" aria-label={`Photo ${i + 1} credit`} value={img.credit || ""} onChange={(e) => setImage(i, "credit", e.target.value)} placeholder="Credit / licence, e.g. Photo by … on Unsplash" />
                </div>
                <div className="flex gap-1 sm:flex-col">
                  {i > 0 && (
                    <button type="button" className="btn btn-outline btn-sm" onClick={() => set("images", [img, ...form.images.filter((_, j) => j !== i)])}>
                      Make cover
                    </button>
                  )}
                  <button type="button" className="grid h-9 w-9 place-items-center rounded-xs text-danger hover:bg-rose-soft" onClick={() => set("images", form.images.filter((_, j) => j !== i))} aria-label={`Remove photo ${i + 1}`}>
                    <Trash2 size={15} />
                  </button>
                </div>
              </li>
            ))}
          </ul>
          {imageError && <p className="field-error">{imageError}</p>}
          {form.images.length < 8 && (
            <div className="mt-4 flex flex-wrap gap-2">
              <label className={`btn btn-outline btn-sm cursor-pointer ${uploading ? "pointer-events-none opacity-60" : ""}`}>
                <ImagePlus size={15} /> {uploading ? "Uploading…" : "Upload photo"}
                <input type="file" accept="image/jpeg,image/png,image/webp" className="sr-only" onChange={upload} />
              </label>
              <button type="button" className="btn btn-ghost btn-sm" onClick={() => set("images", [...form.images, { url: "", alt: form.name, credit: "" }])}>
                Add by URL
              </button>
            </div>
          )}
          <p className="mt-3 text-xs text-cocoa-soft">Only use photos you own or that are licensed for commercial use, and record the credit. JPG, PNG or WebP up to 3 MB.</p>
        </Panel>
      </div>

      <div className="space-y-6">
        <Panel title="Publishing">
          <div className="space-y-3">
            <Toggle checked={form.is_active} onChange={(v) => set("is_active", v)} label="Visible on the site" />
            <Toggle checked={form.is_featured} onChange={(v) => set("is_featured", v)} label="Featured" />
            <Toggle checked={form.is_bestseller} onChange={(v) => set("is_bestseller", v)} label="Best-seller" />
            <Toggle checked={form.is_signature} onChange={(v) => set("is_signature", v)} label="Signature collection" />
            <Toggle checked={form.is_seasonal} onChange={(v) => set("is_seasonal", v)} label="Seasonal / limited" />
          </div>
          <button className="btn btn-primary mt-6 w-full" disabled={busy}>
            {busy ? "Saving…" : form.id ? "Save changes" : "Create cake"}
          </button>
          {form.id && form.slug && (
            <a href={`/cakes/${form.slug}`} target="_blank" rel="noreferrer" className="mt-3 block text-center text-sm text-berry underline underline-offset-4">
              View on the site
            </a>
          )}
        </Panel>

        <Panel title="Availability">
          <div className="space-y-4">
            <Field label="Status" id="pe-av" error={errors.availability}>
              <select id="pe-av" className="field" value={form.availability} onChange={(e) => set("availability", e.target.value)}>
                {AVAILABILITY.map((a) => (
                  <option key={a} value={a}>{titleCase(a)}</option>
                ))}
              </select>
            </Field>
            <Field label="Stock (optional)" type="number" min={0} value={form.stock ?? ""} onChange={(e) => set("stock", e.target.value)} error={errors.stock} hint="Leave blank for made-to-order cakes." />
            <Field label="Lead time (days)" type="number" min={0} value={form.lead_time_days ?? ""} onChange={(e) => set("lead_time_days", e.target.value)} error={errors.lead_time_days} hint="Earliest date customers can choose." />
          </div>
        </Panel>

        <Panel title="Customisation">
          <div className="space-y-3">
            <Toggle checked={Boolean(form.customization.message)} onChange={(v) => setCustom("message", v)} label="Piped message" />
            {form.customization.message && <Field label="Message length (characters)" type="number" min={5} max={80} value={form.customization.message_max} onChange={(e) => setCustom("message_max", e.target.value)} />}
            <Toggle checked={Boolean(form.customization.candles)} onChange={(v) => setCustom("candles", v)} label="Candles" />
            <Toggle checked={Boolean(form.customization.topper)} onChange={(v) => setCustom("topper", v)} label="Toppers" />
            <Toggle checked={Boolean(form.customization.color_theme)} onChange={(v) => setCustom("color_theme", v)} label="Colour theme requests" />
            <Toggle checked={Boolean(form.customization.notes)} onChange={(v) => setCustom("notes", v)} label="Special instructions" />
            <Toggle checked={Boolean(form.customization.tasting)} onChange={(v) => setCustom("tasting", v)} label="Tasting available" />
          </div>
        </Panel>
      </div>
    </form>
  );
}

export default function ProductEditor() {
  const { id } = useParams();
  const { data, loading, error, reload } = useFetch(id ? `/admin/products/${id}` : null);
  const { data: cats } = useFetch("/admin/categories", { initial: [] });
  const categories = Array.isArray(cats) ? cats : cats?.data || [];

  return (
    <>
      <Link to="/studio/products" className="mb-4 inline-flex items-center gap-1 text-sm text-cocoa-soft hover:text-berry">
        <ArrowLeft size={15} /> All products
      </Link>
      <StudioHeader title={id ? data?.name || "Edit cake" : "New cake"}>{id ? "Changes go live as soon as you save." : "Fill in the essentials — you can add photos and sizes any time."}</StudioHeader>
      {error ? (
        <ErrorState message={error} onRetry={reload} />
      ) : id && (loading || !data) ? (
        <div className="skeleton h-96 rounded-sm" />
      ) : (
        <Editor key={id || "new"} initial={id ? data : null} categories={categories} />
      )}
    </>
  );
}
