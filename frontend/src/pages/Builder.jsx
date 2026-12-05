import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { AnimatePresence, motion } from "motion/react";
import { ArrowLeft, ArrowRight, Check, ImagePlus, RotateCcw, Upload, X, Bookmark, Send, ShoppingBag } from "lucide-react";
import toast from "react-hot-toast";
import api, { errorMessage, fieldErrors, mediaUrl } from "../lib/api";
import { useFetch } from "../hooks/useFetch";
import { useLocalStorage } from "../hooks/useLocalStorage";
import { useShop } from "../context/ShopContext";
import { useAuth } from "../context/AuthContext";
import { useSeo } from "../lib/seo";
import { formatDate, formatPeso, todayPlus } from "../lib/format";
import { DEFAULT_CONFIG, apiConfig, describe, estimate } from "../lib/builder";
import { ErrorState, Field, Modal, SuccessSeal } from "../components/ui";
import { LoadingScreen } from "../components/brand/Brand";
import CakePreview from "../components/builder/CakePreview";

const STEPS = [
  { id: "base", label: "Shape & size" },
  { id: "flavor", label: "Flavour & filling" },
  { id: "finish", label: "Frosting & palette" },
  { id: "decor", label: "Decoration" },
  { id: "details", label: "Details" },
  { id: "review", label: "Review" },
];

function Tile({ active, onClick, title, meta, note, children }) {
  return (
    <button type="button" className="tile h-full" aria-pressed={active} onClick={onClick}>
      {active && (
        <span className="absolute top-2.5 right-2.5 grid h-5 w-5 place-items-center rounded-full bg-berry text-cream">
          <Check size={12} />
        </span>
      )}
      {children}
      <span className="pr-6 font-medium leading-snug">{title}</span>
      {note && <span className="text-xs text-cocoa-soft">{note}</span>}
      {meta && <span className="mt-auto pt-1 text-xs font-semibold text-berry">{meta}</span>}
    </button>
  );
}

const plus = (n) => (n > 0 ? `+${formatPeso(n)}` : "Included");

function Group({ title, hint, children, cols = "grid-cols-2 sm:grid-cols-3" }) {
  return (
    <fieldset className="mb-10">
      <legend className="mb-1 font-display text-2xl">{title}</legend>
      {hint && <p className="mb-4 text-sm text-cocoa-soft">{hint}</p>}
      <div className={`mt-4 grid gap-2.5 ${cols}`}>{children}</div>
    </fieldset>
  );
}

function ReferenceUpload({ mediaId, onChange }) {
  const input = useRef(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);
  const upload = async (file) => {
    if (!file) return;
    setError(null);
    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) return setError("Please choose a JPG, PNG or WebP image.");
    if (file.size > 3 * 1024 * 1024) return setError("Images must be 3 MB or smaller.");
    const body = new FormData();
    body.append("file", file);
    body.append("purpose", "reference");
    setBusy(true);
    try {
      const { data } = await api.post("/uploads", body, { headers: { "Content-Type": "multipart/form-data" } });
      onChange(data.id);
      toast.success("Reference image attached");
    } catch (e) {
      setError(errorMessage(e, "We couldn't upload that image."));
    } finally {
      setBusy(false);
      if (input.current) input.current.value = "";
    }
  };
  return (
    <div>
      <p className="field-label">Reference image (optional)</p>
      {mediaId ? (
        <div className="flex items-center gap-4 rounded-sm border hairline bg-paper/60 p-3">
          <img src={mediaUrl(`/api/media/${mediaId}`)} alt="Your uploaded reference" className="h-20 w-20 rounded-xs object-cover" />
          <div className="flex-1 text-sm">
            <p className="font-medium">Reference attached</p>
            <p className="text-cocoa-soft">We'll interpret it in our own hand-finished style.</p>
          </div>
          <button type="button" className="grid h-10 w-10 place-items-center rounded-full hover:bg-cream" onClick={() => onChange(null)} aria-label="Remove reference image">
            <X size={18} />
          </button>
        </div>
      ) : (
        <label
          className="flex cursor-pointer flex-col items-center justify-center gap-2 rounded-sm border border-dashed border-cocoa/30 bg-paper/40 px-6 py-8 text-center hover:border-berry"
          onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => {
            e.preventDefault();
            upload(e.dataTransfer.files?.[0]);
          }}
        >
          {busy ? <Upload className="animate-pulse text-berry" /> : <ImagePlus className="text-berry" />}
          <span className="text-sm font-medium">{busy ? "Uploading…" : "Drop an image or browse"}</span>
          <span className="text-xs text-cocoa-soft">JPG, PNG or WebP · up to 3 MB · please only upload photos you have the right to share</span>
          <input ref={input} type="file" accept="image/jpeg,image/png,image/webp" className="sr-only" onChange={(e) => upload(e.target.files?.[0])} />
        </label>
      )}
      {error && <p className="field-error">{error}</p>}
    </div>
  );
}

function QuoteForm({ config, mediaId, eventDate, onDone }) {
  const { user } = useAuth();
  const [form, setForm] = useState({ name: user ? `${user.first_name} ${user.last_name}` : "", email: user?.email || "", phone: user?.phone_number || "" });
  const [errors, setErrors] = useState({});
  const [busy, setBusy] = useState(false);
  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setErrors({});
    try {
      const { data } = await api.post("/custom-cakes", { ...form, phone: form.phone || null, config: apiConfig(config), event_date: eventDate, reference_media_id: mediaId || null });
      onDone(data.request);
    } catch (err) {
      setErrors(fieldErrors(err));
      toast.error(errorMessage(err));
    } finally {
      setBusy(false);
    }
  };
  return (
    <form onSubmit={submit} className="space-y-4">
      <p className="text-sm text-cocoa-soft">
        We'll review your design for {formatDate(eventDate)} and reply with a confirmed quote within one business day. Nothing is charged now.
      </p>
      <Field label="Your name" required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} error={errors.name} autoComplete="name" />
      <Field label="Email" type="email" required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} error={errors.email} autoComplete="email" />
      <Field label="Mobile number" type="tel" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} error={errors.phone} placeholder="0917 123 4567" autoComplete="tel" />
      {errors.event_date && <p className="field-error">{errors.event_date}</p>}
      <button className="btn btn-primary w-full" disabled={busy}>
        {busy ? "Sending…" : "Send for a quote"}
      </button>
    </form>
  );
}

export default function Builder() {
  useSeo({ title: "Design Your Dream Cake", description: "Build a custom cake layer by layer — shape, size, flavour, filling, frosting, palette and decoration — with a live price and illustrative preview." });
  const { data: o, loading, error, reload } = useFetch("/builder-options");
  const [params] = useSearchParams();
  const [config, setConfig] = useLocalStorage("wr_builder_draft", DEFAULT_CONFIG);
  const [mediaId, setMediaId] = useLocalStorage("wr_builder_ref", null);
  const [eventDate, setEventDate] = useState(todayPlus(4));
  const [step, setStep] = useState(0);
  const [server, setServer] = useState(null);
  const [quoteOpen, setQuoteOpen] = useState(false);
  const [submitted, setSubmitted] = useState(null);
  const { addToCart } = useShop();
  const { user } = useAuth();
  const navigate = useNavigate();
  const top = useRef(null);
  const previewRef = useRef(null);
  const [previewOut, setPreviewOut] = useState(false);

  // Phones: once the big preview scrolls under the header, pin a small live copy so every pick stays visible.
  useEffect(() => {
    const el = previewRef.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setPreviewOut(!e.isIntersecting && e.boundingClientRect.top < 80), { rootMargin: "-80px 0px 0px 0px", threshold: 0.25 });
    io.observe(el);
    return () => io.disconnect();
  }, [loading, error]);

  // Allow deep links like /design-your-cake?flavor=ube-macapuno&occasion=Wedding
  useEffect(() => {
    const patch = {};
    for (const k of ["flavor", "occasion", "palette", "decoration", "size", "shape"]) if (params.get(k)) patch[k] = params.get(k);
    if (Object.keys(patch).length) setConfig((c) => ({ ...c, ...patch }));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const set = (patch) => setConfig((c) => ({ ...c, ...patch }));
  const price = useMemo(() => estimate(config, o), [config, o]);
  const info = useMemo(() => describe(config, o), [config, o]);
  const minDate = todayPlus(o?.min_lead_days || 3);
  const pairs = o?.flavors?.find((f) => f.id === config.flavor)?.pairs || [];

  // Authoritative server price on the review step.
  useEffect(() => {
    if (STEPS[step].id !== "review" || !o) return;
    setServer(null);
    api
      .post("/custom-cakes/price", { config: apiConfig(config) })
      .then((r) => setServer(r.data))
      .catch((e) => toast.error(errorMessage(e)));
  }, [step, config, o]);

  const go = (n) => {
    setStep(Math.max(0, Math.min(STEPS.length - 1, n)));
    top.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  if (loading) return <LoadingScreen label="Laying out the studio…" />;
  if (error) return <div className="container-page py-20"><ErrorState message={error} onRetry={reload} /></div>;

  const toggleTopping = (id) => set({ toppings: config.toppings.includes(id) ? config.toppings.filter((t) => t !== id) : [...config.toppings, id] });
  const dateValid = eventDate >= minDate;
  const msgTooLong = (config.message || "").length > (o.message_max || 40);

  const addToBag = () => {
    const total = server?.total ?? price.total;
    addToCart({
      type: "custom",
      config: apiConfig(config),
      referenceMediaId: mediaId,
      name: `Custom ${info.shape?.toLowerCase() || ""} cake`.replace(/\s+/g, " "),
      details: [info.size, info.flavor, info.decoration].filter(Boolean).join(" · "),
      swatch: info.paletteColors,
      message: config.message?.trim() || null,
      unitPrice: total,
      quantity: 1,
    });
  };

  const saveToMoodboard = async () => {
    if (!user) {
      toast("Sign in to save designs to your moodboard.");
      return navigate("/login", { state: { from: "/design-your-cake" } });
    }
    try {
      await api.post("/me/moodboard", { type: "style", title: `${info.size} ${info.flavor} design`, data: { config: apiConfig(config), colors: info.paletteColors, estimate: price.total }, media_id: mediaId || null });
      toast.success("Design pinned to your moodboard");
    } catch (e) {
      toast.error(errorMessage(e));
    }
  };

  const reset = () => {
    setConfig(DEFAULT_CONFIG);
    setMediaId(null);
    setStep(0);
  };

  const current = STEPS[step].id;

  return (
    <div ref={top} className="scroll-mt-24">
      <div className="container-page pt-8 pb-6 md:pt-12">
        <p className="eyebrow mb-3">Design studio</p>
        <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <h1 className="display-lg">
            Design your <em className="text-berry italic">dream cake.</em>
          </h1>
          <button onClick={reset} className="btn btn-ghost self-start px-0 text-sm md:self-auto">
            <RotateCcw size={15} /> Start over
          </button>
        </div>
        {/* step indicator */}
        <nav aria-label="Design steps" className="no-scrollbar mt-8 -mx-1 overflow-x-auto">
          <ol className="flex min-w-max gap-1 border-b hairline">
            {STEPS.map((s, i) => (
              <li key={s.id}>
                <button
                  onClick={() => go(i)}
                  aria-current={i === step ? "step" : undefined}
                  className={`relative px-3 pt-1 pb-3 text-sm whitespace-nowrap transition-colors ${i === step ? "font-semibold text-berry" : i < step ? "text-cocoa" : "text-cocoa-soft"}`}
                >
                  <span className="mr-1.5 font-display">{String(i + 1).padStart(2, "0")}</span>
                  {s.label}
                  {i === step && <motion.span layoutId="step-underline" className="absolute inset-x-2 -bottom-px h-0.5 bg-berry" />}
                </button>
              </li>
            ))}
          </ol>
        </nav>
      </div>

      <div className="container-page grid gap-8 pb-28 grid-cols-1 lg:grid-cols-12 lg:gap-14 lg:pb-16">
        {/* preview */}
        <aside className="lg:col-span-5" aria-label="Preview and price">
          <div className="lg:sticky lg:top-28">
            <div ref={previewRef} className="relative overflow-hidden rounded-sm bg-rose-soft/70 px-4 pt-10 pb-4 sm:px-8">
              <span className="badge absolute top-3 left-3 bg-cream text-berry">Illustrative preview</span>
              <CakePreview config={config} options={o} className="mx-auto max-w-md" />
              <p className="mt-1 text-center text-xs text-cocoa-soft">
                {[info.shape, info.layers, info.frosting, info.palette, info.decoration].filter(Boolean).join(" · ")}
              </p>
            </div>
            <AnimatePresence>
              {previewOut && (
                <motion.div
                  initial={{ y: -10, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  exit={{ y: -10, opacity: 0 }}
                  transition={{ duration: 0.2 }}
                  className="fixed inset-x-0 top-[68px] z-30 border-b hairline bg-cream/95 shadow-[0_10px_24px_-16px_rgb(73_51_44/.6)] backdrop-blur md:top-20 lg:hidden"
                >
                  <div className="container-page flex items-center gap-3 py-1.5">
                    <button type="button" onClick={() => previewRef.current?.scrollIntoView({ behavior: "smooth", block: "center" })} className="w-28 shrink-0 rounded-xs bg-rose-soft/70 px-1 sm:w-36" aria-label="Show the full preview">
                      <CakePreview config={config} options={o} showLabel={false} showInside={false} />
                    </button>
                    <div className="min-w-0 flex-1 text-xs leading-snug">
                      <p className="font-display text-lg tabular-nums">{formatPeso(price.total)}</p>
                      <p className="truncate text-cocoa-soft">{[info.shape, info.size, info.layers].filter(Boolean).join(" · ")}</p>
                      <p className="truncate text-cocoa-soft">{[info.flavor, info.filling].filter(Boolean).join(" · ")}</p>
                      <p className="truncate text-cocoa-soft">{[info.frosting, info.palette].filter(Boolean).join(" · ")}</p>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
            <div className="mt-4 flex items-end justify-between gap-4 border-b hairline pb-4">
              <div>
                <p className="text-xs tracking-[0.18em] text-cocoa-soft uppercase">Estimated price</p>
                <motion.p key={price.total} initial={{ opacity: 0.4, y: 4 }} animate={{ opacity: 1, y: 0 }} className="font-display text-4xl tabular-nums" aria-live="polite">
                  {formatPeso(price.total)}
                </motion.p>
              </div>
              <p className="text-right text-sm text-cocoa-soft">
                {info.size} · serves {info.servings}
                <br />
                {info.flavor}
              </p>
            </div>
            <details className="mt-3 text-sm">
              <summary className="cursor-pointer text-cocoa-soft hover:text-berry">See price breakdown</summary>
              <ul className="mt-3 space-y-1.5">
                {price.breakdown.map((l) => (
                  <li key={l.label} className="flex justify-between gap-4">
                    <span className="text-cocoa-soft">{l.label}</span>
                    <span className="tabular-nums">{formatPeso(l.amount)}</span>
                  </li>
                ))}
              </ul>
            </details>
          </div>
        </aside>

        {/* steps */}
        <section className="lg:col-span-7" aria-live="polite">
          <AnimatePresence mode="wait">
            <motion.div key={current} initial={{ opacity: 0, x: 16 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -16 }} transition={{ duration: 0.25 }}>
              {current === "base" && (
                <>
                  <Group title="Shape">
                    {o.shapes.map((s) => (
                      <Tile key={s.id} active={config.shape === s.id} onClick={() => set({ shape: s.id })} title={s.label} note={s.note} meta={plus(s.price)} />
                    ))}
                  </Group>
                  <Group title="Size" hint="Not sure? Our size guide matches sizes to guest counts.">
                    {o.sizes.map((s) => (
                      <Tile key={s.id} active={config.size === s.id} onClick={() => set({ size: s.id })} title={s.label} note={`Serves ${s.servings}`} meta={formatPeso(s.price)} />
                    ))}
                  </Group>
                  <Group title="Layers" cols="grid-cols-3">
                    {o.layers.map((l) => (
                      <Tile key={l.id} active={Number(config.layers) === l.id} onClick={() => set({ layers: l.id })} title={l.label} meta={l.multiplier ? `+${Math.round(l.multiplier * 100)}% of base` : "Included"} />
                    ))}
                  </Group>
                </>
              )}

              {current === "flavor" && (
                <>
                  <Group title="Sponge flavour" hint="Price adds scale with larger sizes." cols="grid-cols-1 sm:grid-cols-2">
                    {o.flavors.map((f) => (
                      <Tile key={f.id} active={config.flavor === f.id} onClick={() => set({ flavor: f.id })} title={f.label} note={`${f.notes} · ${f.texture}`} meta={plus(f.price)} />
                    ))}
                  </Group>
                  <Group title="Filling" hint={pairs.length ? "Fillings marked ✦ pair beautifully with your sponge." : undefined}>
                    {o.fillings.map((f) => (
                      <Tile key={f.id} active={config.filling === f.id} onClick={() => set({ filling: f.id })} title={`${pairs.includes(f.id) ? "✦ " : ""}${f.label}`} meta={plus(f.price)} />
                    ))}
                  </Group>
                </>
              )}

              {current === "finish" && (
                <>
                  <Group title="Frosting">
                    {o.frostings.map((f) => (
                      <Tile key={f.id} active={config.frosting === f.id} onClick={() => set({ frosting: f.id })} title={f.label} meta={plus(f.price)} />
                    ))}
                  </Group>
                  <Group title="Colour palette" cols="grid-cols-2 sm:grid-cols-4">
                    {o.palettes.map((p) => (
                      <Tile key={p.id} active={config.palette === p.id} onClick={() => set({ palette: p.id })} title={p.label}>
                        <span className="mb-2 flex h-10 overflow-hidden rounded-xs border hairline" aria-hidden="true">
                          {p.colors.map((c) => (
                            <span key={c} className="flex-1" style={{ background: c }} />
                          ))}
                        </span>
                      </Tile>
                    ))}
                  </Group>
                </>
              )}

              {current === "decor" && (
                <>
                  <Group title="Decoration style" cols="grid-cols-1 sm:grid-cols-2">
                    {o.decorations.map((d) => (
                      <Tile key={d.id} active={config.decoration === d.id} onClick={() => set({ decoration: d.id })} title={d.label} note={d.note} meta={d.price ? `+${formatPeso(d.price)} × size` : "Included"} />
                    ))}
                  </Group>
                  <fieldset className="mb-10">
                    <legend className="mb-4 font-display text-2xl">Toppings</legend>
                    <div className="flex flex-wrap gap-2">
                      {o.toppings.map((t) => (
                        <button key={t.id} type="button" className="chip" aria-pressed={config.toppings.includes(t.id)} onClick={() => toggleTopping(t.id)}>
                          {config.toppings.includes(t.id) && <Check size={13} />} {t.label} <span className="opacity-70">+{formatPeso(t.price)}</span>
                        </button>
                      ))}
                    </div>
                  </fieldset>
                </>
              )}

              {current === "details" && (
                <div className="space-y-7">
                  <fieldset>
                    <legend className="mb-4 font-display text-2xl">What are we celebrating?</legend>
                    <div className="flex flex-wrap gap-2">
                      {o.occasions.map((oc) => (
                        <button key={oc} type="button" className="chip" aria-pressed={config.occasion === oc} onClick={() => set({ occasion: oc })}>
                          {oc}
                        </button>
                      ))}
                    </div>
                  </fieldset>
                  <Field
                    label="Message on the cake"
                    value={config.message}
                    maxLength={o.message_max}
                    onChange={(e) => set({ message: e.target.value })}
                    placeholder="Happy 30th, Bea"
                    hint={`${(config.message || "").length}/${o.message_max} characters`}
                    error={msgTooLong ? "That message is a little long." : undefined}
                  />
                  <Field
                    label="Celebration date"
                    type="date"
                    min={minDate}
                    value={eventDate}
                    onChange={(e) => setEventDate(e.target.value)}
                    hint={`Custom designs need at least ${o.min_lead_days} days — earliest is ${formatDate(minDate)}.`}
                    error={!dateValid ? `Please choose ${formatDate(minDate)} or later.` : undefined}
                  />
                  <Field
                    label="Special instructions"
                    as="textarea"
                    rows={4}
                    maxLength={1000}
                    value={config.instructions}
                    onChange={(e) => set({ instructions: e.target.value })}
                    placeholder="Colours to match, allergies, the story behind the cake…"
                  />
                  <ReferenceUpload mediaId={mediaId} onChange={setMediaId} />
                </div>
              )}

              {current === "review" && (
                <div>
                  <h2 className="font-display text-3xl">Review your design</h2>
                  <p className="mt-2 text-cocoa-soft">Check every detail. You can jump back to any step above.</p>
                  <dl className="mt-8 divide-y hairline border-y hairline">
                    {[
                      ["Shape & size", `${info.shape} · ${info.size} (serves ${info.servings}) · ${info.layers}`, 0],
                      ["Flavour", `${info.flavor} with ${info.filling}`, 1],
                      ["Finish", `${info.frosting} · ${info.palette} palette`, 2],
                      ["Decoration", [info.decoration, ...info.toppings].join(", "), 3],
                      ["Occasion", config.occasion, 4],
                      ["Message", config.message ? `“${config.message}”` : "None", 4],
                      ["Date", formatDate(eventDate), 4],
                      ["Instructions", config.instructions || "None", 4],
                      ["Reference", mediaId ? "Image attached" : "None", 4],
                    ].map(([k, v, s]) => (
                      <div key={k} className="grid grid-cols-[7.5rem_1fr_auto] items-start gap-3 py-3.5 text-sm sm:grid-cols-[9rem_1fr_auto]">
                        <dt className="text-cocoa-soft">{k}</dt>
                        <dd>{v}</dd>
                        <button className="text-xs text-berry underline underline-offset-4" onClick={() => go(s)}>
                          Edit
                        </button>
                      </div>
                    ))}
                  </dl>

                  <div className="mt-8 rounded-sm bg-paper p-6">
                    <p className="eyebrow mb-3">Studio price</p>
                    {server ? (
                      <>
                        <ul className="space-y-1.5 text-sm">
                          {server.breakdown.map((l) => (
                            <li key={l.label} className="flex justify-between">
                              <span className="text-cocoa-soft">{l.label}</span>
                              <span className="tabular-nums">{formatPeso(l.amount)}</span>
                            </li>
                          ))}
                        </ul>
                        <p className="mt-4 flex items-baseline justify-between border-t hairline pt-4">
                          <span>Total per cake</span>
                          <span className="font-display text-3xl tabular-nums">{formatPeso(server.total)}</span>
                        </p>
                      </>
                    ) : (
                      <div className="skeleton h-24 rounded-xs" />
                    )}
                    <p className="mt-3 text-xs text-cocoa-soft">Delivery and any vouchers are added at checkout. Complex designs may be adjusted after our team reviews them — we'll always ask first.</p>
                  </div>

                  {(!dateValid || msgTooLong) && <p className="field-error mt-4">Please fix the highlighted details before continuing.</p>}

                  <div className="mt-8 grid gap-3 sm:grid-cols-2">
                    <button className="btn btn-primary" onClick={addToBag} disabled={!server || msgTooLong}>
                      <ShoppingBag size={16} /> Add to bag
                    </button>
                    <button className="btn btn-outline" onClick={() => setQuoteOpen(true)} disabled={!dateValid || msgTooLong}>
                      <Send size={16} /> Request a quote instead
                    </button>
                  </div>
                  <button className="btn btn-ghost mt-3 px-0 text-sm" onClick={saveToMoodboard}>
                    <Bookmark size={15} /> Save design to my moodboard
                  </button>
                </div>
              )}
            </motion.div>
          </AnimatePresence>

          {/* step nav */}
          <div className="fixed inset-x-0 bottom-[58px] z-30 border-t hairline bg-cream/95 px-4 py-3 backdrop-blur md:bottom-0 lg:static lg:mt-6 lg:border-0 lg:bg-transparent lg:p-0 lg:backdrop-blur-none">
            <div className="flex items-center gap-3">
              <button className="btn btn-outline" onClick={() => go(step - 1)} disabled={step === 0} aria-label="Previous step">
                <ArrowLeft size={16} /> <span className="hidden sm:inline">Back</span>
              </button>
              <p className="flex-1 text-center font-display text-xl tabular-nums lg:hidden">{formatPeso(price.total)}</p>
              {step < STEPS.length - 1 && (
                <button className="btn btn-primary lg:ml-auto" onClick={() => go(step + 1)}>
                  Next: {STEPS[step + 1].label} <ArrowRight size={16} />
                </button>
              )}
            </div>
          </div>
        </section>
      </div>

      <Modal open={quoteOpen} onClose={() => setQuoteOpen(false)} title={submitted ? "Request received" : "Request a quote"}>
        {submitted ? (
          <div className="text-center">
            <div className="flex justify-center">
              <SuccessSeal />
            </div>
            <p className="mt-5 font-display text-2xl">Thank you — your design is with us.</p>
            <p className="mt-2 text-cocoa-soft">
              Reference <strong className="text-berry">{submitted.reference_code}</strong>. We'll email {submitted.email} with a confirmed quote within one business day.
            </p>
            <div className="mt-6 grid gap-3 sm:grid-cols-2">
              <Link to="/shop" className="btn btn-outline">
                Keep browsing
              </Link>
              <button
                className="btn btn-primary"
                onClick={() => {
                  setQuoteOpen(false);
                  setSubmitted(null);
                  reset();
                }}
              >
                Design another
              </button>
            </div>
          </div>
        ) : (
          <QuoteForm config={config} mediaId={mediaId} eventDate={eventDate} onDone={setSubmitted} />
        )}
      </Modal>
    </div>
  );
}
