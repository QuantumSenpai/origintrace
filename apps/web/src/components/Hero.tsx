import { ArrowRight } from "lucide-react";
import HeroStage from "@/components/HeroStage";

export default function Hero() {
  return (
    <section id="hero" tabIndex={-1} className="pb-20 pt-36 md:pb-24 md:pt-44">
      <div className="mx-auto grid max-w-shell items-center gap-14 px-6 lg:grid-cols-[1.05fr_0.95fr] lg:gap-16">
        <div data-reveal>
          <p className="font-meta uppercase text-accent">Creator provenance</p>
          <h1 className="mt-4 text-5xl leading-[1.04] sm:text-6xl lg:text-[4.25rem]">
            Every copy leaves a trace.
          </h1>
          <p className="mt-6 max-w-md text-lg leading-relaxed text-secondary">
            Compare an original image with an edited copy, see exactly what changed, and keep
            the evidence together.
          </p>
          <div className="mt-9 flex flex-wrap items-center gap-4">
            <a
              href="#compare"
              className="group inline-flex items-center gap-2 rounded-md bg-accent px-5 py-3 text-[15px] font-medium text-page transition-colors hover:bg-accent/85 active:bg-accent/75"
            >
              Compare images
              <ArrowRight
                size={16}
                className="transition-transform duration-200 group-hover:translate-x-0.5"
                aria-hidden="true"
              />
            </a>
            <a
              href="#walkthrough"
              className="inline-flex items-center rounded-md border border-line px-5 py-3 text-[15px] text-primary transition-colors hover:border-accent/60 hover:bg-inset"
            >
              See how it works
            </a>
          </div>
          <p className="mt-7 font-meta text-secondary">
            Runs in your browser · JPG, PNG, WebP · Nothing is uploaded
          </p>
        </div>
        <HeroStage />
      </div>
    </section>
  );
}
