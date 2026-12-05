import { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { AnimatePresence, motion } from "motion/react";
import { Search, X, ArrowRight } from "lucide-react";
import api from "../../lib/api";
import { formatPeso } from "../../lib/format";
import { Img } from "../ui";

const SUGGESTIONS = ["Ube", "Bento", "Wedding", "Chocolate", "Vintage", "Mango", "Heart", "Cheesecake"];

export default function SearchOverlay({ open, onClose }) {
  const [q, setQ] = useState("");
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const input = useRef(null);
  const navigate = useNavigate();

  useEffect(() => {
    if (!open) return;
    setTimeout(() => input.current?.focus(), 80);
    const onKey = (e) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [open, onClose]);

  useEffect(() => {
    if (q.trim().length < 2) return;
    const t = setTimeout(() => {
      setLoading(true);
      api
        .get("/products", { params: { q: q.trim(), per_page: 6 } })
        .then((r) => setResults(r.data.data))
        .catch(() => setResults([]))
        .finally(() => setLoading(false));
    }, 250);
    return () => clearTimeout(t);
  }, [q]);

  const submit = (e) => {
    e.preventDefault();
    if (!q.trim()) return;
    onClose();
    navigate(`/shop?q=${encodeURIComponent(q.trim())}`);
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div className="fixed inset-0 z-[90]" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} role="dialog" aria-modal="true" aria-label="Search">
          <div className="absolute inset-0 bg-cocoa/40" onClick={onClose} />
          <motion.div className="relative bg-cream shadow-2xl" initial={{ y: -30 }} animate={{ y: 0 }} exit={{ y: -30 }} transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}>
            <div className="container-page py-4 md:py-6">
              <form onSubmit={submit} className="flex items-center gap-3 border-b border-cocoa/60 pb-2">
                <Search size={18} className="shrink-0 text-berry" aria-hidden="true" />
                <label htmlFor="site-search" className="sr-only">
                  Search cakes
                </label>
                <input
                  ref={input}
                  id="site-search"
                  type="search"
                  value={q}
                  onChange={(e) => setQ(e.target.value)}
                  placeholder="Search flavours, occasions, styles…"
                  className="w-full min-w-0 bg-transparent py-1.5 text-base outline-none placeholder:text-cocoa/40 md:text-lg"
                  autoComplete="off"
                  enterKeyHint="search"
                />
                <button type="button" onClick={onClose} className="grid h-10 w-10 shrink-0 place-items-center rounded-full hover:bg-paper" aria-label="Close search">
                  <X size={18} />
                </button>
              </form>
              {q.trim().length < 2 ? (
                <div className="mt-4">
                  <p className="eyebrow mb-2.5">Popular searches</p>
                  <div className="flex flex-wrap gap-2">
                    {SUGGESTIONS.map((s) => (
                      <button key={s} className="chip" onClick={() => setQ(s)}>
                        {s}
                      </button>
                    ))}
                  </div>
                </div>
              ) : (
                <div className="mt-4 max-h-[70vh] overflow-y-auto" aria-live="polite">
                  {loading && <p className="text-sm text-cocoa-soft">Searching…</p>}
                  {!loading && results.length === 0 && <p className="text-cocoa-soft">No cakes match “{q}”. Try a flavour like ube or chocolate — or design your own.</p>}
                  <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    {results.map((p) => (
                      <li key={p.id}>
                        <Link to={`/cakes/${p.slug}`} onClick={onClose} className="group flex items-center gap-4 rounded-sm p-2 hover:bg-paper">
                          <Img src={p.images?.[0]?.url} alt="" width={160} sizes="64px" className="h-20 w-16 shrink-0 rounded-xs" />
                          <span>
                            <span className="block font-display text-lg leading-tight group-hover:text-berry">{p.name}</span>
                            <span className="text-sm text-cocoa-soft">
                              {p.category?.name} · from {formatPeso(p.price)}
                            </span>
                          </span>
                        </Link>
                      </li>
                    ))}
                  </ul>
                  {results.length > 0 && (
                    <button onClick={submit} className="btn btn-ghost mt-4 px-0">
                      See all results <ArrowRight size={16} />
                    </button>
                  )}
                </div>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
