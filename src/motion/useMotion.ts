import { useEffect, useRef, type RefObject } from "react";
import type { Setup } from "./engine";

let engine: Promise<typeof import("./engine")> | null = null;
const loadEngine = () => (engine ??= import("./engine"));

type IdleWindow = Window & {
  requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number;
  cancelIdleCallback?: (id: number) => void;
};

/**
 * Attaches a component's motion to its root element. GSAP is imported
 * lazily once the browser is idle after hydration; the setup runs inside
 * gsap.matchMedia (reduced motion = nothing) and is reverted on unmount,
 * the same contract as useGSAP({ scope }) without putting GSAP in the
 * critical bundle. Nothing here runs during SSR.
 */
export function useMotion<T extends HTMLElement>(ref: RefObject<T | null>, setup: Setup) {
  const setupRef = useRef(setup);

  useEffect(() => {
    const el = ref.current;
    // reduced motion: skip the download entirely; the page is already complete
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let cancelled = false;
    let revert: (() => void) | undefined;
    const w = window as IdleWindow;

    const start = () => {
      loadEngine().then((m) => {
        if (!cancelled) revert = m.run(el, setupRef.current);
      });
    };
    const id = w.requestIdleCallback ? w.requestIdleCallback(start, { timeout: 1200 }) : window.setTimeout(start, 200);

    return () => {
      cancelled = true;
      if (w.cancelIdleCallback) w.cancelIdleCallback(id);
      else window.clearTimeout(id);
      revert?.();
    };
  }, [ref]);
}
