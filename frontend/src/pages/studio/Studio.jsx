import { lazy, Suspense, useEffect, useRef, useState } from "react";
import { Link, NavLink, Route, Routes, useLocation, useNavigate } from "react-router-dom";
import { AnimatePresence, motion } from "motion/react";
import { BarChart3, Boxes, ChevronDown, CakeSlice, ClipboardList, CreditCard, FolderTree, Gauge, LogOut, Mail, Menu, MessageSquareQuote, Sparkles, Store, Ticket, Users, X, FileText, UserCog } from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { useSeo } from "../../lib/seo";
import { useFetch } from "../../hooks/useFetch";
import { Logo, LoadingScreen } from "../../components/brand/Brand";

const Dashboard = lazy(() => import("./Dashboard"));
const Orders = lazy(() => import("./Orders"));
const OrderDetail = lazy(() => import("./OrderDetail"));
const CustomRequests = lazy(() => import("./CustomRequests"));
const Products = lazy(() => import("./Products"));
const ProductEditor = lazy(() => import("./ProductEditor"));
const Categories = lazy(() => import("./Categories"));
const Inventory = lazy(() => import("./Inventory"));
const Customers = lazy(() => import("./Customers"));
const Vouchers = lazy(() => import("./Vouchers"));
const Reviews = lazy(() => import("./Reviews"));
const Messages = lazy(() => import("./Messages"));
const Reports = lazy(() => import("./Reports"));
const SettingsPage = lazy(() => import("./Settings"));
const AdminAccount = lazy(() => import("./AdminAccount"));

const NAV = [
  ["Overview", [["", "Dashboard", Gauge], ["reports", "Reports", BarChart3]]],
  ["Sales", [["orders", "Orders", ClipboardList, "pending"], ["custom-requests", "Custom requests", Sparkles, "custom_requests_open"], ["customers", "Customers", Users], ["vouchers", "Vouchers", Ticket]]],
  ["Catalogue", [["products", "Products", CakeSlice], ["categories", "Categories", FolderTree], ["inventory", "Inventory", Boxes, "low_stock"]]],
  ["Community", [["reviews", "Reviews", MessageSquareQuote, "reviews_pending"], ["messages", "Messages", Mail]]],
];

/** Studio-wide settings live in the profile menu on desktop (and as the last drawer group on phones). */
const ACCOUNT_NAV = [
  ["account", "Admin account", UserCog],
  ["content", "Website content", FileText],
  ["settings", "Business details", Store],
  ["payments", "Payment methods", CreditCard],
];

const initials = (u) => `${u?.first_name?.[0] || ""}${u?.last_name?.[0] || ""}`.toUpperCase() || "A";

function MenuLink({ to, label, Icon, count, onClick }) {
  return (
    <NavLink
      to={to ? `/studio/${to}` : "/studio"}
      end={!to}
      onClick={onClick}
      className={({ isActive }) => `flex items-center gap-3 rounded-xs px-3 py-2 text-sm transition-colors ${isActive ? "bg-berry text-cream" : "hover:bg-paper"}`}
    >
      <Icon size={16} strokeWidth={1.6} />
      <span className="flex-1">{label}</span>
      {count > 0 && <span className="rounded-full bg-gold px-1.5 text-[0.65rem] font-semibold text-cocoa tabular-nums">{count}</span>}
    </NavLink>
  );
}

const menuMotion = { initial: { opacity: 0, y: -4 }, animate: { opacity: 1, y: 0 }, exit: { opacity: 0, y: -4 }, transition: { duration: 0.15 } };
const menuPanel = "absolute top-full mt-2 rounded-sm border hairline bg-cream p-1.5 text-cocoa shadow-[0_24px_40px_-20px_rgb(73_51_44/.45)]";

function Sidebar({ counts, onNavigate }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  return (
    <div className="flex h-full flex-col bg-cocoa text-cream/85">
      <div className="px-5 pt-6 pb-4">
        <Link to="/" onClick={onNavigate} aria-label="Whisk & Reverie — view store" title="View store">
          <Logo light compact />
        </Link>
        <p className="mt-2 text-[0.6rem] font-semibold tracking-[0.3em] text-gold uppercase">Admin studio</p>
      </div>
      <nav className="flex-1 overflow-y-auto px-3 pb-6 [scrollbar-color:rgb(255_248_240/.22)_transparent] [scrollbar-width:thin]" aria-label="Admin">
        {[...NAV, ["Settings", ACCOUNT_NAV]].map(([group, items]) => (
          <div key={group} className="mt-5">
            <p className="px-3 pb-2 text-[0.62rem] font-semibold tracking-[0.2em] text-cream/45 uppercase">{group}</p>
            {items.map(([to, label, Icon, countKey]) => (
              <NavLink
                key={to}
                to={to ? `/studio/${to}` : "/studio"}
                end={!to}
                onClick={onNavigate}
                className={({ isActive }) => `flex items-center gap-3 rounded-xs px-3 py-2 text-sm transition-colors ${isActive ? "bg-cream/12 text-cream" : "hover:bg-cream/6 hover:text-cream"}`}
              >
                <Icon size={17} strokeWidth={1.6} />
                <span className="flex-1">{label}</span>
                {countKey && counts?.[countKey] > 0 && <span className="rounded-full bg-gold px-1.5 text-[0.65rem] font-semibold text-cocoa tabular-nums">{counts[countKey]}</span>}
              </NavLink>
            ))}
          </div>
        ))}
      </nav>
      <div className="border-t border-cream/10 p-4 text-sm">
        <p className="truncate text-cream">{user?.first_name} {user?.last_name}</p>
        <p className="truncate text-xs text-cream/55">{user?.email}</p>
        <div className="mt-3 flex gap-2">
          <button
            onClick={async () => {
              await logout();
              navigate("/");
            }}
            className="inline-flex items-center gap-1.5 rounded-xs border border-cream/20 px-2.5 py-1.5 text-xs hover:bg-cream/10"
          >
            <LogOut size={13} /> Sign out
          </button>
        </div>
      </div>
    </div>
  );
}

/** Desktop: the studio sections as a top bar; each group opens a menu of its pages. */
function TopNav({ counts }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [openGroup, setOpenGroup] = useState(null);
  const [lastPath, setLastPath] = useState(location.pathname);
  const bar = useRef(null);
  if (lastPath !== location.pathname) {
    setLastPath(location.pathname);
    setOpenGroup(null);
  }

  useEffect(() => {
    if (!openGroup) return;
    const onDown = (e) => !bar.current?.contains(e.target) && setOpenGroup(null);
    const onKey = (e) => e.key === "Escape" && setOpenGroup(null);
    document.addEventListener("pointerdown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [openGroup]);

  const section = location.pathname.replace(/^\/studio\/?/, "").split("/")[0];
  const profileOpen = openGroup === "profile";

  return (
    <header ref={bar} className="sticky top-0 z-40 hidden bg-cocoa text-cream/85 shadow-[0_1px_0_rgb(0_0_0/.15)] lg:block">
      <div className="mx-auto flex h-16 max-w-[1440px] items-center gap-8 px-10">
        <div className="flex shrink-0 items-center gap-3">
          <Link to="/" aria-label="Whisk & Reverie — view store" title="View store" className="rounded-xs transition-opacity hover:opacity-80">
            <Logo light compact />
          </Link>
          <span className="border-l border-cream/20 pl-3 text-[0.6rem] font-semibold tracking-[0.3em] text-gold uppercase">Admin studio</span>
        </div>

        <nav className="flex flex-1 items-center gap-1" aria-label="Admin">
          {NAV.map(([group, items]) => {
            const active = items.some(([to]) => to === section);
            const badge = items.reduce((n, [, , , key]) => n + (key ? Number(counts?.[key] || 0) : 0), 0);
            const isOpen = openGroup === group;
            return (
              <div key={group} className="relative">
                <button
                  type="button"
                  aria-expanded={isOpen}
                  aria-haspopup="true"
                  onClick={() => setOpenGroup(isOpen ? null : group)}
                  className={`inline-flex h-10 items-center gap-1.5 rounded-xs px-3 text-sm transition-colors ${active || isOpen ? "bg-cream/12 text-cream" : "hover:bg-cream/6 hover:text-cream"}`}
                >
                  {group}
                  {badge > 0 && <span className="rounded-full bg-gold px-1.5 text-[0.65rem] font-semibold text-cocoa tabular-nums">{badge}</span>}
                  <ChevronDown size={14} className={`transition-transform ${isOpen ? "rotate-180" : ""}`} aria-hidden="true" />
                </button>
                <AnimatePresence>
                  {isOpen && (
                    <motion.div {...menuMotion} className={`${menuPanel} left-0 w-60`}>
                      {items.map(([to, label, Icon, countKey]) => (
                        <MenuLink key={to} to={to} label={label} Icon={Icon} count={countKey ? Number(counts?.[countKey] || 0) : 0} onClick={() => setOpenGroup(null)} />
                      ))}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </nav>

        <div className="relative shrink-0">
          <button
            type="button"
            aria-expanded={profileOpen}
            aria-haspopup="true"
            aria-label={`Account menu for ${user?.first_name || "admin"}`}
            onClick={() => setOpenGroup(profileOpen ? null : "profile")}
            className={`inline-flex h-11 items-center gap-2.5 rounded-full py-1 pr-3 pl-1 text-sm transition-colors ${profileOpen || ACCOUNT_NAV.some(([to]) => to === section) ? "bg-cream/12 text-cream" : "hover:bg-cream/6 hover:text-cream"}`}
          >
            <span className="grid h-9 w-9 place-items-center rounded-full bg-gold font-display text-[0.95rem] text-cocoa" aria-hidden="true">
              {initials(user)}
            </span>
            <span className="max-w-32 truncate">{user?.first_name || "Admin"}</span>
            <ChevronDown size={14} className={`transition-transform ${profileOpen ? "rotate-180" : ""}`} aria-hidden="true" />
          </button>
          <AnimatePresence>
            {profileOpen && (
              <motion.div {...menuMotion} className={`${menuPanel} right-0 w-72`}>
                <div className="flex items-center gap-3 px-3 pt-2.5 pb-3.5">
                  <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-berry font-display text-lg text-cream" aria-hidden="true">
                    {initials(user)}
                  </span>
                  <span className="min-w-0">
                    <span className="block truncate font-display text-lg leading-tight">
                      {user?.first_name} {user?.last_name}
                    </span>
                    <span className="block truncate text-xs text-cocoa-soft">{user?.email}</span>
                    <span className="mt-1 block text-[0.6rem] font-semibold tracking-[0.2em] text-berry uppercase">Administrator</span>
                  </span>
                </div>
                <div className="border-t hairline pt-1.5">
                  {ACCOUNT_NAV.map(([to, label, Icon]) => (
                    <MenuLink key={to} to={to} label={label} Icon={Icon} onClick={() => setOpenGroup(null)} />
                  ))}
                </div>
                <div className="mt-1.5 border-t hairline pt-1.5">
                  <button
                    type="button"
                    onClick={async () => {
                      setOpenGroup(null);
                      await logout();
                      navigate("/");
                    }}
                    className="flex w-full items-center gap-3 rounded-xs px-3 py-2 text-left text-sm text-danger transition-colors hover:bg-danger/8"
                  >
                    <LogOut size={16} strokeWidth={1.6} /> Log out
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </header>
  );
}

export default function Studio() {
  useSeo({ title: "Admin studio", noindex: true });
  const { user } = useAuth();
  const [open, setOpen] = useState(false);
  const location = useLocation();
  // Badge counts refresh whenever the admin moves between sections.
  const { data } = useFetch("/admin/dashboard", { deps: [location.pathname] });
  const counts = data?.totals;

  return (
    <div className="min-h-screen bg-cream">
      <TopNav counts={counts} />
      <AnimatePresence>
        {open && (
          <motion.div className="fixed inset-0 z-50 lg:hidden" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <div className="absolute inset-0 bg-cocoa/50" onClick={() => setOpen(false)} />
            <motion.div className="absolute inset-y-0 left-0 w-72" initial={{ x: "-100%" }} animate={{ x: 0 }} exit={{ x: "-100%" }} transition={{ duration: 0.3 }}>
              <Sidebar counts={counts} onNavigate={() => setOpen(false)} />
              <button onClick={() => setOpen(false)} className="absolute top-4 -right-12 grid h-10 w-10 place-items-center rounded-full bg-cream" aria-label="Close menu">
                <X size={18} />
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
      <div className="min-w-0">
        <header className="sticky top-0 z-30 flex h-14 items-center justify-between border-b hairline bg-cream/95 px-4 backdrop-blur lg:hidden">
          <button onClick={() => setOpen(true)} className="grid h-10 w-10 place-items-center" aria-label="Open admin menu">
            <Menu size={20} />
          </button>
          <Link to="/" aria-label="Whisk & Reverie — view store" title="View store">
            <Logo compact />
          </Link>
          <Link to="/studio/account" className="grid h-10 w-10 place-items-center" aria-label="Admin account">
            <span className="grid h-8 w-8 place-items-center rounded-full bg-gold font-display text-sm text-cocoa">{initials(user)}</span>
          </Link>
        </header>
        <main className="mx-auto max-w-[1440px] px-4 py-6 sm:px-6 md:py-10 lg:px-10">
          <Suspense fallback={<LoadingScreen label="Opening…" />}>
            <Routes>
              <Route index element={<Dashboard data={data} />} />
              <Route path="reports" element={<Reports />} />
              <Route path="orders" element={<Orders />} />
              <Route path="orders/:id" element={<OrderDetail />} />
              <Route path="custom-requests" element={<CustomRequests />} />
              <Route path="customers" element={<Customers />} />
              <Route path="vouchers" element={<Vouchers />} />
              <Route path="products" element={<Products />} />
              <Route path="products/new" element={<ProductEditor />} />
              <Route path="products/:id" element={<ProductEditor />} />
              <Route path="categories" element={<Categories />} />
              <Route path="inventory" element={<Inventory />} />
              <Route path="reviews" element={<Reviews />} />
              <Route path="messages" element={<Messages />} />
              <Route path="content" element={<SettingsPage group="content" />} />
              <Route path="settings" element={<SettingsPage group="business" />} />
              <Route path="payments" element={<SettingsPage group="payments" />} />
              <Route path="account" element={<AdminAccount />} />
              <Route path="*" element={<p className="py-20 text-center text-cocoa-soft">That studio page doesn't exist.</p>} />
            </Routes>
          </Suspense>
        </main>
      </div>
    </div>
  );
}
