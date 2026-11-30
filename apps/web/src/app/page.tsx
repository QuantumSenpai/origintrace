import CapabilityStrip from "@/components/CapabilityStrip";
import FAQ from "@/components/FAQ";
import Hero from "@/components/Hero";
import Walkthrough from "@/components/Walkthrough";
import Tools from "@/components/Tools";

export default function Home() {
  return (
    <main id="main" tabIndex={-1} className="site-shell">
      <Hero />
      <CapabilityStrip />
      <Walkthrough />
      <Tools />
      <FAQ />
    </main>
  );
}
