import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "HerPrior — Symptoms to ICD-10 Clinical Dossiers" },
      { name: "description", content: "Translate your symptom story into a clinical dossier with ICD-10 codes and physician questions." },
      { property: "og:title", content: "HerPrior — Symptoms to ICD-10 Clinical Dossiers" },
      { property: "og:description", content: "Translate your symptom story into a clinical dossier with ICD-10 codes and physician questions." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Index,
});

type Dossier = { condition: string; code: string; match: number; delay: string; terms: string[]; questions: string[] };

const DOSSIERS: Record<"endo" | "pots", Dossier> = {
  endo: {
    condition: "Endometriosis", code: "N80.0", match: 98, delay: "8.0",
    terms: ["Dysmenorrhea", "Pelvic Pain", "Dyspareunia", "Gastrointestinal Distress"],
    questions: [
      "Could my symptoms indicate deep infiltrating endometriosis?",
      "Would a transvaginal ultrasound or MRI by an endometriosis specialist be appropriate?",
      "Should we consider diagnostic laparoscopy?",
      "Could my bowel symptoms be related to endometrial lesions?",
    ],
  },
  pots: {
    condition: "POTS / Dysautonomia", code: "G90.A", match: 94, delay: "5.9",
    terms: ["Orthostatic Tachycardia", "Presyncope", "Exercise Intolerance", "Chronic Fatigue"],
    questions: [
      "Could we perform an active stand test or tilt table test?",
      "Should we check for hypermobility or autoimmune causes?",
      "Would increased salt and fluid intake be safe for me?",
      "Should I be referred to an autonomic specialist?",
    ],
  },
};

const SCENARIOS = {
  endo: "Every period I get cramps so bad I can't stand up, and painkillers barely help. It hurts during sex, and around my cycle I get bloating, nausea and painful bowel movements. This has been going on since I was a teenager.",
  pots: "When I stand up my heart races and I feel dizzy, like I'm about to faint. I'm exhausted all the time, showers make it worse, and I can't exercise without feeling awful for days.",
};

function Index() {
  const [text, setText] = useState("");
  const [result, setResult] = useState<Dossier | null>(null);
  const [checked, setChecked] = useState<Record<number, boolean>>({});

  const generate = () => {
    const t = text.toLowerCase();
    const score = (words: string[]) => words.reduce((n, w) => n + (t.includes(w) ? 1 : 0), 0);
    const endo = score(["period", "cramp", "sex", "intercourse", "bowel", "bloat", "nausea", "pelvic", "cycle", "menstrual"]);
    const pots = score(["dizzy", "dizz", "faint", "heart rac", "tachy", "lighthead", "standing up", "exercise", "showers"]);
    setResult(pots > endo ? DOSSIERS.pots : DOSSIERS.endo);
    setChecked({});
  };

  return (
    <main className="relative mx-auto min-h-screen max-w-md px-4 pb-16 pt-6">
      <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 h-72 bg-gradient-to-b from-primary/10 to-transparent" />
      <header className="glass sticky top-3 z-10 mb-6 rounded-3xl px-5 py-4">
        <div className="flex items-center gap-2">
          <span className="grid h-7 w-7 place-items-center rounded-full bg-gradient-to-br from-primary-glow to-primary text-sm">🩷</span>
          <span className="inline-block rounded-full bg-primary/15 px-3 py-1 text-xs font-semibold text-primary">HerPrior AI</span>
        </div>
        <h1 className="mt-2 text-2xl font-bold tracking-tight">HerPrior</h1>
        <p className="text-sm text-muted-foreground">Translating patient narratives into ICD-10 medical dossiers.</p>
      </header>

      <section className="glass rounded-3xl p-5">
        <label htmlFor="sym" className="text-sm font-semibold">Describe your symptoms naturally</label>
        <textarea id="sym" value={text} onChange={(e) => setText(e.target.value)} rows={6}
          placeholder="Tell us what you've been feeling, in your own words…"
          className="mt-3 w-full resize-none rounded-2xl border border-border bg-background/60 p-4 text-[15px] outline-none focus:ring-2 focus:ring-ring" />
        <div className="mt-3 flex flex-wrap gap-2">
          <button onClick={() => setText(SCENARIOS.endo)} className="pill">🌸 Endometriosis Scenario</button>
          <button onClick={() => setText(SCENARIOS.pots)} className="pill">⚡ POTS/Dysautonomia Scenario</button>
        </div>
      </section>

      <button onClick={generate} disabled={!text.trim()}
        className="btn-hero mt-5 w-full rounded-full py-4 text-base font-semibold shadow-lg disabled:opacity-50">
        ✨ Generate Clinical Dossier
      </button>

      {result && (
        <section className="glass mt-6 animate-in fade-in slide-in-from-bottom-4 rounded-3xl p-5 duration-500">
          <div className="flex items-center justify-center gap-2 rounded-full bg-primary/15 px-4 py-2 text-center text-sm font-semibold text-primary">
            <span aria-hidden>🩺</span>
            <span>Clinical Correlation: {result.condition} (ICD-10 Code: {result.code})</span>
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
          <p className="mt-4 text-center text-xs text-muted-foreground">Your experience is valid. This dossier supports — not replaces — a conversation with your doctor.</p>
        </section>
      )}
    </main>
  );
}
