import { Link } from "react-router-dom";
import { useSeo } from "../../lib/seo";
import { FAQS } from "../../lib/content";
import { Accordion, PageHeader } from "../../components/ui";

const MORE = [
  { q: "Do you offer tastings?", a: "For wedding and multi-tier orders we offer a tasting box of four flavours. Message us with your date and we'll schedule one." },
  { q: "Can I change my delivery date after ordering?", a: "Usually, yes — contact us at least 48 hours before your original date and we'll move it if the new date has room in our baking schedule." },
  { q: "Are your reviews real?", a: "While the studio is new, reviews marked 'Sample' illustrate how feedback will appear. Reviews from signed-in customers are read by our team before they're published." },
  { q: "Do you have a physical shop?", a: "We're a baking studio rather than a walk-in café. Pickups are by appointment in the time slot you choose at checkout." },
];

export default function Faq() {
  const all = [...FAQS, ...MORE];
  useSeo({
    title: "FAQ",
    description: "Ordering lead times, delivery areas and fees, payment methods, allergens and storage — answered.",
    jsonLd: { "@context": "https://schema.org", "@type": "FAQPage", mainEntity: all.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })) },
  });
  return (
    <>
      <PageHeader crumbs={[{ label: "Home", to: "/" }, { label: "FAQ" }]} eyebrow="Good to know" title="Frequently asked questions" />
      <div className="container-page grid gap-12 grid-cols-1 lg:grid-cols-12">
        <Accordion className="lg:col-span-8" items={all} defaultOpen={0} />
        <aside className="lg:col-span-3 lg:col-start-10">
          <div className="rounded-sm bg-paper p-6">
            <p className="font-display text-xl">Still wondering?</p>
            <p className="mt-2 text-sm text-cocoa-soft">We're happy to help with anything not covered here.</p>
            <Link to="/contact" className="btn btn-primary btn-sm mt-5">
              Contact us
            </Link>
          </div>
        </aside>
      </div>
    </>
  );
}
