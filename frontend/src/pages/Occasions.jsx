import { Link } from "react-router-dom";
import { ArrowUpRight } from "lucide-react";
import { useFetch } from "../hooks/useFetch";
import { useSeo } from "../lib/seo";
import { OCCASIONS } from "../lib/content";
import { Img, PageHeader, Reveal } from "../components/ui";

export default function Occasions() {
  useSeo({ title: "Shop by occasion", description: "Cakes for birthdays, weddings, anniversaries, graduations, christenings and every reason to gather." });
  const { data: categories } = useFetch("/categories", { initial: [] });
  const covers = Object.fromEntries((categories || []).map((c) => [c.slug, c.cover]));

  return (
    <>
      <PageHeader crumbs={[{ label: "Home", to: "/" }, { label: "Occasions" }]} eyebrow="Shop by occasion" title="For every reason to gather.">
        Tell us what you're celebrating and we'll show the cakes made for it.
      </PageHeader>
      <div className="container-page grid gap-x-6 gap-y-14 sm:grid-cols-2 lg:grid-cols-3">
        {OCCASIONS.map((o, i) => (
          <Reveal key={o.value} delay={(i % 3) * 0.07} className={i % 3 === 1 ? "lg:mt-16" : ""}>
            <Link to={`/shop?occasion=${encodeURIComponent(o.value)}`} className="group block">
              <div className={i % 2 ? "arch" : "overflow-hidden rounded-xs"}>
                {covers[o.category] ? (
                  <Img src={covers[o.category].url} alt="" ratio="4 / 5" width={800} sizes="(min-width: 1024px) 30vw, (min-width: 640px) 50vw, 100vw" imgClassName="transition-transform duration-1000 group-hover:scale-105" />
                ) : (
                  <div className="skeleton aspect-[4/5]" />
                )}
              </div>
              <div className="mt-5 flex items-start justify-between gap-4">
                <div>
                  <p className="font-display text-sm text-berry">{String(i + 1).padStart(2, "0")}</p>
                  <h2 className="font-display text-3xl group-hover:text-berry">{o.label}</h2>
                  <p className="mt-1 text-cocoa-soft">{o.note}</p>
                </div>
                <ArrowUpRight className="mt-6 shrink-0 transition-transform group-hover:translate-x-1 group-hover:-translate-y-1" />
              </div>
            </Link>
          </Reveal>
        ))}
      </div>
    </>
  );
}
