"use client";

import { AnimatePresence, motion } from "framer-motion";
import { cn } from "@/lib/utils";
import { durations, easing } from "@/lib/motion";

export type TimelineStep = {
  id: number;
  label: string;
  detail: string;
};

type TimelineProps = {
  steps: TimelineStep[];
  selectedId: number | null;
  onSelect: (id: number) => void;
};

export default function Timeline({ steps, selectedId, onSelect }: TimelineProps) {
  const selected = steps.find((step) => step.id === selectedId) ?? null;
  const selectedIndex = selected ? steps.indexOf(selected) : -1;

  return (
    <div className="mt-10 border-t border-line pt-6">
      <h3 className="text-sm font-medium text-primary">Evidence timeline</h3>
      <div className="mt-4 grid gap-6 md:grid-cols-[230px_1fr]">
        {steps.length === 0 ? (
          <p className="font-meta text-secondary/80">
            Load an image to start the timeline.
          </p>
        ) : (
          <ol>
            <AnimatePresence initial={false}>
              {steps.map((step, index) => (
                <motion.li
                  key={step.id}
                  initial={{ opacity: 0, y: -6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: durations.control, ease: easing.standard }}
                  className="relative"
                >
                  {index < steps.length - 1 && (
                    <span
                      aria-hidden="true"
                      className={cn(
                        "absolute left-[5px] top-5 h-[calc(100%-14px)] w-px transition-colors duration-200",
                        index < selectedIndex ? "bg-accent" : "bg-line",
                      )}
                    />
                  )}
                  <button
                    type="button"
                    onClick={() => onSelect(step.id)}
                    aria-current={step.id === selectedId}
                    className="group flex w-full items-start gap-3 py-1.5 text-left"
                  >
                    <span
                      aria-hidden="true"
                      className={cn(
                        "mt-[7px] h-[11px] w-[11px] shrink-0 rounded-full border-2 transition-colors duration-200",
                        step.id === selectedId
                          ? "border-accent bg-accent"
                          : "border-line bg-surface group-hover:border-secondary",
                      )}
                    />
                    <span
                      className={cn(
                        "text-sm transition-colors duration-200",
                        step.id === selectedId
                          ? "text-primary"
                          : "text-secondary group-hover:text-primary",
                      )}
                    >
                      {step.label}
                    </span>
                  </button>
                </motion.li>
              ))}
            </AnimatePresence>
          </ol>
        )}
        <div
          className="min-h-[92px] rounded-md border border-line bg-inset/60 p-4"
          aria-live="polite"
        >
          <AnimatePresence mode="wait" initial={false}>
            {selected ? (
              <motion.div
                key={selected.id}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                transition={{ duration: durations.control, ease: easing.standard }}
              >
                <p className="text-sm text-primary">{selected.label}</p>
                <p className="mt-2 font-meta leading-relaxed text-secondary">
                  {selected.detail}
                </p>
              </motion.div>
            ) : (
              <motion.p
                key="empty"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: durations.control }}
                className="font-meta text-secondary/70"
              >
                Select a step to read its detail.
              </motion.p>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
