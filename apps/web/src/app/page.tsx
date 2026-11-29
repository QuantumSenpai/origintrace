import MotionProvider from "@/components/MotionProvider";
import Header from "@/components/Header";
import Hero from "@/components/Hero";
import EvidenceCompare from "@/components/compare/EvidenceCompare";
import Walkthrough from "@/components/Walkthrough";
import EvidenceInfo from "@/components/EvidenceInfo";
import Footer from "@/components/Footer";

export default function Home() {
  return (
    <MotionProvider>
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-[60] focus:rounded-md focus:bg-accent focus:px-4 focus:py-2 focus:text-sm focus:font-medium focus:text-page"
      >
        Skip to content
      </a>
      <Header />
      <main id="main" tabIndex={-1}>
        <Hero />
        <EvidenceCompare />
        <Walkthrough />
        <EvidenceInfo />
      </main>
      <Footer />
    </MotionProvider>
  );
}
