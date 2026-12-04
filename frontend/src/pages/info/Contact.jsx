import { useState } from "react";
import { Clock, Mail, MapPin, Phone } from "lucide-react";
import api, { errorMessage, fieldErrors } from "../../lib/api";
import { useShop } from "../../context/ShopContext";
import { useAuth } from "../../context/AuthContext";
import { useSeo } from "../../lib/seo";
import { Field, PageHeader, SuccessSeal } from "../../components/ui";

export default function Contact() {
  useSeo({ title: "Contact", description: "Questions about an order, a custom design or a big event? Message the Whisk & Reverie studio." });
  const { settings } = useShop();
  const { user } = useAuth();
  const b = settings?.business || {};
  const [form, setForm] = useState({ name: user ? `${user.first_name} ${user.last_name}` : "", email: user?.email || "", subject: "", message: "" });
  const [errors, setErrors] = useState({});
  const [done, setDone] = useState(null);
  const [busy, setBusy] = useState(false);
  const [formError, setFormError] = useState(null);
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setErrors({});
    setFormError(null);
    try {
      const { data } = await api.post("/contact", form);
      setDone(data.message);
    } catch (err) {
      setErrors(fieldErrors(err));
      setFormError(errorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <PageHeader crumbs={[{ label: "Home", to: "/" }, { label: "Contact" }]} eyebrow="Contact" title="Let's talk cake.">
        Orders, custom designs, tastings for weddings, or a question about allergens — we reply within one business day.
      </PageHeader>
      <div className="container-page grid gap-12 grid-cols-1 lg:grid-cols-12">
        <div className="lg:col-span-7">
          {done ? (
            <div role="status" className="rounded-sm bg-paper p-10 text-center">
              <div className="flex justify-center">
                <SuccessSeal />
              </div>
              <p className="mt-5 font-display text-2xl">Message received</p>
              <p className="mt-2 text-cocoa-soft">{done}</p>
            </div>
          ) : (
            <form onSubmit={submit} className="grid gap-4 sm:grid-cols-2" noValidate>
              <Field label="Name" required value={form.name} onChange={set("name")} error={errors.name} autoComplete="name" />
              <Field label="Email" type="email" required value={form.email} onChange={set("email")} error={errors.email} autoComplete="email" />
              <Field className="sm:col-span-2" label="Subject" value={form.subject} onChange={set("subject")} error={errors.subject} placeholder="Wedding tasting, order WR-…" />
              <Field className="sm:col-span-2" label="Message" as="textarea" rows={7} required minLength={10} value={form.message} onChange={set("message")} error={errors.message} />
              {formError && !Object.keys(errors).length && (
                <p role="alert" className="field-error sm:col-span-2">
                  {formError}
                </p>
              )}
              <div className="sm:col-span-2">
                <button className="btn btn-primary" disabled={busy}>
                  {busy ? "Sending…" : "Send message"}
                </button>
              </div>
            </form>
          )}
        </div>
        <aside className="space-y-6 lg:col-span-4 lg:col-start-9">
          {[
            [MapPin, "Studio", b.address],
            [Clock, "Hours", b.hours],
            [Phone, "Phone", b.phone],
            [Mail, "Email", b.email],
          ].map(([Icon, label, value]) =>
            value ? (
              <div key={label} className="flex gap-4 border-b hairline pb-5">
                <Icon size={20} className="mt-1 shrink-0 text-berry" />
                <div>
                  <p className="eyebrow text-[0.65rem]">{label}</p>
                  {label === "Email" ? (
                    <a href={`mailto:${value}`} className="link-underline mt-1 block">
                      {value}
                    </a>
                  ) : (
                    <p className="mt-1">{value}</p>
                  )}
                </div>
              </div>
            ) : null,
          )}
          <p className="text-sm text-cocoa-soft">Delivering to {b.delivery_areas}.</p>
        </aside>
      </div>
    </>
  );
}
