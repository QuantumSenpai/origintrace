import Link from "next/link";
import { ArrowRight } from "lucide-react";
import HeroTour from "./tour/HeroTour";
import SculptureStill from "./tour/SculptureStill";

export default function Hero() {
  return (
    <section id="hero" className="home-hero" aria-labelledby="hero-heading">
      <div className="hero-opening" id="stage">
        <h1 id="hero-heading">
          <span>See what changed</span>
          <span>in your work.</span>
        </h1>
        <p>Compare artwork and thumbnails, then inspect what changed.</p>
        <Link href="/workspace" className="primary-action">
          Open workspace <ArrowRight size={16} aria-hidden="true" />
        </Link>
      </div>
      <HeroTour still={<SculptureStill />} />
    </section>
  );
}
