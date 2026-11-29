"use client";

import { useEffect, useRef } from "react";
import { ArrowRight, FileText, Fingerprint, GitCompareArrows, ScanSearch } from "lucide-react";
import { gsap } from "@/lib/motion";

const STEPS = [
  {
    icon: Fingerprint,
    title: "Register a work",
    desc: "Upload your original image and record its fingerprint: dimensions, format, and file size.",
    note: "In the full product, this fingerprint is stored with your work.",
    link: null,
  },
  {
    icon: GitCompareArrows,
    title: "Compare a suspected copy",
    desc: "Open the comparison, choose your original and the suspected copy, and apply the edit you suspect.",
    note: null,
    link: { href: "#compare", label: "Try the comparison" },
  },
  {
    icon: ScanSearch,
    title: "Review the evidence",
    desc: "Read the side-by-side result and the evidence timeline to see exactly what changed between the files.",
    note: "In the full product, similarity checks join this review.",
    link: null,
  },
  {
    icon: FileText,
    title: "Prepare a notice",
    desc: "Collect the evidence into a platform report that you review before anything is sent.",
    note: "In the full product, notices are prepared for you to send.",
    link: null,
  },
];

export default function Walkthrough() {
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const context = gsap.context(() => {
      if (reduced) return;
      const root = rootRef.current;
      if (!root) return;
      const list = root.querySelector("[data-step-list]");
      const connector = root.querySelector("[data-connector]");
      const cards = root.querySelectorAll("[data-step-card]");
      if (!list) return;
      if (cards.length > 0) {
        gsap.from(cards, {
          opacity: 0,
          y: 20,
          duration: 0.44,
          stagger: 0.08,
          ease: "power2.out",
          scrollTrigger: { trigger: list, start: "top 85%", once: true },
        });
      }
      if (connector) {
        gsap.from(connector, {
          scaleX: 0,
          duration: 0.8,
          ease: "power2.out",
          scrollTrigger: { trigger: list, start: "top 75%", once: true },
        });
      }
    }, rootRef);
    return () => context.revert();
  }, []);

  return (
    <section id="walkthrough" tabIndex={-1} className="bg-surface py-24 md:py-32">
      <div ref={rootRef} className="mx-auto max-w-shell px-6">
        <div data-reveal className="mb-14 max-w-2xl">
          <p className="font-meta uppercase text-accent">How it works</p>
          <h2 className="mt-3 text-3xl md:text-5xl">From original to prepared notice</h2>
          <p className="mt-4 leading-relaxed text-secondary">
            Four steps take a creator from a raw file to evidence they can act on. The
            comparison below runs today; the rest of the pipeline is in development.
          </p>
        </div>

        <div className="relative">
          <span
            data-connector
            aria-hidden="true"
            className="absolute left-6 right-6 top-[44px] hidden h-px origin-left bg-line md:block"
          />
          <ul data-step-list className="relative grid gap-5 md:grid-cols-2 lg:grid-cols-4">
            {STEPS.map((step) => {
              const Icon = step.icon;
              return (
                <li
                  key={step.title}
                  data-step-card
                  className="flex flex-col rounded-lg border border-line bg-surface p-6 transition-colors hover:border-accent/40"
                >
                  <span className="flex h-10 w-10 items-center justify-center rounded-md border border-line bg-inset text-secondary">
                    <Icon size={18} aria-hidden="true" />
                  </span>
                  <h3 className="mt-5 text-lg">{step.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-secondary">{step.desc}</p>
                  {step.link && (
                    <a
                      href={step.link.href}
                      className="group mt-4 inline-flex items-center gap-1.5 text-sm text-accent underline-offset-4 hover:underline"
                    >
                      {step.link.label}
                      <ArrowRight
                        size={14}
                        className="transition-transform duration-200 group-hover:translate-x-0.5"
                        aria-hidden="true"
                      />
                    </a>
                  )}
                  {step.note && (
                    <p className="mt-4 font-meta text-secondary/80">{step.note}</p>
                  )}
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    </section>
  );
}
