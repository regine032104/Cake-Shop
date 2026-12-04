import { useEffect } from "react";
import { Link, useLocation } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { useFetch } from "../../hooks/useFetch";
import { useShop } from "../../context/ShopContext";
import { useSeo } from "../../lib/seo";
import { BRAND_IMAGES, PROCESS } from "../../lib/content";
import { Img, Reveal } from "../../components/ui";
import { Ornament, Seal, WhiskArt } from "../../components/brand/Brand";

const VALUES = [
  ["Real ingredients", "Butter, cream, eggs and seasonal Philippine fruit. No shortcuts in the sponge, no shortening in the frosting."],
  ["Baked to order", "We never bake ahead and freeze. Your cake is made two to three days before your date, in a batch of a few."],
  ["Finished by hand", "Every shell, swag and rosette is piped by one of our bakers. No two cakes look exactly alike — that's the point."],
  ["Honest pricing", "The price you see is calculated from what goes into your cake. Delivery fees and vouchers are clear before you pay."],
];

export default function About() {
  useSeo({ title: "Our story", description: "Whisk & Reverie is a small artisan cake studio in Metro Manila baking hand-finished celebration cakes to order." });
  const { settings } = useShop();
  const { hash } = useLocation();
  const { data: credits } = useFetch("/credits", { initial: [] });

  useEffect(() => {
    if (hash === "#credits") setTimeout(() => document.getElementById("credits")?.scrollIntoView({ behavior: "smooth" }), 400);
  }, [hash, credits]);

  const brandCredits = Object.values(BRAND_IMAGES).map((i) => ({ label: i.alt, credit: `Photo by @${i.handle} on Unsplash`, url: `https://unsplash.com/@${i.handle}` }));

  return (
    <>
      <section className="container-page grid items-end gap-10 pt-10 pb-16 md:pt-16 grid-cols-1 lg:grid-cols-12">
        <div className="lg:col-span-6">
          <p className="eyebrow">Our story</p>
          <h1 className="display-xl mt-5">
            A small studio with a very <em className="text-berry italic">particular</em> whisk.
          </h1>
        </div>
        <p className="lede lg:col-span-5 lg:col-start-8">{settings?.content?.about_body}</p>
      </section>

      <section className="container-page grid gap-4 grid-cols-1 md:grid-cols-12">
        <Reveal className="md:col-span-7">
          <Img src={BRAND_IMAGES.archive.url} alt={BRAND_IMAGES.archive.alt} ratio="16 / 11" width={1300} sizes="(min-width: 768px) 58vw, 100vw" className="rounded-xs grayscale" priority />
        </Reveal>
        <Reveal delay={0.1} className="md:col-span-5">
          <Img src={BRAND_IMAGES.baker.url} alt={BRAND_IMAGES.baker.alt} ratio="4 / 5" width={900} sizes="(min-width: 768px) 40vw, 100vw" className="arch" />
        </Reveal>
      </section>

      <section className="container-page grid gap-12 py-20 md:py-28 grid-cols-1 lg:grid-cols-12">
        <div className="lg:col-span-4">
          <WhiskArt className="h-40 w-20" />
          <h2 className="display-lg mt-6">What we hold ourselves to.</h2>
        </div>
        <dl className="grid gap-x-10 gap-y-10 sm:grid-cols-2 lg:col-span-8">
          {VALUES.map(([t, b], i) => (
            <Reveal key={t} delay={(i % 2) * 0.08}>
              <dt className="flex items-center gap-3 font-display text-2xl">
                <span className="text-sm text-berry">0{i + 1}</span> {t}
              </dt>
              <dd className="mt-3 text-cocoa-soft">{b}</dd>
            </Reveal>
          ))}
        </dl>
      </section>

      <section className="bg-berry py-20 text-cream md:py-24">
        <div className="container-page">
          <p className="eyebrow text-gold">How an order comes to life</p>
          <ol className="mt-10 grid gap-8 md:grid-cols-4">
            {PROCESS.map((p) => (
              <li key={p.n} className="border-t border-cream/20 pt-5">
                <span className="font-display text-4xl text-rose">{p.n}</span>
                <p className="mt-3 font-display text-2xl text-cream">{p.title}</p>
                <p className="mt-2 text-cream/75">{p.body}</p>
              </li>
            ))}
          </ol>
          <div className="mt-14 flex flex-col gap-3 sm:flex-row">
            <Link to="/shop" className="btn btn-light">
              Explore the Collection <ArrowRight size={16} />
            </Link>
            <Link to="/contact" className="btn border border-cream/40 text-cream hover:bg-cream hover:text-berry">
              Say hello
            </Link>
          </div>
        </div>
      </section>

      <section id="credits" className="container-page scroll-mt-28 py-20" aria-labelledby="credits-h">
        <div className="grid gap-10 grid-cols-1 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <Seal size={40} />
            <h2 id="credits-h" className="display-md mt-5">
              Photo credits
            </h2>
            <p className="mt-4 text-sm text-cocoa-soft">
              Catalogue and editorial photographs are by independent photographers, used under the{" "}
              <a href="https://unsplash.com/license" target="_blank" rel="noreferrer noopener" className="link-underline text-berry">
                Unsplash License
              </a>
              . They show the style of each cake; your cake is baked and finished by hand to order, so it will differ. The logo, seal, illustrations and cake previews are original Whisk &amp; Reverie artwork.
            </p>
            <Ornament className="mt-6" />
          </div>
          <div className="text-sm lg:col-span-8">
            <h3 className="eyebrow mb-3">Editorial</h3>
            <ul className="mb-8 grid gap-x-8 gap-y-1.5 sm:grid-cols-2">
              {brandCredits.map((c) => (
                <li key={c.label}>
                  <span className="text-cocoa-soft">{c.label} — </span>
                  <a href={`${c.url}?utm_source=whisk_and_reverie&utm_medium=referral`} target="_blank" rel="noreferrer noopener" className="link-underline">
                    {c.credit}
                  </a>
                </li>
              ))}
            </ul>
            <h3 className="eyebrow mb-3">Catalogue</h3>
            <ul className="grid gap-x-8 gap-y-1.5 sm:grid-cols-2">
              {(credits || []).map((c, i) => (
                <li key={`${c.slug}-${i}`}>
                  <Link to={`/cakes/${c.slug}`} className="text-cocoa-soft hover:text-berry">
                    {c.product}
                  </Link>{" "}
                  —{" "}
                  {c.credit_url ? (
                    <a href={`${c.credit_url}?utm_source=whisk_and_reverie&utm_medium=referral`} target="_blank" rel="noreferrer noopener" className="link-underline">
                      {c.credit}
                    </a>
                  ) : (
                    c.credit
                  )}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>
    </>
  );
}
