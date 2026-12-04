import { lazy, Suspense, useState } from "react";
import { Link, NavLink, Route, Routes, useLocation, useNavigate } from "react-router-dom";
import { AnimatePresence, motion } from "motion/react";
import { BarChart3, Boxes, CakeSlice, ClipboardList, ExternalLink, FolderTree, Gauge, LogOut, Mail, Menu, MessageSquareQuote, Settings, Sparkles, Ticket, Users, X, FileText, UserCog } from "lucide-react";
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
  ["Studio", [["content", "Content", FileText], ["settings", "Business & payments", Settings], ["account", "Admin account", UserCog]]],
];

function Sidebar({ counts, onNavigate }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  return (
    <div className="flex h-full flex-col bg-cocoa text-cream/85">
      <div className="px-5 pt-6 pb-4">
        <Link to="/studio" onClick={onNavigate}>
          <Logo light compact />
        </Link>
        <p className="mt-2 text-[0.6rem] font-semibold tracking-[0.3em] text-gold uppercase">Admin studio</p>
      </div>
      <nav className="flex-1 overflow-y-auto px-3 pb-6" aria-label="Admin">
        {NAV.map(([group, items]) => (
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
          <Link to="/" className="inline-flex items-center gap-1.5 rounded-xs border border-cream/20 px-2.5 py-1.5 text-xs hover:bg-cream/10">
            <ExternalLink size={13} /> View store
          </Link>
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

export default function Studio() {
  useSeo({ title: "Admin studio", noindex: true });
  const [open, setOpen] = useState(false);
  const location = useLocation();
  // Badge counts refresh whenever the admin moves between sections.
  const { data } = useFetch("/admin/dashboard", { deps: [location.pathname] });
  const counts = data?.totals;

  return (
    <div className="min-h-screen bg-paper/50 lg:grid lg:grid-cols-[248px_1fr]">
      <aside className="sticky top-0 hidden h-screen lg:block">
        <Sidebar counts={counts} />
      </aside>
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
          <Logo compact />
          <Link to="/" className="grid h-10 w-10 place-items-center" aria-label="View store">
            <ExternalLink size={18} />
          </Link>
        </header>
        <main className="mx-auto max-w-[1280px] px-4 py-6 sm:px-6 md:py-10 lg:px-10">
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
              <Route path="account" element={<AdminAccount />} />
              <Route path="*" element={<p className="py-20 text-center text-cocoa-soft">That studio page doesn't exist.</p>} />
            </Routes>
          </Suspense>
        </main>
      </div>
    </div>
  );
}
