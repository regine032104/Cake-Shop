import { Link } from "react-router-dom";
import { Store, Truck, Clock, Snowflake } from "lucide-react";
import { useShop } from "../../context/ShopContext";
import { useSeo } from "../../lib/seo";
import { formatPeso } from "../../lib/format";
import { PageHeader } from "../../components/ui";

export default function Delivery() {
  useSeo({ title: "Delivery & pickup", description: "Delivery areas, fees, time slots and pickup details for Whisk & Reverie cakes." });
  const { settings } = useShop();
  const b = settings?.business || {};
  return (
    <>
      <PageHeader crumbs={[{ label: "Home", to: "/" }, { label: "Delivery & pickup" }]} eyebrow="Delivery & pickup" title="From our oven to your table.">
        Every cake travels chilled, boxed and braced. Choose delivery or pickup at checkout.
      </PageHeader>
      <div className="container-page">
        <div className="grid gap-6 md:grid-cols-2">
          <div className="rounded-sm bg-paper p-8">
            <Truck className="text-berry" size={28} strokeWidth={1.5} />
            <h2 className="mt-5 font-display text-3xl">Delivery</h2>
            <ul className="mt-4 space-y-2 text-cocoa-soft">
              <li>Areas: {b.delivery_areas}</li>
              <li>Flat fee: {formatPeso(b.delivery_fee)}</li>
              <li>Free on orders of {formatPeso(b.free_delivery_threshold)} or more</li>
              <li>Someone should be home to receive the cake — we'll call on arrival.</li>
            </ul>
          </div>
          <div className="rounded-sm bg-rose-soft/60 p-8">
            <Store className="text-berry" size={28} strokeWidth={1.5} />
            <h2 className="mt-5 font-display text-3xl">Pickup</h2>
            <ul className="mt-4 space-y-2 text-cocoa-soft">
              <li>Free, by appointment in your chosen time slot</li>
              <li>{b.address}</li>
              <li>Bring your order number; we'll help you load it level in your car.</li>
            </ul>
          </div>
        </div>
        <div className="mt-12 grid gap-10 md:grid-cols-2">
          <section>
            <h2 className="flex items-center gap-3 font-display text-2xl">
              <Clock size={20} className="text-berry" /> Time slots
            </h2>
            <ul className="mt-4 divide-y hairline border-y hairline">
              {(settings?.time_slots || []).map((s) => (
                <li key={s} className="py-3">
                  {s}
                </li>
              ))}
            </ul>
            <p className="mt-3 text-sm text-cocoa-soft">Hours: {b.hours}. Most cakes need 2 days' notice; custom designs need 3 or more.</p>
          </section>
          <section>
            <h2 className="flex items-center gap-3 font-display text-2xl">
              <Snowflake size={20} className="text-berry" /> Caring for your cake
            </h2>
            <ul className="mt-4 list-inside list-disc space-y-2 text-cocoa-soft">
              <li>Carry the box flat, from the base — never by the sides.</li>
              <li>Refrigerate as soon as possible; keep away from sun and car dashboards.</li>
              <li>Rest at room temperature 20–30 minutes before slicing.</li>
              <li>Remove toppers, dowels and non-edible decorations before serving.</li>
            </ul>
          </section>
        </div>
        <p className="mt-12 text-sm text-cocoa-soft">
          Something went wrong with a delivery?{" "}
          <Link to="/contact" className="link-underline text-berry">
            Tell us within 24 hours
          </Link>{" "}
          with a photo and we'll make it right.
        </p>
      </div>
    </>
  );
}
