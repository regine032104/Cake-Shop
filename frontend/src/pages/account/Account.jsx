import { useRef, useState } from "react";
import { Link, NavLink, Route, Routes, useNavigate, useParams } from "react-router-dom";
import { CalendarHeart, ChevronRight, LayoutGrid, LogOut, Package, Palette, Printer, Settings, Sparkles, Trash2, Plus, ImagePlus, StickyNote, Lightbulb } from "lucide-react";
import toast from "react-hot-toast";
import api, { errorMessage, fieldErrors } from "../../lib/api";
import { useFetch } from "../../hooks/useFetch";
import { useAuth } from "../../context/AuthContext";
import { useSeo } from "../../lib/seo";
import { formatDate, formatPeso, STATUS_LABELS, titleCase } from "../../lib/format";
import { ConfirmDialog, EmptyState, ErrorState, Field, Img, Modal, StatusPill } from "../../components/ui";
import { LoadingScreen, Seal } from "../../components/brand/Brand";
import Receipt, { OrderTimeline } from "../../components/shop/Receipt";
import { ProductCard } from "../../components/shop/ProductCard";
import { PasswordField, StrengthMeter } from "../../components/ui/Password";

const NAV = [
  ["", "Overview", LayoutGrid],
  ["orders", "Orders", Package],
  ["designs", "Custom designs", Sparkles],
  ["moodboard", "Moodboard", Palette],
  ["celebrations", "Celebrations", CalendarHeart],
  ["profile", "Profile & security", Settings],
];

function Overview() {
  const { user } = useAuth();
  const { data: orders } = useFetch("/me/orders");
  const { data: celebrations } = useFetch("/me/celebrations", { initial: [] });
  const next = celebrations?.[0];
  const recent = orders?.data?.slice(0, 3) || [];
  return (
    <div className="space-y-10">
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-sm bg-paper p-6">
          <p className="eyebrow">Orders</p>
          <p className="mt-3 font-display text-4xl">{orders?.total ?? "—"}</p>
        </div>
        <div className="rounded-sm bg-rose-soft/70 p-6 sm:col-span-2">
          <p className="eyebrow">Next celebration</p>
          {next ? (
            <>
              <p className="mt-3 font-display text-2xl">{next.title}</p>
              <p className="text-sm text-cocoa-soft">
                {formatDate(next.next_date)} · {next.days_until === 0 ? "today!" : `in ${next.days_until} days`}
              </p>
              {next.days_until <= 14 && next.days_until >= 3 && <p className="mt-2 text-sm text-berry">Now's a good time to order — most cakes need 2–3 days.</p>}
            </>
          ) : (
            <p className="mt-3 text-sm">
              Save birthdays and anniversaries and we'll count down for you.{" "}
              <Link to="celebrations" className="link-underline text-berry">
                Add one
              </Link>
            </p>
          )}
        </div>
      </div>
      <div>
        <div className="mb-4 flex items-end justify-between">
          <h2 className="font-display text-2xl">Recent orders</h2>
          <Link to="orders" className="text-sm text-berry underline underline-offset-4">
            View all
          </Link>
        </div>
        {recent.length ? <OrderList orders={recent} /> : <p className="text-cocoa-soft">No orders yet. Your first cake is waiting, {user.first_name}.</p>}
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <Link to="/design-your-cake" className="group rounded-sm border hairline p-6 hover:border-berry">
          <Sparkles className="text-berry" />
          <p className="mt-4 font-display text-xl">Design Your Dream Cake</p>
          <p className="text-sm text-cocoa-soft">Start from scratch in the studio.</p>
        </Link>
        <Link to="/find-your-cake" className="group rounded-sm border hairline p-6 hover:border-berry">
          <Lightbulb className="text-berry" />
          <p className="mt-4 font-display text-xl">Find Your Perfect Cake</p>
          <p className="text-sm text-cocoa-soft">A quick quiz with personal picks.</p>
        </Link>
      </div>
    </div>
  );
}

function OrderList({ orders }) {
  return (
    <ul className="divide-y hairline border-y hairline">
      {orders.map((o) => (
        <li key={o.id}>
          <Link to={`/account/orders/${o.order_number}`} className="flex items-center gap-4 py-4 hover:bg-paper/50">
            <div className="flex -space-x-3">
              {o.items.slice(0, 3).map((i) =>
                i.image_url ? <Img key={i.id} src={i.image_url} alt="" width={100} sizes="48px" className="h-12 w-12 rounded-full ring-2 ring-cream" /> : <span key={i.id} className="grid h-12 w-12 place-items-center rounded-full bg-rose-soft ring-2 ring-cream"><Seal size={26} /></span>,
              )}
            </div>
            <div className="min-w-0 flex-1">
              <p className="font-medium">{o.order_number}</p>
              <p className="truncate text-sm text-cocoa-soft">
                {o.items.map((i) => i.name).join(", ")} · {formatDate(o.scheduled_date)}
              </p>
            </div>
            <div className="hidden flex-col items-end gap-1 sm:flex">
              <StatusPill status={o.status} map={STATUS_LABELS} />
              <span className="text-sm tabular-nums">{formatPeso(o.total)}</span>
            </div>
            <ChevronRight size={18} className="text-cocoa-soft" />
          </Link>
        </li>
      ))}
    </ul>
  );
}

function Orders() {
  const [page, setPage] = useState(1);
  const { data, loading, error, reload } = useFetch("/me/orders", { params: { page } });
  if (loading && !data) return <LoadingScreen label="Gathering your orders…" />;
  if (error) return <ErrorState message={error} onRetry={reload} />;
  if (!data.data.length)
    return (
      <EmptyState title="No orders yet" action={<Link to="/shop" className="btn btn-primary">Explore the Collection</Link>}>
        When you order, you'll be able to follow every step here.
      </EmptyState>
    );
  return (
    <>
      <OrderList orders={data.data} />
      {data.last_page > 1 && (
        <div className="mt-6 flex items-center justify-between text-sm">
          <button className="btn btn-outline btn-sm" disabled={page <= 1} onClick={() => setPage(page - 1)}>
            Previous
          </button>
          <span>
            Page {data.current_page} of {data.last_page}
          </span>
          <button className="btn btn-outline btn-sm" disabled={page >= data.last_page} onClick={() => setPage(page + 1)}>
            Next
          </button>
        </div>
      )}
    </>
  );
}

function OrderDetail() {
  const { number } = useParams();
  const { data, loading, error, setData, reload } = useFetch(`/me/orders/${number}`);
  const [confirm, setConfirm] = useState(false);
  const [busy, setBusy] = useState(false);
  if (loading) return <LoadingScreen />;
  if (error) return <ErrorState message={error} onRetry={reload} />;
  const order = data.order;
  const cancel = async () => {
    setBusy(true);
    try {
      const r = await api.post(`/me/orders/${number}/cancel`);
      setData({ order: r.data.order });
      toast.success("Order cancelled");
      setConfirm(false);
    } catch (e) {
      toast.error(errorMessage(e));
    } finally {
      setBusy(false);
    }
  };
  return (
    <div className="space-y-8">
      <div className="no-print flex flex-wrap items-center justify-between gap-3">
        <Link to="/account/orders" className="text-sm text-berry underline underline-offset-4">
          ← All orders
        </Link>
        <div className="flex gap-2">
          <button className="btn btn-outline btn-sm" onClick={() => window.print()}>
            <Printer size={15} /> Print receipt
          </button>
          {order.status === "pending" && (
            <button className="btn btn-sm border border-danger text-danger hover:bg-danger hover:text-white" onClick={() => setConfirm(true)}>
              Cancel order
            </button>
          )}
        </div>
      </div>
      <div className="no-print rounded-sm bg-paper p-6">
        <OrderTimeline order={order} />
      </div>
      <Receipt order={order} />
      <ConfirmDialog
        open={confirm}
        title="Cancel this order?"
        message={`Order ${order.order_number} will be cancelled and won't be baked. If you've already sent a payment, our team will contact you about a refund.`}
        confirmLabel="Cancel order"
        busy={busy}
        onConfirm={cancel}
        onCancel={() => setConfirm(false)}
      />
    </div>
  );
}

function Designs() {
  const { data, loading, error, reload } = useFetch("/me/custom-cakes", { initial: [] });
  if (loading) return <LoadingScreen />;
  if (error) return <ErrorState message={error} onRetry={reload} />;
  if (!data.length)
    return (
      <EmptyState title="No custom designs yet" action={<Link to="/design-your-cake" className="btn btn-primary">Design Your Dream Cake</Link>}>
        Designs you send for a quote, or order from the studio, appear here with their status.
      </EmptyState>
    );
  return (
    <ul className="grid gap-4 sm:grid-cols-2">
      {data.map((r) => (
        <li key={r.id} className="rounded-sm border hairline p-5">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="font-medium">{r.reference_code}</p>
              <p className="text-sm text-cocoa-soft">For {formatDate(r.event_date)}</p>
            </div>
            <StatusPill status={r.status} />
          </div>
          <p className="mt-3 text-sm">{[r.config?.size, r.config?.flavor, r.config?.decoration].filter(Boolean).map(titleCase).join(" · ")}</p>
          {r.config?.message && <p className="text-sm text-cocoa-soft italic">“{r.config.message}”</p>}
          <div className="mt-4 flex items-end justify-between">
            <p className="text-sm">
              Estimate <strong className="tabular-nums">{formatPeso(r.estimated_price)}</strong>
              {r.quoted_price && (
                <>
                  {" "}
                  · Quote <strong className="text-berry tabular-nums">{formatPeso(r.quoted_price)}</strong>
                </>
              )}
            </p>
            {r.reference_image_url && <Img src={r.reference_image_url} alt="Your reference" width={120} sizes="56px" className="h-14 w-14 rounded-xs" />}
          </div>
        </li>
      ))}
    </ul>
  );
}

function Moodboard() {
  const { data, loading, error, reload, setData } = useFetch("/me/moodboard", { initial: [] });
  const [adding, setAdding] = useState(null);
  const [note, setNote] = useState({ title: "", text: "" });
  const [remove, setRemove] = useState(null);
  const [busy, setBusy] = useState(false);
  const file = useRef(null);
  const navigate = useNavigate();

  const addNote = async (e) => {
    e.preventDefault();
    setBusy(true);
    try {
      const r = await api.post("/me/moodboard", { type: "note", title: note.title || "Note", data: { text: note.text } });
      setData([r.data, ...data]);
      setAdding(null);
      setNote({ title: "", text: "" });
    } catch (err) {
      toast.error(errorMessage(err));
    } finally {
      setBusy(false);
    }
  };
  const addImage = async (f) => {
    if (!f) return;
    if (f.size > 3 * 1024 * 1024) return toast.error("Images must be 3 MB or smaller.");
    const body = new FormData();
    body.append("file", f);
    body.append("purpose", "moodboard");
    setBusy(true);
    try {
      const up = await api.post("/uploads", body, { headers: { "Content-Type": "multipart/form-data" } });
      const r = await api.post("/me/moodboard", { type: "image", title: f.name.slice(0, 80), media_id: up.data.id });
      setData([r.data, ...data]);
      toast.success("Image pinned");
    } catch (err) {
      toast.error(errorMessage(err));
    } finally {
      setBusy(false);
      if (file.current) file.current.value = "";
    }
  };
  const doRemove = async () => {
    setBusy(true);
    try {
      await api.delete(`/me/moodboard/${remove.id}`);
      setData(data.filter((i) => i.id !== remove.id));
      setRemove(null);
    } catch (err) {
      toast.error(errorMessage(err));
    } finally {
      setBusy(false);
    }
  };
  const openInStudio = (config) => {
    localStorage.setItem("wr_builder_draft", JSON.stringify({ ...config, toppings: config.toppings || [], message: config.message || "", instructions: config.instructions || "" }));
    navigate("/design-your-cake");
  };

  if (loading) return <LoadingScreen />;
  if (error) return <ErrorState message={error} onRetry={reload} />;

  return (
    <>
      <div className="mb-6 flex flex-wrap gap-2">
        <button className="btn btn-outline btn-sm" onClick={() => setAdding("note")}>
          <StickyNote size={15} /> Add a note
        </button>
        <label className="btn btn-outline btn-sm cursor-pointer">
          <ImagePlus size={15} /> {busy ? "Uploading…" : "Pin an image"}
          <input ref={file} type="file" className="sr-only" accept="image/jpeg,image/png,image/webp" onChange={(e) => addImage(e.target.files?.[0])} />
        </label>
        <Link to="/shop" className="btn btn-ghost btn-sm">
          Pin cakes from the shop →
        </Link>
      </div>
      {!data.length ? (
        <EmptyState title="Your moodboard is a blank canvas">Pin cakes, save studio designs, upload inspiration and jot notes — all in one place for your celebration.</EmptyState>
      ) : (
        <div className="columns-2 gap-4 lg:columns-3">
          {data.map((item) => (
            <figure key={item.id} className="group relative mb-4 break-inside-avoid overflow-hidden rounded-sm border hairline bg-[#fffdf9]">
              {item.type === "product" && (
                <Link to={`/cakes/${item.data?.slug}`}>
                  <Img src={item.data?.image} alt="" width={500} sizes="30vw" ratio="4 / 5" />
                </Link>
              )}
              {item.type === "image" && item.image_url && <Img src={item.image_url} alt={item.title || "Inspiration"} width={500} sizes="30vw" />}
              {item.type === "style" && (
                <div className="flex h-28">
                  {(item.data?.colors || ["#F3DFDF", "#DCA9AC", "#672D40"]).map((c) => (
                    <span key={c} className="flex-1" style={{ background: c }} />
                  ))}
                </div>
              )}
              <figcaption className="p-4">
                <p className="eyebrow text-[0.6rem]">{item.type === "style" ? "Studio design" : item.type}</p>
                <p className="mt-1 font-display text-lg leading-snug">{item.title}</p>
                {item.type === "note" && <p className="mt-2 text-sm whitespace-pre-line text-cocoa-soft">{item.data?.text}</p>}
                {item.type === "style" && (
                  <>
                    <p className="text-sm text-cocoa-soft">Estimate {formatPeso(item.data?.estimate)}</p>
                    <button className="mt-2 text-sm text-berry underline underline-offset-4" onClick={() => openInStudio(item.data?.config || {})}>
                      Open in the studio
                    </button>
                  </>
                )}
              </figcaption>
              <button onClick={() => setRemove(item)} className="absolute top-2 right-2 grid h-9 w-9 place-items-center rounded-full bg-cream/90 opacity-100 transition sm:opacity-0 sm:group-hover:opacity-100 focus:opacity-100" aria-label={`Remove ${item.title || "pin"}`}>
                <Trash2 size={15} />
              </button>
            </figure>
          ))}
        </div>
      )}
      <Modal open={adding === "note"} onClose={() => setAdding(null)} title="Add a note">
        <form onSubmit={addNote} className="space-y-4">
          <Field label="Title" value={note.title} maxLength={120} onChange={(e) => setNote({ ...note, title: e.target.value })} />
          <Field label="Note" as="textarea" rows={5} required value={note.text} onChange={(e) => setNote({ ...note, text: e.target.value })} placeholder="Colours from the invitation, Lola loves mango…" />
          <button className="btn btn-primary w-full" disabled={busy}>
            Pin note
          </button>
        </form>
      </Modal>
      <ConfirmDialog open={Boolean(remove)} title="Remove this pin?" message="It will be removed from your moodboard. This can't be undone." confirmLabel="Remove" busy={busy} onConfirm={doRemove} onCancel={() => setRemove(null)} />
    </>
  );
}

const EMPTY_CELEB = { title: "", occasion: "Birthday", date: "", recipient: "", guests: "", repeats_yearly: true, notes: "" };

function Celebrations() {
  const { data, loading, error, reload } = useFetch("/me/celebrations", { initial: [] });
  const [editing, setEditing] = useState(null);
  const [errors, setErrors] = useState({});
  const [busy, setBusy] = useState(false);
  const [remove, setRemove] = useState(null);
  const [ideas, setIdeas] = useState(null);

  const save = async (e) => {
    e.preventDefault();
    setBusy(true);
    setErrors({});
    const payload = { ...editing, guests: editing.guests ? Number(editing.guests) : null };
    try {
      if (editing.id) await api.put(`/me/celebrations/${editing.id}`, payload);
      else await api.post("/me/celebrations", payload);
      toast.success("Celebration saved");
      setEditing(null);
      reload();
    } catch (err) {
      setErrors(fieldErrors(err));
    } finally {
      setBusy(false);
    }
  };
  const doRemove = async () => {
    setBusy(true);
    try {
      await api.delete(`/me/celebrations/${remove.id}`);
      setRemove(null);
      reload();
    } catch (err) {
      toast.error(errorMessage(err));
    } finally {
      setBusy(false);
    }
  };
  const showIdeas = async (c) => {
    setIdeas({ celebration: c, products: null });
    try {
      const r = await api.get(`/me/celebrations/${c.id}/ideas`);
      setIdeas({ celebration: c, products: r.data });
    } catch {
      setIdeas({ celebration: c, products: [] });
    }
  };
  const set = (k) => (e) => setEditing({ ...editing, [k]: e.target.type === "checkbox" ? e.target.checked : e.target.value });

  if (loading) return <LoadingScreen />;
  if (error) return <ErrorState message={error} onRetry={reload} />;

  return (
    <>
      <div className="mb-6 flex items-center justify-between gap-4">
        <p className="text-cocoa-soft">Save the dates that matter. We'll count down and suggest cakes in time to order.</p>
        <button className="btn btn-primary btn-sm shrink-0" onClick={() => setEditing(EMPTY_CELEB)}>
          <Plus size={15} /> Add
        </button>
      </div>
      {!data.length ? (
        <EmptyState art={<CalendarHeart size={52} strokeWidth={1} className="mb-6 text-rose" />} title="Make It a Celebration" action={<button className="btn btn-primary" onClick={() => setEditing(EMPTY_CELEB)}>Add your first date</button>}>
          Birthdays, anniversaries, graduations — add them once and we'll remember every year.
        </EmptyState>
      ) : (
        <ul className="grid gap-4 sm:grid-cols-2">
          {data.map((c) => (
            <li key={c.id} className="flex flex-col rounded-sm border hairline p-5">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="eyebrow text-[0.62rem]">{c.occasion}</p>
                  <p className="mt-1 font-display text-xl">{c.title}</p>
                  <p className="text-sm text-cocoa-soft">
                    {formatDate(c.next_date)}
                    {c.recipient && ` · for ${c.recipient}`}
                    {c.guests && ` · ${c.guests} guests`}
                  </p>
                </div>
                <div className="text-center">
                  <p className="font-display text-3xl text-berry tabular-nums">{Math.max(0, c.days_until)}</p>
                  <p className="text-[0.65rem] tracking-wide text-cocoa-soft uppercase">{c.days_until < 0 ? "passed" : c.days_until === 1 ? "day" : "days"}</p>
                </div>
              </div>
              {c.days_until >= 0 && c.days_until <= 14 && <p className="mt-3 rounded-xs bg-gold/15 px-3 py-2 text-xs">{c.days_until < 3 ? "Very soon — bento cakes and cupcakes can still make it." : "Order this week to get your first-choice date."}</p>}
              {c.notes && <p className="mt-3 text-sm text-cocoa-soft">{c.notes}</p>}
              <div className="mt-auto flex flex-wrap gap-2 pt-4">
                <button className="btn btn-dark btn-sm" onClick={() => showIdeas(c)}>
                  Cake ideas
                </button>
                <button className="btn btn-outline btn-sm" onClick={() => setEditing({ ...EMPTY_CELEB, ...c, guests: c.guests || "" })}>
                  Edit
                </button>
                <button className="btn btn-ghost btn-sm text-danger" onClick={() => setRemove(c)} aria-label={`Delete ${c.title}`}>
                  <Trash2 size={15} />
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}

      <Modal open={Boolean(editing)} onClose={() => setEditing(null)} title={editing?.id ? "Edit celebration" : "Add a celebration"}>
        {editing && (
          <form onSubmit={save} className="grid gap-4 sm:grid-cols-2">
            <Field className="sm:col-span-2" label="What is it?" required value={editing.title} onChange={set("title")} placeholder="Mama's 60th birthday" error={errors.title} />
            <Field label="Occasion" id="celeb-occasion" error={errors.occasion}>
              <select id="celeb-occasion" className="field" value={editing.occasion} onChange={set("occasion")}>
                {["Birthday", "Anniversary", "Wedding", "Graduation", "Baby shower", "Christening", "Holiday", "Corporate", "Just because"].map((o) => (
                  <option key={o}>{o}</option>
                ))}
              </select>
            </Field>
            <Field label="Date" type="date" required value={editing.date} onChange={set("date")} error={errors.date} />
            <Field label="For whom?" value={editing.recipient || ""} onChange={set("recipient")} error={errors.recipient} />
            <Field label="Guests" type="number" min={1} max={500} value={editing.guests} onChange={set("guests")} error={errors.guests} />
            <Field className="sm:col-span-2" label="Notes" as="textarea" rows={3} maxLength={500} value={editing.notes || ""} onChange={set("notes")} />
            <label className="flex items-center gap-3 text-sm sm:col-span-2">
              <input type="checkbox" className="h-5 w-5 accent-berry" checked={editing.repeats_yearly} onChange={set("repeats_yearly")} /> Repeats every year
            </label>
            <button className="btn btn-primary sm:col-span-2" disabled={busy}>
              {busy ? "Saving…" : "Save celebration"}
            </button>
          </form>
        )}
      </Modal>
      <Modal open={Boolean(ideas)} onClose={() => setIdeas(null)} title={ideas ? `Ideas for ${ideas.celebration.title}` : ""} size="lg">
        {ideas?.products === null ? (
          <div className="grid grid-cols-2 gap-4">
            <div className="skeleton aspect-[4/5]" />
            <div className="skeleton aspect-[4/5]" />
          </div>
        ) : ideas?.products?.length ? (
          <div className="grid grid-cols-2 gap-x-4 gap-y-8 md:grid-cols-4">
            {ideas.products.map((p) => (
              <ProductCard key={p.id} product={p} sizes="200px" />
            ))}
          </div>
        ) : (
          <p className="text-cocoa-soft">
            We don't have a ready-made cake for this occasion yet —{" "}
            <Link to={`/design-your-cake?occasion=${encodeURIComponent(ideas?.celebration.occasion || "")}`} className="link-underline text-berry">
              design one in the studio
            </Link>
            .
          </p>
        )}
        {ideas?.celebration?.guests && (
          <p className="mt-6 text-sm text-cocoa-soft">
            For {ideas.celebration.guests} guests, see the{" "}
            <Link to="/size-guide" className="link-underline text-berry">
              size guide
            </Link>
            .
          </p>
        )}
      </Modal>
      <ConfirmDialog open={Boolean(remove)} title="Delete this celebration?" message={`“${remove?.title}” will be removed from your planner. This can't be undone.`} busy={busy} onConfirm={doRemove} onCancel={() => setRemove(null)} />
    </>
  );
}

function Profile() {
  const { user, setUser, logout } = useAuth();
  const [form, setForm] = useState({
    first_name: user.first_name || "",
    last_name: user.last_name || "",
    email: user.email || "",
    phone_number: user.phone_number || "",
    address: user.address || "",
    city: user.city || "",
    birthday: user.birthday ? String(user.birthday).slice(0, 10) : "",
  });
  const [pw, setPw] = useState({ current_password: "", password: "", password_confirmation: "" });
  const [errors, setErrors] = useState({});
  const [pwErrors, setPwErrors] = useState({});
  const [busy, setBusy] = useState(null);
  const navigate = useNavigate();
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const saveProfile = async (e) => {
    e.preventDefault();
    setBusy("profile");
    setErrors({});
    try {
      const r = await api.put("/me", { ...form, birthday: form.birthday || null, phone_number: form.phone_number || null });
      setUser(r.data.user);
      toast.success("Profile updated");
    } catch (err) {
      setErrors(fieldErrors(err));
    } finally {
      setBusy(null);
    }
  };
  const savePassword = async (e) => {
    e.preventDefault();
    setBusy("pw");
    setPwErrors({});
    try {
      await api.put("/me/password", pw);
      toast.success("Password updated. Other devices have been signed out.");
      setPw({ current_password: "", password: "", password_confirmation: "" });
    } catch (err) {
      setPwErrors(fieldErrors(err));
    } finally {
      setBusy(null);
    }
  };

  return (
    <div className="space-y-12">
      <form onSubmit={saveProfile} className="grid gap-4 sm:grid-cols-2">
        <h2 className="font-display text-2xl sm:col-span-2">Your details</h2>
        <Field label="First name" required value={form.first_name} onChange={set("first_name")} error={errors.first_name} autoComplete="given-name" />
        <Field label="Last name" required value={form.last_name} onChange={set("last_name")} error={errors.last_name} autoComplete="family-name" />
        <Field label="Email" type="email" required value={form.email} onChange={set("email")} error={errors.email} autoComplete="email" />
        <Field label="Mobile number" type="tel" value={form.phone_number} onChange={set("phone_number")} error={errors.phone_number} autoComplete="tel" />
        <Field className="sm:col-span-2" label="Default delivery address" value={form.address} onChange={set("address")} error={errors.address} autoComplete="street-address" />
        <Field label="City" value={form.city} onChange={set("city")} error={errors.city} autoComplete="address-level2" />
        <Field label="Birthday" type="date" value={form.birthday} onChange={set("birthday")} error={errors.birthday} hint="We may send a little something." />
        <div className="sm:col-span-2">
          <button className="btn btn-primary" disabled={busy === "profile"}>
            {busy === "profile" ? "Saving…" : "Save details"}
          </button>
        </div>
      </form>
      <form onSubmit={savePassword} className="grid gap-4 border-t hairline pt-10 sm:grid-cols-2">
        <h2 className="font-display text-2xl sm:col-span-2">Change password</h2>
        <div className="sm:col-span-2">
          <PasswordField id="cur-pw" label="Current password" value={pw.current_password} onChange={(e) => setPw({ ...pw, current_password: e.target.value })} error={pwErrors.current_password} />
        </div>
        <div>
          <PasswordField id="np" label="New password" autoComplete="new-password" value={pw.password} onChange={(e) => setPw({ ...pw, password: e.target.value })} error={pwErrors.password} />
          <StrengthMeter value={pw.password} />
        </div>
        <PasswordField id="np2" label="Confirm new password" autoComplete="new-password" value={pw.password_confirmation} onChange={(e) => setPw({ ...pw, password_confirmation: e.target.value })} error={pwErrors.password_confirmation} />
        <div className="sm:col-span-2">
          <button className="btn btn-dark" disabled={busy === "pw"}>
            {busy === "pw" ? "Updating…" : "Update password"}
          </button>
        </div>
      </form>
      <div className="border-t hairline pt-10">
        <button
          className="btn btn-outline"
          onClick={async () => {
            await logout();
            navigate("/");
          }}
        >
          <LogOut size={16} /> Sign out
        </button>
      </div>
    </div>
  );
}

export default function Account() {
  useSeo({ title: "Your account", noindex: true });
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  return (
    <div className="container-page py-8 md:py-12">
      <div className="no-print flex flex-col gap-2 border-b hairline pb-8 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="eyebrow">Your account</p>
          <h1 className="display-md mt-2">Hello, {user.first_name}.</h1>
        </div>
        <button
          onClick={async () => {
            await logout();
            navigate("/");
          }}
          className="btn btn-ghost self-start px-0 text-sm md:self-auto"
        >
          <LogOut size={15} /> Sign out
        </button>
      </div>
      <div className="mt-8 grid gap-10 lg:grid-cols-[220px_1fr]">
        <nav aria-label="Account" className="no-print no-scrollbar -mx-1 flex gap-1 overflow-x-auto px-1 lg:flex-col">
          {NAV.map(([to, label, Icon]) => (
            <NavLink
              key={to}
              to={to ? `/account/${to}` : "/account"}
              end={!to}
              className={({ isActive }) => `flex shrink-0 items-center gap-3 rounded-xs px-3 py-2.5 text-sm transition-colors ${isActive ? "bg-berry text-cream" : "hover:bg-paper"}`}
            >
              <Icon size={17} /> {label}
            </NavLink>
          ))}
        </nav>
        <div className="min-w-0">
          <Routes>
            <Route index element={<Overview />} />
            <Route path="orders" element={<Orders />} />
            <Route path="orders/:number" element={<OrderDetail />} />
            <Route path="designs" element={<Designs />} />
            <Route path="moodboard" element={<Moodboard />} />
            <Route path="celebrations" element={<Celebrations />} />
            <Route path="profile" element={<Profile />} />
            <Route path="*" element={<EmptyState title="Page not found" action={<Link to="/account" className="btn btn-primary">Back to account</Link>} />} />
          </Routes>
        </div>
      </div>
    </div>
  );
}

