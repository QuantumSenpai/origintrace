import Link from "next/link";
import { ArrowLeft } from "lucide-react";

export default function NotFound() {
  return (
    <main id="main" tabIndex={-1} className="grid min-h-screen place-items-center bg-page px-6">
      <div className="text-center">
        <p className="font-meta uppercase text-accent">404</p>
        <h1 className="mt-4 text-3xl">This page does not exist</h1>
        <p className="mt-3 text-secondary">
          The address may have changed. Start from the comparison instead.
        </p>
        <Link
          href="/"
          className="group mt-8 inline-flex items-center gap-2 rounded-md bg-accent px-5 py-3 text-[15px] font-medium text-page transition-colors hover:bg-accent/85 active:bg-accent/75"
        >
          <ArrowLeft size={16} aria-hidden="true" />
          Go to the homepage
        </Link>
      </div>
    </main>
  );
}
