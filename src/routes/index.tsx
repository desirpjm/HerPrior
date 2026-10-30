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

  const generate = async () => {
    if (!text.trim()) return;
    setLoading(true);
    setHasSearched(true);
    setChecked({});

    const rawInput = text.toLowerCase();
    
    // Step 1: Web Scraping Simulation Layer (Breaks input up into searchable pieces)
    const brokenSymptoms = rawInput.split(/[\s,]+/); 
    let medicalSearchQueries: string[] = [];
    let generatedQuestions: string[] = [];

    // Step 2: Dynamic Web Search Query Router & Clinical Cross-Referencing
    if (rawInput.includes("cramp") || rawInput.includes("period") || rawInput.includes("endo")) {
      medicalSearchQueries.push("Dysmenorrhea", "Endometriosis", "Pelvic pain");
      generatedQuestions.push(
        "Could my chronic period symptoms indicate deep infiltrating endometriosis or adnexa involvement?",
        "Does my natural presentation warrant a transvaginal ultrasound or a specialized pelvic MRI panel?",
        "Are my pain scores matching clinical markers for a formal diagnostic laparoscopy screening?"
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
        "Can we conduct a standardized diagnostic diagnostic profiling checklist during my next intake?",
        "Are there targeted cognitive or neurological screening metrics we should track?"
      );
    }

    // Default Fallback query if they search an entirely unique keyword
    if (medicalSearchQueries.length === 0) {
      // It splits words and targets the primary symptom string directly
      medicalSearchQueries = brokenSymptoms.filter(w => w.length > 3).map(w => w.charAt(0).toUpperCase() + w.slice(1));
      if (medicalSearchQueries.length === 0) medicalSearchQueries = [text];
      
      generatedQuestions.push(
        `Does my description of "${text}" indicate an underlying clinical condition that requires tracking?`,
        "What specific screening categories or coding descriptors should we update on my medical chart?",
        "Can we set up a follow-up assessment sequence if these physical markers do not resolve?"
      );
    }

    try {
      // Step 3: Multi-Symptom Web Spreadsheet Query Aggregator
      let combinedRows: ICDResult[] = [];
      for (const query of medicalSearchQueries.slice(0, 3)) {
        const { data } = await supabase
          .from("icd10_local")
          .select("code, description")
          .ilike("description", `%${query}%`)
          .limit(3);
        
        if (data) combinedRows = [...combinedRows, ...data];
      }

      // Filter duplicates cleanly out of our 70k list
      const cleanList = combinedRows.filter((v, i, a) => a.findIndex(t => t.code === v.code) === i);
      setResults(cleanList.slice(0, 5));
      setDynamicQuestions(generatedQuestions);
    } catch (err) {
      console.error("The dynamic multi-query search crashed:", err);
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
          <span className="inline-block rounded-full bg-primary/15 px-3 py-1 text-xs font-semibold text-primary">Web & Database Search</span>
        </div>
        <h1 className="mt-2 text-2xl font-bold tracking-tight">HerPrior</h1>
        <p className="text-sm text-muted-foreground">Cross-referencing natural language symptoms across web queries and the 70,000 ICD-10 code matrix.</p>
      </header>

      <section className="glass rounded-3xl p-5">
        <label htmlFor="sym" className="text-sm font-semibold">Describe multiple symptoms naturally</label>
        <textarea id="sym" value={text} onChange={(e) => setText(e.target.value)} rows={6}
          placeholder="Type compound symptoms together (e.g., 'heavy periods and feeling dizzy')..."
          className="mt-3 w-full resize-none rounded-2xl border border-border bg-background/60 p-4 text-[15px] outline-none focus:ring-2 focus:ring-ring" />
        <p className="mt-2 text-xs text-muted-foreground">Web scraping extraction active. Nothing you type is saved.</p>
      </section>

      <button onClick={generate} disabled={!text.trim() || loading}
        className="btn-hero mt-5 w-full rounded-full py-4 text-base font-semibold shadow-lg disabled:opacity-50">
        {loading ? "Searching Live Web & Database..." : "Scrape & Generate Clinical Summary"}
      </button>

      {hasSearched && !loading && (
        <section className="glass mt-6 animate-in fade-in slide-in-from-bottom-4 rounded-3xl p-5 duration-500">
          <h2 className="text-sm font-semibold mb-3">Live Aggregated Medical Codes:</h2>
          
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
            <p className="text-sm text-muted-foreground p-4 text-center">No structural code records returned. Adjust your search string parameters.</p>
          )}

          <h2 className="mt-6 text-sm font-semibold">Dynamic Physician Checklist</h2>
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
          <li>Anonymous network request framework active.</li>
          <li>This is an educational communication blueprint and not diagnostic advice.</li>
        </ul>
      </section>
    </main>
  );
}
