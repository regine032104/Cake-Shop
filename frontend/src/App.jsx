import { lazy, Suspense, useEffect } from "react";
import { Navigate, Route, Routes, useLocation } from "react-router-dom";
import { useAuth } from "./context/AuthContext";
import SiteLayout from "./components/layout/SiteLayout";
import { LoadingScreen } from "./components/brand/Brand";

const Home = lazy(() => import("./pages/Home"));
const Shop = lazy(() => import("./pages/Shop"));
const ProductDetail = lazy(() => import("./pages/ProductDetail"));
const Builder = lazy(() => import("./pages/Builder"));
const Quiz = lazy(() => import("./pages/Quiz"));
const Flavors = lazy(() => import("./pages/Flavors"));
const SizeGuide = lazy(() => import("./pages/SizeGuide"));
const Gift = lazy(() => import("./pages/Gift"));
const Occasions = lazy(() => import("./pages/Occasions"));
const Collections = lazy(() => import("./pages/Collections"));
const Wishlist = lazy(() => import("./pages/Wishlist"));
const Cart = lazy(() => import("./pages/Cart"));
const Checkout = lazy(() => import("./pages/Checkout"));
const OrderConfirmation = lazy(() => import("./pages/OrderConfirmation"));
const Track = lazy(() => import("./pages/Track"));
const Login = lazy(() => import("./pages/account/Login"));
const Register = lazy(() => import("./pages/account/Register"));
const ForgotPassword = lazy(() => import("./pages/account/ForgotPassword"));
const ResetPassword = lazy(() => import("./pages/account/ResetPassword"));
const Account = lazy(() => import("./pages/account/Account"));
const About = lazy(() => import("./pages/info/About"));
const Contact = lazy(() => import("./pages/info/Contact"));
const Faq = lazy(() => import("./pages/info/Faq"));
const Delivery = lazy(() => import("./pages/info/Delivery"));
const Legal = lazy(() => import("./pages/info/Legal"));
const NotFound = lazy(() => import("./pages/info/NotFound"));
const Studio = lazy(() => import("./pages/studio/Studio"));

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" });
  }, [pathname]);
  return null;
}

function RequireAuth({ children }) {
  const { user, ready } = useAuth();
  const location = useLocation();
  if (!ready) return <LoadingScreen label="Checking your account…" />;
  if (!user) return <Navigate to="/login" replace state={{ from: location.pathname + location.search }} />;
  return children;
}

function RequireAdmin({ children }) {
  const { user, ready, isAdmin } = useAuth();
  const location = useLocation();
  if (!ready) return <LoadingScreen label="Opening the studio…" />;
  if (!user) return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  if (!isAdmin) return <Navigate to="/account" replace />;
  return children;
}

export default function App() {
  return (
    <>
      <ScrollToTop />
      <Suspense fallback={<LoadingScreen />}>
        <Routes>
          <Route
            path="/studio/*"
            element={
              <RequireAdmin>
                <Studio />
              </RequireAdmin>
            }
          />
          <Route element={<SiteLayout />}>
            <Route index element={<Home />} />
            <Route path="shop" element={<Shop />} />
            <Route path="shop/:category" element={<Shop />} />
            <Route path="cakes/:slug" element={<ProductDetail />} />
            <Route path="occasions" element={<Occasions />} />
            <Route path="collections" element={<Collections />} />
            <Route path="design-your-cake" element={<Builder />} />
            <Route path="find-your-cake" element={<Quiz />} />
            <Route path="flavors" element={<Flavors />} />
            <Route path="size-guide" element={<SizeGuide />} />
            <Route path="gift-a-cake" element={<Gift />} />
            <Route path="wishlist" element={<Wishlist />} />
            <Route path="cart" element={<Cart />} />
            <Route path="checkout" element={<Checkout />} />
            <Route path="order/:number" element={<OrderConfirmation />} />
            <Route path="track" element={<Track />} />
            <Route path="login" element={<Login />} />
            <Route path="register" element={<Register />} />
            <Route path="forgot-password" element={<ForgotPassword />} />
            <Route path="reset-password" element={<ResetPassword />} />
            <Route
              path="account/*"
              element={
                <RequireAuth>
                  <Account />
                </RequireAuth>
              }
            />
            <Route path="about" element={<About />} />
            <Route path="contact" element={<Contact />} />
            <Route path="faq" element={<Faq />} />
            <Route path="delivery" element={<Delivery />} />
            <Route path="privacy" element={<Legal doc="privacy" />} />
            <Route path="terms" element={<Legal doc="terms" />} />
            <Route path="*" element={<NotFound />} />
          </Route>
        </Routes>
      </Suspense>
    </>
  );
}
