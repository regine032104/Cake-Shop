import { Suspense, useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { Link, NavLink, Outlet, useLocation, useNavigate } from "react-router-dom";
import { AnimatePresence, motion } from "motion/react";
import { Heart, Home, Menu, Search, ShoppingBag, Sparkles, Store, User, X, ArrowRight, Instagram, Facebook, Phone, Mail, MapPin, Clock, LogOut } from "lucide-react";
import { useShop } from "../../context/ShopContext";
import { useAuth } from "../../context/AuthContext";
import { Logo, LoadingScreen, ScallopEdge, Seal } from "../brand/Brand";
import CartDrawer from "./CartDrawer";
import SearchOverlay from "./SearchOverlay";

const SHOP_LINKS = [
  { to: "/shop/birthday", label: "Birthday" },
  { to: "/shop/wedding", label: "Wedding" },
  { to: "/shop/bento", label: "Bento" },
  { to: "/shop/vintage", label: "Vintage" },
  { to: "/shop/korean-minimalist", label: "Korean Minimalist" },
  { to: "/shop/floral", label: "Floral" },
  { to: "/shop/chocolate", label: "Chocolate" },
  { to: "/shop/fruit", label: "Fruit" },
  { to: "/shop/cheesecake", label: "Cheesecakes" },
  { to: "/shop/cupcakes", label: "Cupcakes & Mini" },
  { to: "/shop/kids", label: "Kids" },
  { to: "/shop/seasonal", label: "Seasonal" },
];

const STUDIO_LINKS = [
  { to: "/design-your-cake", label: "Design Your Dream Cake", note: "Build it layer by layer" },
  { to: "/find-your-cake", label: "Find Your Perfect Cake", note: "A two-minute quiz" },
  { to: "/flavors", label: "Flavor Discovery", note: "Taste notes & pairings" },
  { to: "/size-guide", label: "Size & Serving Guide", note: "How much cake you need" },
  { to: "/gift-a-cake", label: "Gift a Cake", note: "Send it with a card" },
];

function AnnouncementBar() {
  const { settings } = useShop();
  const text = settings?.content?.announcement;
  if (!text) return null;
  return (
    <div className="bg-berry text-cream">
      <div className="container-page flex min-h-9 items-center justify-center gap-3 py-1.5 text-center text-[0.78rem] tracking-wide">
        <Seal size={14} tone="cream" />
        <p>{text}</p>
      </div>
    </div>
  );
}

function Header({ onSearch }) {
  const { cartCount, setCartOpen, wishlist } = useShop();
  const { user, isAdmin, logout } = useAuth();
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [mega, setMega] = useState(null);
  const location = useLocation();
  const navigate = useNavigate();
  const signOut = async () => {
    setMenuOpen(false);
    await logout();
    navigate("/");
  };

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const routeKey = location.pathname + location.search;
  const [lastRoute, setLastRoute] = useState(routeKey);
  if (lastRoute !== routeKey) {
    setLastRoute(routeKey);
    setMenuOpen(false);
    setMega(null);
  }

  useEffect(() => {
    document.body.style.overflow = menuOpen ? "hidden" : "";
  }, [menuOpen]);

  const navCls = ({ isActive }) => `relative py-2 text-[0.86rem] font-medium tracking-wide transition-colors hover:text-berry ${isActive ? "text-berry" : "text-cocoa"}`;

  return (
    <header className={`sticky top-0 z-50 bg-cream/95 backdrop-blur-md transition-shadow duration-300 ${scrolled ? "shadow-[0_1px_0_rgb(73_51_44/.12)]" : ""}`} onMouseLeave={() => setMega(null)}>
      <div className="container-page grid h-[68px] grid-cols-[1fr_auto_1fr] items-center gap-4 md:h-20">
        {/* left */}
        <div className="flex items-center gap-7">
          <button className="-ml-2 grid h-11 w-11 place-items-center lg:hidden" onClick={() => setMenuOpen(true)} aria-label="Open menu" aria-expanded={menuOpen}>
            <Menu size={22} />
          </button>
          <nav className="hidden items-center gap-7 lg:flex" aria-label="Primary">
            <NavLink to="/shop" className={navCls} onMouseEnter={() => setMega("shop")} onFocus={() => setMega("shop")}>
              Shop
            </NavLink>
            <NavLink to="/occasions" className={navCls} onMouseEnter={() => setMega(null)}>
              Occasions
            </NavLink>
            <NavLink to="/collections" className={navCls} onMouseEnter={() => setMega(null)}>
              Collections
            </NavLink>
            <NavLink to="/design-your-cake" className={navCls} onMouseEnter={() => setMega("studio")} onFocus={() => setMega("studio")}>
              Design Studio
            </NavLink>
          </nav>
        </div>

        {/* centre */}
        <Link to="/" aria-label="Whisk & Reverie — home" className="justify-self-center">
          <span className="hidden sm:block">
            <Logo />
          </span>
          <span className="sm:hidden">
            <Logo compact />
          </span>
        </Link>

        {/* right */}
        <div className="flex items-center justify-end gap-0.5 sm:gap-1.5">
          <NavLink to="/about" className={`${navCls({ isActive: location.pathname === "/about" })} mr-4 hidden xl:block`}>
            Our Story
          </NavLink>
          <button onClick={onSearch} className="grid h-11 w-11 place-items-center rounded-full hover:bg-paper" aria-label="Search cakes">
            <Search size={20} />
          </button>
          <Link to={user ? (isAdmin ? "/studio" : "/account") : "/login"} className="hidden h-11 w-11 place-items-center rounded-full hover:bg-paper md:grid" aria-label={user ? "Your account" : "Sign in"}>
            <User size={20} />
          </Link>
          <Link to="/wishlist" className="relative hidden h-11 w-11 place-items-center rounded-full hover:bg-paper sm:grid" aria-label={`Wishlist, ${wishlist.length} saved`}>
            <Heart size={20} />
            {wishlist.length > 0 && <span className="absolute top-2 right-2 h-2 w-2 rounded-full bg-rose ring-2 ring-cream" />}
          </Link>
          <button onClick={() => setCartOpen(true)} className="relative grid h-11 w-11 place-items-center rounded-full hover:bg-paper" aria-label={`Open bag, ${cartCount} ${cartCount === 1 ? "item" : "items"}`}>
            <ShoppingBag size={20} />
            {cartCount > 0 && (
              <span className="absolute top-1 right-0.5 grid h-[18px] min-w-[18px] place-items-center rounded-full bg-berry px-1 text-[0.66rem] font-semibold text-cream tabular-nums">{cartCount}</span>
            )}
          </button>
          {user && (
            <button onClick={signOut} className="ml-1 hidden h-11 items-center gap-2 rounded-full px-3 text-[0.86rem] font-medium tracking-wide hover:bg-paper hover:text-berry md:inline-flex" aria-label="Sign out">
              <LogOut size={18} />
              <span className="hidden lg:inline">Sign out</span>
            </button>
          )}
        </div>
      </div>

      {/* mega menus */}
      <AnimatePresence>
        {mega && (
          <motion.div
            key={mega}
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.22 }}
            className="absolute inset-x-0 top-full hidden border-t hairline bg-cream shadow-[0_30px_50px_-30px_rgb(73_51_44/.35)] lg:block"
          >
            <div className="container-page grid grid-cols-12 gap-10 py-10">
              {mega === "shop" ? (
                <>
                  <div className="col-span-3">
                    <p className="eyebrow mb-4">The Shop</p>
                    <p className="font-display text-3xl leading-tight">Every cake is baked to order, never stored.</p>
                    <Link to="/shop" className="btn btn-outline btn-sm mt-6">
                      Explore the Collection <ArrowRight size={15} />
                    </Link>
                  </div>
                  <ul className="col-span-6 grid grid-cols-3 gap-x-8 gap-y-3">
                    {SHOP_LINKS.map((l) => (
                      <li key={l.to}>
                        <Link to={l.to} className="link-underline text-[0.95rem] hover:text-berry">
                          {l.label}
                        </Link>
                      </li>
                    ))}
                  </ul>
                  <div className="col-span-3 border-l hairline pl-8">
                    <p className="eyebrow mb-4">Shortcuts</p>
                    <ul className="space-y-3 text-[0.95rem]">
                      <li><Link to="/collections" className="link-underline hover:text-berry">Signature collection</Link></li>
                      <li><Link to="/shop?collection=bestsellers" className="link-underline hover:text-berry">Best-sellers</Link></li>
                      <li><Link to="/shop?collection=seasonal" className="link-underline hover:text-berry">Seasonal & limited</Link></li>
                      <li><Link to="/occasions" className="link-underline hover:text-berry">Shop by occasion</Link></li>
                    </ul>
                  </div>
                </>
              ) : (
                <>
                  <div className="col-span-4">
                    <p className="eyebrow mb-4">Design Studio</p>
                    <p className="font-display text-3xl leading-tight">Tools for planning the cake you have been imagining.</p>
                  </div>
                  <ul className="col-span-8 grid grid-cols-2 gap-x-10 gap-y-5">
                    {STUDIO_LINKS.map((l) => (
                      <li key={l.to}>
                        <Link to={l.to} className="group block">
                          <span className="font-display text-xl group-hover:text-berry">{l.label}</span>
                          <span className="mt-0.5 block text-sm text-cocoa-soft">{l.note}</span>
                        </Link>
                      </li>
                    ))}
                  </ul>
                </>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* mobile drawer — portalled to <body>: the header's backdrop-filter would otherwise trap this fixed layer inside the 68px bar */}
      {createPortal(
      <AnimatePresence>
        {menuOpen && (
          <motion.div className="fixed inset-0 z-[70] lg:hidden" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <div className="absolute inset-0 bg-cocoa/40" onClick={() => setMenuOpen(false)} />
            <motion.nav
              aria-label="Mobile"
              className="absolute inset-y-0 left-0 flex w-[88%] max-w-sm flex-col overflow-y-auto bg-cream"
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
            >
              <div className="flex h-[68px] items-center justify-between border-b hairline px-5">
                <Logo compact />
                <button className="grid h-11 w-11 place-items-center" onClick={() => setMenuOpen(false)} aria-label="Close menu">
                  <X size={22} />
                </button>
              </div>
              <div className="flex-1 px-5 py-6">
                <ul className="space-y-1 font-display text-[1.7rem]">
                  {[
                    ["/shop", "Shop all cakes"],
                    ["/occasions", "Occasions"],
                    ["/collections", "Collections"],
                    ["/design-your-cake", "Design your cake"],
                    ["/find-your-cake", "Cake quiz"],
                    ["/gift-a-cake", "Gift a cake"],
                  ].map(([to, label]) => (
                    <li key={to}>
                      <Link to={to} className="block py-1.5">
                        {label}
                      </Link>
                    </li>
                  ))}
                </ul>
                <p className="eyebrow mt-8 mb-3">Categories</p>
                <div className="flex flex-wrap gap-2">
                  {SHOP_LINKS.map((l) => (
                    <Link key={l.to} to={l.to} className="chip">
                      {l.label}
                    </Link>
                  ))}
                </div>
                <ul className="mt-8 space-y-3 border-t hairline pt-6 text-[0.95rem]">
                  <li><Link to="/flavors">Flavor discovery</Link></li>
                  <li><Link to="/size-guide">Size guide</Link></li>
                  <li><Link to="/track">Track an order</Link></li>
                  <li><Link to="/about">Our story</Link></li>
                  <li><Link to="/faq">FAQ</Link></li>
                  <li><Link to="/contact">Contact</Link></li>
                </ul>
              </div>
              <div className="border-t hairline p-5">
                <Link to={user ? (isAdmin ? "/studio" : "/account") : "/login"} className="btn btn-dark w-full">
                  {user ? (isAdmin ? "Open admin studio" : `Hello, ${user.first_name}`) : "Sign in or create account"}
                </Link>
                {user && (
                  <button onClick={signOut} className="btn btn-outline mt-3 w-full">
                    <LogOut size={16} /> Sign out
                  </button>
                )}
              </div>
            </motion.nav>
          </motion.div>
        )}
      </AnimatePresence>,
        document.body,
      )}
    </header>
  );
}

function Footer() {
  const { settings } = useShop();
  const b = settings?.business || {};
  const year = new Date().getFullYear();
  return (
    <footer className="relative mt-24 bg-cocoa text-cream/85">
      <ScallopEdge className="absolute -top-3 text-cocoa" color="#49332C" flip />
      <div className="container-page grid gap-12 pt-20 pb-12 grid-cols-1 md:grid-cols-12">
        <div className="md:col-span-3">
          <Logo light />
          <p className="mt-6 max-w-xs font-display text-2xl leading-snug text-cream">Sweet moments, beautifully crafted.</p>
          <p className="mt-4 max-w-sm text-sm leading-relaxed text-cream/70">
            An artisan cake studio baking to order in small batches. Every cake is finished by hand, two to three days before your celebration.
          </p>
        </div>
        <FooterCol title="Shop" links={[["/shop", "All cakes"], ["/collections", "Collections"], ["/occasions", "Occasions"], ["/shop?collection=bestsellers", "Best-sellers"], ["/shop/seasonal", "Seasonal & limited"], ["/wishlist", "Wishlist"]]} />
        <FooterCol title="Studio" links={[["/design-your-cake", "Design your cake"], ["/find-your-cake", "Cake quiz"], ["/flavors", "Flavor discovery"], ["/size-guide", "Size guide"], ["/gift-a-cake", "Gift a cake"]]} />
        <FooterCol title="Help" links={[["/track", "Track an order"], ["/delivery", "Delivery & pickup"], ["/faq", "FAQ"], ["/contact", "Contact us"], ["/privacy", "Privacy"], ["/terms", "Terms"]]} />
        <div className="md:col-span-3">
          <p className="eyebrow mb-4 text-gold">Visit &amp; contact</p>
          <address className="space-y-3 text-sm not-italic text-cream/75">
            {b.address && <ContactLine icon={MapPin}>{b.address}</ContactLine>}
            {b.hours && <ContactLine icon={Clock}>{b.hours}</ContactLine>}
            {b.phone && (
              <ContactLine icon={Phone}>
                <a className="link-underline hover:text-cream" href={`tel:${b.phone.replace(/[^\d+]/g, "")}`}>
                  {b.phone}
                </a>
              </ContactLine>
            )}
            {b.email && (
              <ContactLine icon={Mail}>
                <a className="link-underline break-all hover:text-cream" href={`mailto:${b.email}`}>
                  {b.email}
                </a>
              </ContactLine>
            )}
            {b.facebook && (
              <ContactLine icon={Facebook}>
                <a className="link-underline hover:text-cream" href={b.facebook} target="_blank" rel="noreferrer noopener">
                  {socialHandle(b.facebook, "Facebook")}
                </a>
              </ContactLine>
            )}
            {b.instagram && (
              <ContactLine icon={Instagram}>
                <a className="link-underline hover:text-cream" href={b.instagram} target="_blank" rel="noreferrer noopener">
                  {socialHandle(b.instagram, "Instagram")}
                </a>
              </ContactLine>
            )}
          </address>
        </div>
      </div>
      <div className="border-t border-cream/10">
        <div className="container-page flex flex-col gap-3 py-6 pb-24 text-xs text-cream/55 md:flex-row md:items-center md:justify-between md:pb-6">
          <p>© {year} Whisk &amp; Reverie Artisan Cake Studio. Prices in Philippine pesos (₱).</p>
          <p>
            Cash on delivery · GCash · Maya · Bank transfer ·{" "}
            <Link to="/about#credits" className="link-underline">
              Photo credits
            </Link>
          </p>
        </div>
      </div>
    </footer>
  );
}

function ContactLine({ icon: Icon, children }) {
  return (
    <p className="flex items-start gap-2.5">
      <Icon size={15} className="mt-0.5 shrink-0 text-gold" aria-hidden="true" />
      <span className="min-w-0">{children}</span>
    </p>
  );
}

// "https://instagram.com/whiskandreverie" → "@whiskandreverie"; a bare domain falls back to the network's name.
function socialHandle(url, fallback) {
  try {
    const first = new URL(url).pathname.split("/").filter(Boolean)[0];
    return first && first !== "profile.php" ? `@${first.replace(/^@/, "")}` : fallback;
  } catch {
    return fallback;
  }
}

function FooterCol({ title, links }) {
  return (
    <div className="md:col-span-2">
      <p className="eyebrow mb-4 text-gold">{title}</p>
      <ul className="space-y-2.5 text-sm">
        {links.map(([to, label]) => (
          <li key={to}>
            <Link to={to} className="link-underline hover:text-cream">
              {label}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

function MobileBottomNav() {
  const { cartCount, setCartOpen } = useShop();
  const { user, isAdmin } = useAuth();
  const item = "flex flex-1 flex-col items-center justify-center gap-0.5 pt-2 pb-1.5 text-[0.66rem] font-medium tracking-wide";
  const cls = ({ isActive }) => `${item} ${isActive ? "text-berry" : "text-cocoa-soft"}`;
  return (
    <nav aria-label="Quick navigation" className="safe-bottom fixed inset-x-0 bottom-0 z-40 border-t hairline bg-cream/95 backdrop-blur-md md:hidden">
      <div className="flex">
        <NavLink to="/" end className={cls}>
          <Home size={20} />
          Home
        </NavLink>
        <NavLink to="/shop" className={cls}>
          <Store size={20} />
          Shop
        </NavLink>
        <NavLink to="/design-your-cake" className={cls}>
          <span className="-mt-5 grid h-12 w-12 place-items-center rounded-full bg-berry text-cream shadow-lg ring-4 ring-cream">
            <Sparkles size={20} />
          </span>
          Design
        </NavLink>
        <button onClick={() => setCartOpen(true)} className={`${item} relative text-cocoa-soft`}>
          <span className="relative">
            <ShoppingBag size={20} />
            {cartCount > 0 && <span className="absolute -top-1.5 -right-2.5 grid h-4 min-w-4 place-items-center rounded-full bg-berry px-1 text-[0.6rem] text-cream">{cartCount}</span>}
          </span>
          Bag
        </button>
        <NavLink to={user ? (isAdmin ? "/studio" : "/account") : "/login"} className={cls}>
          <User size={20} />
          {user ? "Account" : "Sign in"}
        </NavLink>
      </div>
    </nav>
  );
}

export default function SiteLayout() {
  const [searchOpen, setSearchOpen] = useState(false);
  const location = useLocation();

  useEffect(() => {
    const onKey = (e) => {
      if ((e.key === "/" && !/input|textarea|select/i.test(document.activeElement?.tagName)) || ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k")) {
        e.preventDefault();
        setSearchOpen(true);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  return (
    <div className="flex min-h-screen flex-col">
      <a href="#main" className="sr-only z-[100] bg-berry px-4 py-2 text-cream focus:not-sr-only focus:fixed focus:top-2 focus:left-2">
        Skip to content
      </a>
      <AnnouncementBar />
      <Header onSearch={() => setSearchOpen(true)} />
      <main id="main" className="flex-1">
        <Suspense fallback={<LoadingScreen />}>
          <motion.div key={location.pathname} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.35 }}>
            <Outlet />
          </motion.div>
        </Suspense>
      </main>
      <Footer />
      <MobileBottomNav />
      <CartDrawer />
      <SearchOverlay open={searchOpen} onClose={() => setSearchOpen(false)} />
    </div>
  );
}
