import { createFileRoute, Link } from "@tanstack/react-router";
import { useState, type ReactNode } from "react";
import { Skeleton } from "@/components/ui/skeleton";

export const Route = createFileRoute("/components")({
  head: () => ({
    meta: [
      { title: "HerPrior — Design Showcase" },
      { name: "description", content: "Every HerPrior card, button, empty state, loading skeleton and modal in active, disabled and error states." },
      { property: "og:title", content: "HerPrior — Design Showcase" },
      { property: "og:description", content: "HerPrior interface pieces in every state." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Showcase,
});

const STATES = ["Active", "Disabled", "Error"] as const;
type S = (typeof STATES)[number];

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="mt-8">
      <h2 className="mb-3 text-lg font-bold tracking-tight">{title}</h2>
      <div className="grid gap-4">{children}</div>
    </section>
  );
}

function Label({ s }: { s: S }) {
  const tone = s === "Error" ? "bg-destructive/15 text-destructive" : s === "Disabled" ? "bg-muted text-muted-foreground" : "bg-primary/15 text-primary";
  return <span className={`mb-2 inline-block rounded-full px-3 py-1 text-xs font-semibold ${tone}`}>{s}</span>;
}

function SummaryCard({ s }: { s: S }) {
  if (s === "Error")
    return (
      <div className="glass rounded-3xl border-2 border-destructive/40 p-5">
        <p className="font-semibold text-destructive">We couldn't create your summary</p>
        <p className="mt-1 text-sm text-muted-foreground">Please add a little more detail about your symptoms and try again.</p>
      </div>
    );
  return (
    <div className={`glass rounded-3xl p-5 ${s === "Disabled" ? "pointer-events-none opacity-50" : ""}`} aria-disabled={s === "Disabled"}>
      <div className="rounded-full bg-primary/15 px-3 py-1.5 text-xs font-semibold text-primary">Clinical Correlation: Endometriosis (ICD-10 Code: N80.0)</div>
      <div className="mt-4 grid grid-cols-2 gap-3">
        <div className="rounded-2xl bg-background/60 p-3"><p className="text-2xl font-bold">98%</p><p className="text-xs text-muted-foreground">Correlation Match</p></div>
        <div className="rounded-2xl bg-background/60 p-3"><p className="text-2xl font-bold">8.0</p><p className="text-xs text-muted-foreground">Years Avg Diagnostic Delay</p></div>
      </div>
    </div>
  );
}

function Checkbox({ s }: { s: S }) {
  const [on, setOn] = useState(true);
  return (
    <button disabled={s === "Disabled"} onClick={() => setOn(!on)}
      className={`glass flex w-full items-center gap-3 rounded-3xl p-4 text-left text-sm disabled:opacity-50 ${s === "Error" ? "border-2 border-destructive/40" : ""}`}>
      <span className={`grid h-6 w-6 shrink-0 place-items-center rounded-full border-2 ${s === "Error" ? "border-destructive" : on ? "border-primary bg-primary text-primary-foreground" : "border-border"}`}>{on && s !== "Error" ? "✓" : ""}</span>
      <span>Could my symptoms indicate deep infiltrating endometriosis?{s === "Error" && <span className="block text-xs text-destructive">Couldn't save this answer.</span>}</span>
    </button>
  );
}

function Buttons({ s }: { s: S }) {
  const d = s === "Disabled";
  const err = s === "Error" ? "ring-2 ring-destructive" : "";
  return (
    <div className="flex flex-wrap gap-2">
      <button disabled={d} className={`btn-hero rounded-full px-5 py-3 text-sm font-semibold disabled:opacity-50 ${err}`}>{s === "Error" ? "Try again" : "Generate Clinical Summary"}</button>
      <button disabled={d} className={`rounded-full border border-border bg-background/70 px-4 py-2.5 text-sm font-medium hover:bg-accent disabled:opacity-50 ${err}`}>Period pain example</button>
      <span className={`rounded-full px-3 py-1.5 text-xs font-semibold ${d ? "bg-muted text-muted-foreground" : s === "Error" ? "bg-destructive/15 text-destructive" : "bg-primary/15 text-primary"}`}>Dysmenorrhea</span>
    </div>
  );
}

function Empty({ s }: { s: S }) {
  const msg = { Active: ["No summary yet", "Describe your symptoms above, then tap Generate."], Disabled: ["Summary unavailable", "Type something first to unlock this."], Error: ["No clear match found", "Try describing when it happens and how it feels."] }[s];
  return (
    <div className={`glass rounded-3xl border-2 border-dashed p-8 text-center ${s === "Error" ? "border-destructive/40" : "border-border"} ${s === "Disabled" ? "opacity-50" : ""}`}>
      <p className={`font-semibold ${s === "Error" ? "text-destructive" : ""}`}>{msg[0]}</p>
      <p className="mt-1 text-sm text-muted-foreground">{msg[1]}</p>
    </div>
  );
}

function Loading({ s }: { s: S }) {
  if (s === "Error")
    return <div className="glass rounded-3xl p-5"><p className="text-sm font-semibold text-destructive">Loading took too long. Please try again.</p></div>;
  return (
    <div className={`glass space-y-3 rounded-3xl p-5 ${s === "Disabled" ? "opacity-50 [&_*]:animate-none" : ""}`}>
      <Skeleton className="h-6 w-3/4 rounded-full" />
      <div className="grid grid-cols-2 gap-3"><Skeleton className="h-16 rounded-2xl" /><Skeleton className="h-16 rounded-2xl" /></div>
      <Skeleton className="h-4 w-full" /><Skeleton className="h-4 w-2/3" />
    </div>
  );
}

function Modal({ s }: { s: S }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button disabled={s === "Disabled"} onClick={() => setOpen(true)}
        className="rounded-full border border-border bg-background/70 px-4 py-2.5 text-sm font-medium hover:bg-accent disabled:opacity-50">
        {s === "Disabled" ? "Modal unavailable" : `Open ${s.toLowerCase()} modal`}
      </button>
      {open && (
        <div role="dialog" aria-modal className="fixed inset-0 z-50 grid place-items-center bg-foreground/30 p-4 backdrop-blur-sm" onClick={() => setOpen(false)}>
          <div className={`glass w-full max-w-sm rounded-3xl p-6 ${s === "Error" ? "border-2 border-destructive/40" : ""}`} onClick={(e) => e.stopPropagation()}>
            <h3 className={`text-lg font-bold ${s === "Error" ? "text-destructive" : ""}`}>{s === "Error" ? "Something went wrong" : "Important to know"}</h3>
            <p className="mt-2 text-sm text-muted-foreground">
              {s === "Error" ? "We couldn't finish that. Your words were not stored." : "Nothing is stored. This isn't a medical diagnosis — it helps your doctor evaluate you."}
            </p>
            <button onClick={() => setOpen(false)} className="btn-hero mt-5 w-full rounded-full py-3 text-sm font-semibold">{s === "Error" ? "Try again" : "Got it"}</button>
          </div>
        </div>
      )}
    </>
  );
}

const ROWS: [string, (p: { s: S }) => ReactNode][] = [
  ["Cards", SummaryCard], ["Checklist items", Checkbox], ["Buttons & tags", Buttons],
  ["Empty states", Empty], ["Loading skeletons", Loading], ["Modals", Modal],
];

function Showcase() {
  return (
    <main className="mx-auto min-h-screen max-w-md px-4 pb-16 pt-6">
      <header className="glass rounded-3xl px-5 py-4">
        <h1 className="text-2xl font-bold tracking-tight">Design Showcase</h1>
        <p className="text-sm text-muted-foreground">Every HerPrior piece in active, disabled and error states.</p>
        <Link to="/" className="mt-2 inline-block text-sm font-semibold text-primary">← Back to HerPrior</Link>
      </header>
      {ROWS.map(([title, C]) => (
        <Section key={title} title={title}>
          {STATES.map((s) => <div key={s}><Label s={s} /><C s={s} /></div>)}
        </Section>
      ))}
    </main>
  );
}
