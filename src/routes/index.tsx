import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";

import { SCENARIOS, SUMMARIES, pickCondition, type ConditionKey } from "@/lib/dossier";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "HerPrior — Describe Your Symptoms in Standard Medical Terms" },
      { name: "description", content: "Write about your symptoms in your own words and get them described in standard medical terms (ICD-10 codes) to share with your doctor. Nothing is stored." },
    ],
  }),
  component: Index,
});

function Index() {
  const [text, setText] = useState("");
  const [summary, setSummary] = useState<(typeof SUMMARIES)[ConditionKey] | null>(null);
  const [loading, setLoading] = useState(false);
  const [hasSearched, setHasSearched] = useState(false);
  const [checked, setChecked] = useState<Record<number, boolean>>({});

  const fill = (key: ConditionKey) => {
    setText(SCENARIOS[key]);
    setSummary(null);
    setHasSearched(false);
    setChecked({});
  };

  const generate = async () => {
    if (!text.trim()) return;
    setLoading(true);
    setHasSearched(true);
    setChecked({});
    // All matching happens on your device — nothing is sent or stored.
    const match = SUMMARIES[pickCondition(text)];
    setSummary(match);
    setLoading(false);
  };

  return (
    <main className="relative mx-auto min-h-screen max-w-md px-4 pb-16 pt-6">
      <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 h-72 bg-gradient-to-b from-primary/10 to-transparent" />
      <header className="glass sticky top-3 z-10 mb-6 rounded-3xl px-5 py-4">
        <div className="flex items-center gap-2">
          <span className="grid h-7 w-7 place-items-center rounded-full bg-gradient-to-br from-primary-glow to-primary text-xs font-bold text-primary-foreground">HP</span>
          <span className="inline-block rounded-full bg-primary/15 px-3 py-1 text-xs font-semibold text-primary">Symptom Translator</span>
        </div>
        <h1 className="mt-2 text-2xl font-bold tracking-tight">HerPrior</h1>
        <p className="text-sm text-muted-foreground">Describing your symptoms in standard medical terms (ICD-10 codes) to share with your doctor.</p>
      </header>

      <section className="glass rounded-3xl p-5">
        <label htmlFor="sym" className="text-sm font-semibold">Describe your symptoms naturally</label>
        <textarea id="sym" value={text} onChange={(e) => setText(e.target.value)} rows={6}
          placeholder="Tell us what you've been feeling, in your own words…"
          className="mt-3 w-full resize-none rounded-2xl border border-border bg-background/60 p-4 text-[15px] outline-none focus:ring-2 focus:ring-ring" />
        <p className="mt-2 text-xs text-muted-foreground">Nothing you write here is stored.</p>
      </section>

      <div className="mt-4 flex gap-2">
        <button onClick={() => fill("endo")} className="flex-1 rounded-full border border-border bg-background/70 px-4 py-2.5 text-sm font-medium transition hover:bg-accent">
          Period pain example
        </button>
        <button onClick={() => fill("pots")} className="flex-1 rounded-full border border-border bg-background/70 px-4 py-2.5 text-sm font-medium transition hover:bg-accent">
          Dizziness example
        </button>
      </div>

      <button onClick={generate} disabled={!text.trim() || loading}
        className="btn-hero mt-5 w-full rounded-full py-4 text-base font-semibold shadow-lg disabled:opacity-50">
        {loading ? "Translating Symptoms..." : "Generate Clinical Summary"}
      </button>

      {hasSearched && !loading && summary && (
        <section className="glass mt-6 animate-in fade-in slide-in-from-bottom-4 rounded-3xl p-5 duration-500">
          <div className="rounded-full bg-primary/15 px-3 py-1.5 text-xs font-semibold text-primary">
            Clinical Correlation: {summary.condition} (ICD-10 Code: {summary.code})
          </div>

          <div className="mt-4 grid grid-cols-2 gap-3">
            <div className="rounded-2xl bg-card border border-border p-4 text-center">
              <p className="text-2xl font-bold text-primary">{summary.match}%</p>
              <p className="mt-1 text-xs text-muted-foreground">Correlation Match</p>
            </div>
            <div className="rounded-2xl bg-card border border-border p-4 text-center">
              <p className="text-2xl font-bold text-primary">{summary.delay}</p>
              <p className="mt-1 text-xs text-muted-foreground">Years Avg Diagnostic Delay</p>
            </div>
          </div>

          <h2 className="mt-6 text-sm font-semibold">Translated Terms</h2>
          <div className="mt-2 flex flex-wrap gap-2">
            {summary.terms.map((term) => (
              <span key={term} className="rounded-full bg-primary/10 px-3 py-1 text-xs font-medium text-primary">{term}</span>
            ))}
          </div>

          <h2 className="mt-6 text-sm font-semibold">Physician Checklist Guide</h2>
          <ul className="mt-2 divide-y divide-border overflow-hidden rounded-2xl bg-card border border-border">
            {summary.questions.map((q, i) => (
              <li key={i}>
                <button onClick={() => setChecked((c) => ({ ...c, [i]: !c[i] }))} className="flex w-full items-start gap-3 p-4 text-left text-sm">
                  <span className={`mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full border-2 transition ${checked[i] ? "border-primary bg-primary text-primary-foreground" : "border-border"}`}>
                    {checked[i] && "✓"}
                  </span>
                  <span className={checked[i] ? "text-muted-foreground line-through" : ""}>{q}</span>
                </button>
              </li>
            ))}
          </ul>
        </section>
      )}

      <section className="glass mt-6 rounded-3xl p-5">
        <h2 className="text-sm font-semibold">Important to know</h2>
        <ul className="mt-2 space-y-1.5 text-sm text-muted-foreground">
          <li>Nothing you write is stored.</li>
          <li>This is not a medical diagnosis.</li>
          <li>It describes your symptoms using standard medical terms (like ICD-10 code N80.0) so your human doctor can evaluate you without dismissing your pain.</li>
        </ul>
      </section>
    </main>
  );
}
