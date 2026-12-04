import { useState } from "react";
import { Link } from "react-router-dom";
import { AnimatePresence, motion } from "motion/react";
import { ArrowLeft, ArrowRight, Check, RotateCcw, Sparkles } from "lucide-react";
import api, { errorMessage } from "../lib/api";
import { useSeo } from "../lib/seo";
import { OCCASIONS } from "../lib/content";
import { EmptyState, ErrorState } from "../components/ui";
import { ProductCard } from "../components/shop/ProductCard";
import { Ornament } from "../components/brand/Brand";

const QUESTIONS = [
  { id: "occasion", q: "What are we celebrating?", options: OCCASIONS.map((o) => [o.value, o.label]) },
  {
    id: "guests",
    q: "How many people will share it?",
    options: [
      [3, "Just us (2–4)"],
      [10, "Small gathering (5–10)"],
      [16, "A proper party (11–18)"],
      [26, "Big celebration (19–28)"],
      [40, "Everyone's invited (29+)"],
    ],
  },
  {
    id: "budget",
    q: "What's your budget?",
    options: [
      ["under-1000", "Under ₱1,000"],
      ["1000-2000", "₱1,000 – ₱2,000"],
      ["2000-3500", "₱2,000 – ₱3,500"],
      ["3500-plus", "₱3,500 and up"],
    ],
  },
  { id: "flavor", q: "Which flavour makes you happiest?", options: ["Vanilla", "Chocolate", "Ube", "Mango", "Matcha", "Caramel", "Strawberry", "Pistachio", "Red Velvet", "Lemon"].map((f) => [f, f]) },
  {
    id: "style",
    q: "Pick a look.",
    options: [
      ["minimalist", "Clean & minimalist"],
      ["korean", "Korean lunchbox"],
      ["vintage", "Vintage piping"],
      ["floral", "Floral & romantic"],
      ["coquette", "Coquette bows"],
      ["elegant", "Classic & elegant"],
      ["playful", "Bright & playful"],
      ["rustic", "Rustic & homey"],
    ],
  },
  {
    id: "dietary",
    q: "Anything we should know?",
    multi: true,
    options: [
      ["less-sweet", "Less sweet, please"],
      ["nut-free", "No nuts"],
      ["egg-free", "Egg-free if possible"],
      ["gluten-aware", "Gluten-aware"],
    ],
  },
];

export default function Quiz() {
  useSeo({ title: "Find Your Perfect Cake", description: "Answer six quick questions about your celebration and taste — we'll recommend the cakes that fit." });
  const [i, setI] = useState(0);
  const [answers, setAnswers] = useState({ dietary: [] });
  const [results, setResults] = useState(null);
  const [error, setError] = useState(null);
  const [busy, setBusy] = useState(false);
  const q = QUESTIONS[i];

  const finish = async (final = answers) => {
    setBusy(true);
    setError(null);
    try {
      const { data } = await api.post("/recommendations", final);
      setResults(data.results);
    } catch (e) {
      setError(errorMessage(e));
    } finally {
      setBusy(false);
    }
  };

  const choose = (value) => {
    if (q.multi) {
      const cur = answers[q.id] || [];
      setAnswers({ ...answers, [q.id]: cur.includes(value) ? cur.filter((v) => v !== value) : [...cur, value] });
      return;
    }
    const next = { ...answers, [q.id]: value };
    setAnswers(next);
    setTimeout(() => setI((n) => Math.min(n + 1, QUESTIONS.length - 1)), 180);
  };

  const restart = () => {
    setAnswers({ dietary: [] });
    setResults(null);
    setI(0);
  };

  if (results) {
    return (
      <div className="container-page py-12 md:py-16">
        <div className="text-center">
          <Ornament />
          <p className="eyebrow mt-6">Your shortlist</p>
          <h1 className="display-lg mt-3">
            Cakes made for <em className="text-berry italic">your</em> celebration.
          </h1>
          <button onClick={restart} className="btn btn-ghost mt-4">
            <RotateCcw size={15} /> Retake the quiz
          </button>
        </div>
        {results.length === 0 ? (
          <EmptyState
            title="Nothing matched every answer"
            action={
              <Link to={`/design-your-cake?occasion=${encodeURIComponent(answers.occasion || "")}`} className="btn btn-primary">
                Design Your Dream Cake
              </Link>
            }
          >
            That usually means you have something very specific in mind — the Design Studio is perfect for that.
          </EmptyState>
        ) : (
          <div className="mt-12 grid grid-cols-2 gap-x-4 gap-y-12 md:gap-x-6 lg:grid-cols-3">
            {results.map((r, idx) => (
              <motion.div key={r.product.id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: idx * 0.08 }}>
                {idx === 0 && <span className="badge mb-3 bg-berry text-cream">Best match</span>}
                <ProductCard product={r.product} />
                <ul className="mt-3 space-y-1">
                  {r.reasons.slice(0, 3).map((reason) => (
                    <li key={reason} className="flex items-start gap-1.5 text-xs text-cocoa-soft">
                      <Check size={13} className="mt-0.5 shrink-0 text-success" /> {reason}
                    </li>
                  ))}
                </ul>
              </motion.div>
            ))}
          </div>
        )}
        <div className="mt-16 rounded-sm bg-cocoa p-8 text-center text-cream md:p-12">
          <p className="font-display text-3xl">Not quite it?</p>
          <p className="mx-auto mt-2 max-w-md text-cream/75">Start from your answers in the Design Studio and make every choice yourself.</p>
          <Link to={`/design-your-cake?occasion=${encodeURIComponent(answers.occasion || "Birthday")}`} className="btn btn-light mt-6">
            Design Your Dream Cake <Sparkles size={16} />
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="container-page max-w-3xl py-12 md:py-20">
      <p className="eyebrow">Find your perfect cake</p>
      <div className="mt-6 flex items-center gap-4">
        <div className="h-1 flex-1 overflow-hidden rounded-full bg-linen" role="progressbar" aria-valuenow={i + 1} aria-valuemin={1} aria-valuemax={QUESTIONS.length} aria-label="Quiz progress">
          <motion.div className="h-full bg-berry" animate={{ width: `${((i + 1) / QUESTIONS.length) * 100}%` }} />
        </div>
        <span className="text-sm text-cocoa-soft tabular-nums">
          {i + 1} / {QUESTIONS.length}
        </span>
      </div>
      <AnimatePresence mode="wait">
        <motion.fieldset key={q.id} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -12 }} transition={{ duration: 0.3 }} className="mt-10">
          <legend className="display-md">{q.q}</legend>
          {q.multi && <p className="mt-2 text-cocoa-soft">Choose any that apply, or skip.</p>}
          <div className="mt-8 grid gap-2.5 sm:grid-cols-2">
            {q.options.map(([value, label]) => {
              const active = q.multi ? (answers[q.id] || []).includes(value) : answers[q.id] === value;
              return (
                <button key={value} type="button" className="tile min-h-14 flex-row items-center justify-between text-base" aria-pressed={active} onClick={() => choose(value)}>
                  {label}
                  {active && <Check size={18} className="text-berry" />}
                </button>
              );
            })}
          </div>
        </motion.fieldset>
      </AnimatePresence>
      {error && (
        <div className="mt-6">
          <ErrorState message={error} onRetry={() => finish()} />
        </div>
      )}
      <div className="mt-10 flex items-center justify-between">
        <button className="btn btn-ghost px-0" onClick={() => setI(i - 1)} disabled={i === 0}>
          <ArrowLeft size={16} /> Back
        </button>
        {i < QUESTIONS.length - 1 ? (
          <button className="btn btn-outline" onClick={() => setI(i + 1)}>
            {answers[q.id] ? "Next" : "Skip"} <ArrowRight size={16} />
          </button>
        ) : (
          <button className="btn btn-primary" onClick={() => finish()} disabled={busy}>
            {busy ? "Finding matches…" : "See my cakes"} <Sparkles size={16} />
          </button>
        )}
      </div>
    </div>
  );
}
