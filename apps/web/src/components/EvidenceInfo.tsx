import { FileClock, FileSearch, Fingerprint, Scale } from "lucide-react";

const FACTS = [
  {
    icon: Fingerprint,
    title: "What file details show",
    body: "Dimensions, format, and byte size, read from the file itself. They describe the file exactly, but they do not say who made it.",
  },
  {
    icon: FileSearch,
    title: "What a verified comparison shows",
    body: "When the edit is generated in your browser, the before-and-after pair, transform settings, and output bytes are known facts. Comparisons of two files you upload show differences only; similarity scoring is planned.",
  },
  {
    icon: FileClock,
    title: "What a timestamp would record",
    body: "A future timestamp records when evidence was captured, so a reviewer can tell when the record was made. It cannot establish authorship.",
  },
  {
    icon: Scale,
    title: "What it does not decide",
    body: "Evidence does not determine infringement and a fingerprint does not prove ownership. It gives a creator a clear record to review and act on.",
  },
];

const PLAN = [
  "Prior-copy checks against a registered library",
  "Creator-reviewed reporting, drafted and submitted as separate steps",
  "Audio evidence support",
  "A private evidence record for each comparison",
];

export default function EvidenceInfo() {
  return (
    <section id="evidence" tabIndex={-1} className="bg-surface py-20 md:py-28">
      <div className="mx-auto max-w-shell px-6 md:px-14">
        <div className="mb-10 max-w-2xl">
          <p className="font-meta uppercase text-accent">Every copy leaves a trace.</p>
          <h2 className="mt-3 text-3xl md:text-5xl">What the evidence tells you</h2>
          <p className="mt-4 leading-relaxed text-secondary">
            The workspace states what is measured and what is not. Here is the same honesty
            at the product level.
          </p>
        </div>

        <ul className="grid gap-4 md:grid-cols-2">
          {FACTS.map((fact) => {
            const Icon = fact.icon;
            return (
              <li key={fact.title} className="rounded-lg border border-line bg-inset/50 p-6">
                <span className="flex h-9 w-9 items-center justify-center rounded-md border border-line bg-page/60 text-secondary">
                  <Icon size={16} aria-hidden="true" />
                </span>
                <h3 className="mt-4 text-lg">{fact.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-secondary">{fact.body}</p>
              </li>
            );
          })}
        </ul>

        <div className="mt-6 grid gap-4 lg:grid-cols-[1fr_1fr]">
          <div className="rounded-lg border border-line bg-inset/50 p-6">
            <span className="rounded-sm border border-line px-2 py-1 font-meta uppercase text-secondary">
              Planned
            </span>
            <h3 className="mt-4 text-lg">The report outline</h3>
            <p className="mt-2 text-sm leading-relaxed text-secondary">
              A report assembles the evidence pair, the edit notes behind each output, and a
              source link or file details where available. You review the draft before
              anything is submitted.
            </p>
            <ul className="mt-4 space-y-2">
              {PLAN.map((item) => (
                <li key={item} className="flex items-start gap-2.5 text-sm text-secondary">
                  <span
                    aria-hidden="true"
                    className="mt-[9px] h-1 w-3 shrink-0 bg-line"
                  />
                  {item}
                </li>
              ))}
            </ul>
          </div>
          <div className="rounded-lg border border-line bg-inset/50 p-6">
            <span className="rounded-sm border border-line px-2 py-1 font-meta uppercase text-review">
              Review states
            </span>
            <h3 className="mt-4 text-lg">Amber means you should look</h3>
            <p className="mt-2 text-sm leading-relaxed text-secondary">
              Planned actions, unverified comparisons, and review states use an amber label.
              Nothing in this page presents an unverified result as a conclusion, and no
              comparison here claims to detect infringement automatically.
            </p>
            <p className="mt-3 font-meta text-secondary/80">
              If a provider-backed comparison ships later, this page will state where the
              selected files are sent before any upload happens.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
