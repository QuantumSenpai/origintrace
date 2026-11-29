import { ArrowRight, Fingerprint, GitCompareArrows, Scale } from "lucide-react";

const FACTS = [
  {
    icon: Fingerprint,
    title: "What a fingerprint records",
    body: "The file's dimensions, format, and size, read directly from the image. It is a record of the file itself, not a proof of ownership.",
  },
  {
    icon: GitCompareArrows,
    title: "What a comparison shows",
    body: "The edited result next to your original, with the metadata of both files, so you can review the visible changes yourself.",
  },
  {
    icon: Scale,
    title: "What it does not decide",
    body: "A comparison does not determine infringement, and a fingerprint does not prove ownership. It gives you a clear record to review and share.",
  },
];

export default function EvidenceInfo() {
  return (
    <section id="evidence" tabIndex={-1} className="py-24 md:py-32">
      <div className="mx-auto grid max-w-shell gap-12 px-6 lg:grid-cols-[1fr_1.1fr] lg:gap-20">
        <div data-reveal>
          <p className="font-meta uppercase text-accent">Evidence, plainly</p>
          <h2 className="mt-3 text-3xl md:text-5xl">A record you can actually read</h2>
          <p className="mt-5 max-w-md leading-relaxed text-secondary">
            Provenance only helps if it is legible. OriginTrace keeps the facts about a file
            and its edit in one place, states what is measured, and states what is not.
          </p>
          <a
            href="#compare"
            className="group mt-9 inline-flex items-center gap-2 rounded-md bg-accent px-5 py-3 text-[15px] font-medium text-page transition-colors hover:bg-accent/85 active:bg-accent/75"
          >
            Compare images
            <ArrowRight
              size={16}
              className="transition-transform duration-200 group-hover:translate-x-0.5"
              aria-hidden="true"
            />
          </a>
        </div>

        <ul className="flex flex-col gap-4">
          {FACTS.map((fact) => {
            const Icon = fact.icon;
            return (
              <li
                key={fact.title}
                data-reveal
                className="flex gap-5 rounded-lg border border-line bg-surface p-6"
              >
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-md border border-line bg-inset text-secondary">
                  <Icon size={18} aria-hidden="true" />
                </span>
                <div>
                  <h3 className="text-lg">{fact.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-secondary">{fact.body}</p>
                </div>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
