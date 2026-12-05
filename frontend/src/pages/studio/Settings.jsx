import { useState } from "react";
import toast from "react-hot-toast";
import api, { errorMessage, fieldErrors } from "../../lib/api";
import { useFetch } from "../../hooks/useFetch";
import { ErrorState, Field } from "../../components/ui";
import { Panel, StudioHeader, Toggle } from "./kit";

const METHODS = [
  ["cod", "Cash on delivery / pickup"],
  ["gcash", "GCash"],
  ["maya", "Maya"],
  ["bank_transfer", "Bank transfer"],
];

function useSave(group, initial) {
  const [form, setForm] = useState(initial);
  const [errors, setErrors] = useState({});
  const [busy, setBusy] = useState(false);
  const save = async (e) => {
    e.preventDefault();
    setBusy(true);
    setErrors({});
    try {
      const r = await api.put(`/admin/settings/${group}`, form);
      setForm(r.data);
      toast.success("Saved — the site is updated");
    } catch (err) {
      setErrors(fieldErrors(err));
      toast.error(errorMessage(err));
    } finally {
      setBusy(false);
    }
  };
  return { form, setForm, errors, busy, save, set: (k, v) => setForm((f) => ({ ...f, [k]: v })) };
}

function ContentForm({ initial }) {
  const { form, errors, busy, save, set } = useSave("content", initial);
  const f = (name, label, extra = {}) => <Field label={label} value={form[name] || ""} onChange={(e) => set(name, e.target.value)} error={errors[name]} {...extra} />;
  return (
    <form onSubmit={save} className="space-y-6">
      <Panel title="Announcement bar">
        {f("announcement", "Announcement", { hint: "Shown above the navigation on every page. Leave blank to hide it.", maxLength: 200 })}
      </Panel>
      <Panel title="Homepage hero">
        <div className="space-y-4">
          {f("hero_title", "Headline", { required: true, maxLength: 120 })}
          {f("hero_subtitle", "Supporting line", { as: "textarea", rows: 2, maxLength: 300 })}
        </div>
      </Panel>
      <Panel title="About section">
        <div className="space-y-4">
          {f("about_title", "Title", { maxLength: 120 })}
          {f("about_body", "Story", { as: "textarea", rows: 6, maxLength: 2000 })}
        </div>
      </Panel>
      <button className="btn btn-primary" disabled={busy}>{busy ? "Saving…" : "Save content"}</button>
    </form>
  );
}

function BusinessForm({ initial }) {
  const { form, errors, busy, save, set } = useSave("business", initial);
  const f = (name, label, extra = {}) => <Field label={label} value={form[name] ?? ""} onChange={(e) => set(name, e.target.value)} error={errors[name]} {...extra} />;
  return (
    <form onSubmit={save}>
      <Panel title="Business details">
        <div className="grid gap-4 sm:grid-cols-2">
          {f("store_name", "Store name", { required: true })}
          {f("tagline", "Tagline")}
          {f("email", "Contact email", { type: "email", required: true })}
          {f("phone", "Phone")}
          {f("address", "Studio address", { className: "sm:col-span-2" })}
          {f("hours", "Opening hours", { hint: "e.g. Tue–Sun, 9am–6pm" })}
          {f("delivery_areas", "Delivery areas", { hint: "e.g. Metro Manila, Rizal" })}
          {f("delivery_fee", "Delivery fee (₱)", { type: "number", min: 0, step: "any", required: true })}
          {f("free_delivery_threshold", "Free delivery from (₱)", { type: "number", min: 0, step: "any", required: true, hint: "Set to 0 to always charge delivery." })}
          {f("instagram", "Instagram URL", { type: "url", placeholder: "https://instagram.com/…" })}
          {f("facebook", "Facebook URL", { type: "url", placeholder: "https://facebook.com/…" })}
          {f("tiktok", "TikTok URL", { type: "url", placeholder: "https://tiktok.com/@…" })}
        </div>
        <button className="btn btn-primary mt-6" disabled={busy}>{busy ? "Saving…" : "Save business details"}</button>
      </Panel>
    </form>
  );
}

function PaymentsForm({ initial }) {
  const { form, errors, busy, save, setForm } = useSave("payments", initial);
  const setM = (id, k, v) => setForm((f) => ({ ...f, [id]: { ...(f[id] || {}), [k]: v } }));
  return (
    <form onSubmit={save}>
      <Panel title="Payment methods">
        <p className="mb-5 text-sm text-cocoa-soft">
          Payments are verified manually: customers pay using the details below and enter their reference number, and you mark the order as paid after checking your account. No card or e-wallet charge is processed by this site.
        </p>
        <div className="space-y-5">
          {METHODS.map(([id, name]) => {
            const m = form[id] || {};
            const err = (k) => errors[`${id}.${k}`];
            return (
              <fieldset key={id} className="border-t hairline pt-2 pb-1">
                <legend className="pr-3 font-display text-lg">{name}</legend>
                <Toggle checked={Boolean(m.enabled)} onChange={(v) => setM(id, "enabled", v)} label="Offer at checkout" />
                {m.enabled && (
                  <div className="mt-4 grid gap-3 sm:grid-cols-2">
                    <Field label="Label at checkout" value={m.label || ""} onChange={(e) => setM(id, "label", e.target.value)} error={err("label")} />
                    {id !== "cod" && (
                      <>
                        <Field label="Account name" value={m.account_name || ""} onChange={(e) => setM(id, "account_name", e.target.value)} error={err("account_name")} />
                        <Field label={id === "bank_transfer" ? "Account number" : "Mobile number"} value={m.account_number || ""} onChange={(e) => setM(id, "account_number", e.target.value)} error={err("account_number")} />
                        {id === "bank_transfer" && <Field label="Bank" value={m.bank || ""} onChange={(e) => setM(id, "bank", e.target.value)} error={err("bank")} />}
                      </>
                    )}
                    <Field className="sm:col-span-2" label="Instructions" as="textarea" rows={2} value={m.instructions || ""} onChange={(e) => setM(id, "instructions", e.target.value)} error={err("instructions")} />
                  </div>
                )}
              </fieldset>
            );
          })}
        </div>
        <button className="btn btn-primary mt-6" disabled={busy}>{busy ? "Saving…" : "Save payment methods"}</button>
      </Panel>
    </form>
  );
}

export default function Settings({ group }) {
  const { data, error, reload } = useFetch("/admin/settings");
  const [title, intro] = {
    content: ["Website content", "Edit the words customers see on the homepage and across the site."],
    business: ["Business details", "Contact details, social links, opening hours and delivery pricing shown across the store."],
    payments: ["Payment methods", "The ways customers can pay at checkout, and the account details they pay into."],
  }[group];
  return (
    <>
      <StudioHeader title={title}>{intro}</StudioHeader>
      {error ? (
        <ErrorState message={error} onRetry={reload} />
      ) : !data ? (
        <div className="skeleton h-96 rounded-sm" />
      ) : (
        <div className="max-w-4xl">
          {group === "content" && <ContentForm initial={data.content || {}} />}
          {group === "business" && <BusinessForm initial={data.business || {}} />}
          {group === "payments" && <PaymentsForm initial={data.payments || {}} />}
        </div>
      )}
    </>
  );
}
