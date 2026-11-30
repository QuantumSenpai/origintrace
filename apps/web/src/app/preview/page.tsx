import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import WorkedExample from "@/components/WorkedExample";

export const metadata: Metadata = {
  title: "Comparison example | OriginTrace",
  description: "See how a square crop changes the bundled City Lights thumbnail.",
};

export default function PreviewPage() {
  return (
    <main id="main" tabIndex={-1} className="site-shell py-12 sm:py-16">
      <header className="mb-8 flex flex-wrap items-end justify-between gap-5">
        <div>
          <h1 className="text-4xl font-normal sm:text-5xl">Thumbnail crop example</h1>
          <p className="mt-3 max-w-md text-secondary">See what a square crop keeps from the City Lights thumbnail.</p>
        </div>
        <Link href="/workspace?tool=thumbnail" className="primary-action">
          Open workspace <ArrowRight size={16} aria-hidden="true" />
        </Link>
      </header>
      <WorkedExample />
    </main>
  );
}
