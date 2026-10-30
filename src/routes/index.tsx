import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { SUMMARIES, type Summary, SCENARIOS, pickCondition } from "@/lib/dossier";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "HerPrior — Describe Your Symptoms in Standard Medical Terms" },
      { name: "description", content: "Write about your symptoms in your own words and get them described in standard medical terms (ICD-10 codes) to share with your doctor. Nothing is stored." },
      { property: "og:title", content: "HerPrior — Describe Your Symptoms in Standard Medical Terms" },
      { property: "og:description", content: "Write about your symptoms in your own words and get them described in standard medical terms (ICD-10 codes) to share with your doctor. Nothing is stored." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Index,
});

function Index() {
  const [text, setText] = useState("");
  const [result, setResult] = useState<Summary | null>(null);
  const [checked, setChecked] = useState<Record<number, boolean>>({});

  const generate = () => {
    setResult(SUMMARIES[pickCondition(text)]);
    setChecked({});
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
        <div className="mt-3 flex flex-wrap gap-2">
          <button onClick={() => setText(SCENARIOS.endo)} className="pill">Endometriosis Scenario</button>
          <button onClick={() => setText(SCENARIOS.pots)} className="pill">POTS/Dysautonomia Scenario</button>
        </div>
      </section>

      <button onClick={generate} disabled={!text.trim()}
        className="btn-hero mt-5 w-full rounded-full py-4 text-base font-semibold shadow-lg disabled:opacity-50">
        Generate Clinical Summary
      </button>

      {result && (
        <section className="glass mt-6 animate-in fade-in slide-in-from-bottom-4 rounded-3xl p-5 duration-500">
          <div className="rounded-full bg-primary/15 px-4 py-2 text-center text-sm font-semibold text-primary">
            Clinical Correlation: {result.condition} (ICD-10 Code: {result.code})
          </div>
          <div className="mt-5 grid grid-cols-2 gap-3">
            <div className="flex flex-col items-center rounded-3xl bg-background/70 p-4">
              <div className="ring-metric grid h-20 w-20 place-items-center rounded-full" style={{ ["--p" as string]: `${result.match}%` }}>
                <div className="grid h-16 w-16 place-items-center rounded-full bg-card text-lg font-bold">{result.match}%</div>
              </div>
              <p className="mt-2 text-center text-xs text-muted-foreground">Correlation Match</p>
            </div>
            <div className="flex flex-col items-center justify-center rounded-3xl bg-background/70 p-4">
              <p className="text-4xl font-bold text-primary">{result.delay}</p>
              <p className="mt-1 text-center text-xs text-muted-foreground">Years Avg Diagnostic Delay</p>
            </div>
          </div>

          <h2 className="mt-6 text-sm font-semibold">Translated Terms</h2>
          <div className="mt-2 flex flex-wrap gap-2">
            {result.terms.map((t) => <span key={t} className="rounded-full border border-primary/30 bg-card px-3 py-1.5 text-sm">{t}</span>)}
          </div>

          <h2 className="mt-6 text-sm font-semibold">Physician Checklist</h2>
          <ul className="mt-2 divide-y divide-border overflow-hidden rounded-2xl bg-card">
            {result.questions.map((q, i) => (
              <li key={q}>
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
