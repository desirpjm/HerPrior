import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { createClient } from "@supabase/supabase-js";

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;
export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "HerPrior — Describe Your Symptoms in Standard Medical Terms" },
      { name: "description", content: "Write about your symptoms in your own words and get them described in standard medical terms (ICD-10 codes) to share with your doctor. Nothing is stored." },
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
  const [dynamicQuestions, setDynamicQuestions] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [hasSearched, setHasSearched] = useState(false);
  const [checked, setChecked] = useState<Record<number, boolean>>({});

  // Creates an official public query link directly to the NIH MedlinePlus Registry
  const nihSearchUrl = `https://nih.gov{encodeURIComponent(text)}&affiliate=medlineplus`;

  const generate = async () => {
    if (!text.trim()) return;
    setLoading(true);
    setHasSearched(true);
    setChecked({});

    const rawInput = text.toLowerCase();
    const brokenSymptoms = rawInput.split(/[\s,]+/); 
    let medicalSearchQueries: string[] = [];
    let generatedQuestions: string[] = [];

    if (rawInput.includes("cramp") || rawInput.includes("period") || rawInput.includes("endo")) {
      medicalSearchQueries.push("Dysmenorrhea", "Endometriosis", "Pelvic pain");
      generatedQuestions.push(
        "Does my symptom history warrant an exploratory screening or pelvic ultrasound for Endometriosis?",
        "Could we evaluate if these cycle-linked pain levels align with chronic pelvic conditions?",
        "Are there targeted pain management protocols we can look into rather than just masking the symptoms?"
      );
    }
    
    if (rawInput.includes("dizzy") || rawInput.includes("heart") || rawInput.includes("stand") || rawInput.includes("pots")) {
      medicalSearchQueries.push("Tachycardia", "Autonomic nervous system", "Syncope");
      generatedQuestions.push(
        "Can we perform an active orthostatic stand check or a Tilt Table test in the clinic today?",
        "Could these symptoms point toward Postural Orthostatic Tachycardia Syndrome (POTS)?",
        "Should we review my hemodynamic response to rule out underlying autonomic dysfunction?"
      );
    }

    if (rawInput.includes("adhd") || rawInput.includes("focus") || rawInput.includes("brain")) {
      medicalSearchQueries.push("Attention deficit", "Hyperkinetic disorders", "Cognitive");
      generatedQuestions.push(
        "Could these executive function struggles point toward an adult female presentation of ADHD?",
        "Can we conduct a standardized diagnostic profiling checklist during my next intake?",
        "Are there targeted cognitive or neurological screening metrics we should track?"
      );
    }

    if (medicalSearchQueries.length === 0) {
      medicalSearchQueries = brokenSymptoms.filter(w => w.length > 3).map(w => w.charAt(0).toUpperCase() + w.slice(1));
      if (medicalSearchQueries.length === 0) medicalSearchQueries = [text];
      
      generatedQuestions.push(
        "Does my natural description of these symptoms warrant standard clinical indexing or specific diagnostic profiling?",
        "What specific screening categories or diagnostic codes should we add to my medical chart today?",
        "Can we set up a follow-up assessment sequence if these physical markers do not resolve?"
      );
    }

    try {
      let combinedRows: ICDResult[] = [];
      for (const query of medicalSearchQueries.slice(0, 3)) {
        const { data } = await supabase
          .from("icd10_local")
          .select("code, description")
          .ilike("description", `%${query}%`)
          .limit(3);
        
        if (data) combinedRows = [...combinedRows, ...data];
      }

      const cleanList = combinedRows.filter((v, i, a) => a.findIndex(t => t.code === v.code) === i);
      setResults(cleanList.slice(0, 5));
      setDynamicQuestions(generatedQuestions);
    } catch (err) {
      console.error("Query failed:", err);
    } finally {
      setLoading(false);
    }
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

      <button onClick={generate} disabled={!text.trim() || loading}
        className="btn-hero mt-5 w-full rounded-full py-4 text-base font-semibold shadow-lg disabled:opacity-50">
        {loading ? "Translating Symptoms..." : "Generate Clinical Summary"}
      </button>

      {hasSearched && !loading && (
        <section className="glass mt-6 animate-in fade-in slide-in-from-bottom-4 rounded-3xl p-5 duration-500">
          
          {/* WARM AND SUPPORTIVE NIH LINK BLOCK */}
          <div className="mb-6 p-4 rounded-2xl bg-blue-50 border border-blue-100 text-sm">
            <h3 className="font-bold text-blue-900 flex items-center gap-1.5">
              💡 Explore NIH Health Guides
            </h3>
            <p className="text-xs text-blue-700 mt-1 mb-3">
              Read trusted, official health resources and articles from the National Institutes of Health regarding what you're experiencing.
            </p>
            <a href={nihSearchUrl} target="_blank" rel="noopener noreferrer"
              className="inline-block text-center w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2.5 px-4 rounded-xl text-xs transition-all shadow-sm">
              Read Official NIH Information →
            </a>
          </div>

          <h2 className="text-sm font-semibold mb-3">Live Matching Medical Codes:</h2>
          {results.length > 0 ? (
            <div className="space-y-3 mb-6">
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
            <p className="text-sm text-muted-foreground p-4 text-center mb-6">No exact code matches found. Try describing your symptoms using slightly different words, or use the health guides link above.</p>
          )}

          <h2 className="text-sm font-semibold">Physician Checklist Guide</h2>
          <ul className="mt-2 divide-y divide-border overflow-hidden rounded-2xl bg-card border border-border">
            {dynamicQuestions.map((q, i) => (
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
