import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

let isRegistered = false;

/**
 * Registers GSAP plugins once on the client and applies mobile-safe ScrollTrigger defaults.
 */
export function ensureGsapRegistered() {
  if (typeof window === "undefined" || isRegistered) return;

  gsap.registerPlugin(ScrollTrigger);
  gsap.config({ nullTargetWarn: false });
  ScrollTrigger.config({ ignoreMobileResize: true });
  isRegistered = true;
}

export { gsap, ScrollTrigger };
