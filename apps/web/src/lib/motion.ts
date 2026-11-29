import Lenis from "lenis";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

export { gsap, ScrollTrigger };

export const durations = {
  fast: 0.16,
  control: 0.2,
  panel: 0.32,
  section: 0.44,
} as const;

export const easing = {
  standard: [0.2, 0, 0, 1] as const,
  exit: [0.4, 0, 1, 1] as const,
};

export const fadeRise = {
  initial: { opacity: 0, y: 16 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: durations.section, ease: easing.standard },
};

export const crossfade = {
  initial: { opacity: 0 },
  animate: { opacity: 1 },
  exit: { opacity: 0 },
  transition: { duration: durations.panel, ease: easing.standard },
};

const HEADER_CLEARANCE = 88;

export function initSmoothScroll(): () => void {
  const lenis = new Lenis({
    duration: 1.1,
    anchors: { offset: -HEADER_CLEARANCE },
    touchMultiplier: 1.6,
  });

  lenis.on("scroll", ScrollTrigger.update);

  const raf = (time: number) => {
    lenis.raf(time * 1000);
  };
  gsap.ticker.add(raf);
  gsap.ticker.lagSmoothing(0);

  let refreshCancelled = false;
  document.fonts?.ready.then(() => {
    if (!refreshCancelled) ScrollTrigger.refresh();
  });

  return () => {
    refreshCancelled = true;
    gsap.ticker.remove(raf);
    lenis.destroy();
  };
}
