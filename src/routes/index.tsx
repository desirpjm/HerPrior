import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { SCENARIOS } from "@/lib/dossier";
import { createClient } from "@supabase/supabase-js";

// Initialize your secure live connection to the 70k codes table
const supabaseUrl = import.meta.env["VITE_SUPABASE_URL"];
const supabaseAnonKey = import.meta.env["VITE_SUPABASE_ANON_KEY"];
// createClient throws when the URL is missing, which would crash the whole page during SSR
export const supabase =
  supabaseUrl && supabaseAnonKey ? createClient(supabaseUrl, supabaseAnonKey) : null;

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

interface ICDResult {
  code: string;
  description: string;
}

function Index() {
  const [text, setText] = useState("");
  const [results, setResults] = useState<ICDResult[]>([]);
  const [loading, setLoading] = useState(false);
  const [hasSearched, setHasSearched] = useState(false);

  const generate = async () => {
    if (!text.trim()) return;
    setLoading(true);
    setHasSearched(true);

    if (!supabase) {
      console.error("Supabase is not configured: set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY");
      setLoading(false);
      setResults([]);
      return;
    }

    // Direct live query straight to your 70k table rows matching the text input
    const { data, error } = await supabase
      .from("icd10_local")
      .select("code, description")
      .ilike("description", `%${text}%`)
      .limit(5);

    setLoading(false);
    if (error) {
      console.error("Database query error:", error.message);
      return;
    }
    setResults(data || []);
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
          <button onClick={() => setText(SCENARIOS.endo || "endometriosis pain")} className="pill">Endometriosis Scenario</button>
          <button onClick={() => setText(SCENARIOS.pots || "dizziness fatigue")} className="pill">POTS/Dysautonomia Scenario</button>
        </div>
      </section>

      <button onClick={generate} disabled={!text.trim() || loading}
        className="btn-hero mt-5 w-full rounded-full py-4 text-base font-semibold shadow-lg disabled:opacity-50">
        {loading ? "Searching 70,000 Codes..." : "Generate Clinical Summary"}
      </button>

      {hasSearched && !loading && (
        <section className="glass mt-6 animate-in fade-in slide-in-from-bottom-4 rounded-3xl p-5 duration-500">
          <h2 className="text-sm font-semibold mb-3">Live Matching Medical Codes:</h2>
          
          {results.length > 0 ? (
            <div className="space-y-3">
              {results.map((res) => (
                <div key={res.code} className="p-4 rounded-2xl bg-card border border-border">
                  <div className="rounded-full bg-primary/15 px-3 py-1 text-xs font-semibold text-primary w-fit mb-1">
                    ICD-10 Code: {res.code}
                  </div>
                  <p className="text-sm font-medium mt-1">{res.description}</p>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm text-muted-foreground p-4 text-center">No exact code matches found for that term in the 70k database. Try searching another symptom description.</p>
          )}

          <h2 className="mt-6 text-sm font-semibold">Physician Checklist Guide</h2>
          <div className="mt-2 p-4 rounded-2xl bg-card border border-border text-sm text-muted-foreground">
            Bring these matched diagnostic categories to your healthcare appointment to request formal evaluation and screenings.
          </div>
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
