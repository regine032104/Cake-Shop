import { Link } from "react-router-dom";
import { useSeo } from "../../lib/seo";
import { CakeStandArt } from "../../components/brand/Brand";

export default function NotFound() {
  useSeo({ title: "Page not found", noindex: true });
  return (
    <div className="container-page grid min-h-[60vh] place-items-center py-16 text-center">
      <div>
        <div className="relative mx-auto w-48">
          <CakeStandArt className="w-full" />
          <span className="absolute -top-2 -right-6 rotate-12 font-display text-5xl text-rose italic">404</span>
        </div>
        <h1 className="display-md mt-8">This slice has gone missing.</h1>
        <p className="mx-auto mt-3 max-w-md text-cocoa-soft">The page you're looking for may have moved, sold out, or never left the oven.</p>
        <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
          <Link to="/" className="btn btn-primary">
            Back to home
          </Link>
          <Link to="/shop" className="btn btn-outline">
            Explore the Collection
          </Link>
        </div>
      </div>
    </div>
  );
}
