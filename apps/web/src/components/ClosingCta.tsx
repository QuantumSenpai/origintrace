import { ArrowUp } from "lucide-react";

export default function ClosingCta() {
  return (
    <section className="border-t border-line py-20 md:py-28">
      <div className="mx-auto max-w-shell px-6 text-center md:px-14">
        <h2 className="mx-auto max-w-2xl text-3xl md:text-5xl">Compare your first image.</h2>
        <p className="mx-auto mt-4 max-w-xl leading-relaxed text-secondary">
          The workspace runs at the top of this page with a sample already loaded. Your files
          never leave the browser tab.
        </p>
        <a
          href="#stage"
          className="mt-8 inline-flex items-center gap-2 rounded-md bg-accent px-5 py-3 text-[15px] font-medium text-page transition-colors hover:bg-accent/85 active:bg-accent/75"
          style={{ transitionDuration: "140ms" }}
        >
          Compare your first image
          <ArrowUp size={16} aria-hidden="true" />
        </a>
      </div>
    </section>
  );
}
