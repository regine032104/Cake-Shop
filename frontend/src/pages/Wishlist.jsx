import { Link } from "react-router-dom";
import { Heart } from "lucide-react";
import { useFetch } from "../hooks/useFetch";
import { useShop } from "../context/ShopContext";
import { useAuth } from "../context/AuthContext";
import { useSeo } from "../lib/seo";
import { EmptyState, PageHeader } from "../components/ui";
import { ProductGrid } from "../components/shop/ProductCard";

export default function Wishlist() {
  useSeo({ title: "Wishlist", noindex: true });
  const { wishlist } = useShop();
  const { user } = useAuth();
  const ids = wishlist.join(",");
  const { data, loading } = useFetch(ids ? "/products" : null, { params: { ids, per_page: 60 } });
  // Keep the order the cakes were saved in, and hide any that were just removed.
  const products = (data?.data || []).filter((p) => wishlist.includes(p.id)).sort((a, b) => wishlist.indexOf(b.id) - wishlist.indexOf(a.id));

  return (
    <>
      <PageHeader crumbs={[{ label: "Home", to: "/" }, { label: "Wishlist" }]} eyebrow="Saved for later" title="Your wishlist">
        {user ? "Saved to your account, on every device." : (
          <>
            Saved in this browser.{" "}
            <Link to="/login" state={{ from: "/wishlist" }} className="link-underline text-berry">
              Sign in
            </Link>{" "}
            to keep it on every device.
          </>
        )}
      </PageHeader>
      <div className="container-page">
        {!wishlist.length ? (
          <EmptyState
            art={<Heart size={56} strokeWidth={1} className="mb-6 text-rose" />}
            title="Nothing saved yet"
            action={
              <Link to="/shop" className="btn btn-primary">
                Explore the Collection
              </Link>
            }
          >
            Tap the heart on any cake to keep it here while you plan.
          </EmptyState>
        ) : (
          <ProductGrid products={products} loading={loading} count={Math.min(8, wishlist.length)} />
        )}
      </div>
    </>
  );
}
