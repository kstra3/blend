import { useEffect, useRef, type RefObject } from "react";

type Leaf = {
  el: HTMLElement;
  /** angle in degrees and angular velocity (per frame) */
  a: number;
  v: number;
  /** where the pointer is pushing it */
  target: number;
  /** pivot position in the viewport, refreshed on resize/scroll state changes */
  x: number;
  y: number;
  /** fixed per-leaf weight, so the leaves never move in lockstep (no Math.random) */
  w: number;
};

const STIFF = 0.055;
const DAMP = 0.11;
const MAX = 16;

/**
 * A tiny spring for the header leaves. Each element marked [data-leaf] inside
 * `root` gets a rotate() on its own transform. Scroll and link hovers "kick"
 * the leaves; the pointer pushes the nearest ones aside as it passes.
 * The loop only runs while something is still moving, and never under
 * prefers-reduced-motion.
 */
export function useLeafPhysics(root: RefObject<HTMLElement | null>) {
  const kickRef = useRef<(impulse: number) => void>(() => {});

  useEffect(() => {
    const host = root.current;
    if (!host) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (reduce.matches) return;

    const leaves: Leaf[] = Array.from(host.querySelectorAll<HTMLElement>("[data-leaf]")).map((el, k) => ({
      el,
      a: 0,
      v: 0,
      target: 0,
      x: 0,
      y: 0,
      w: 0.65 + ((k * 7) % 5) * 0.12,
    }));
    if (!leaves.length) return;

    const measure = () => {
      for (const l of leaves) {
        const r = l.el.getBoundingClientRect();
        l.x = r.left;
        l.y = r.top;
      }
    };
    measure();

    let raf = 0;
    const step = () => {
      raf = 0;
      let moving = false;
      for (const l of leaves) {
        l.v += -STIFF * (l.a - l.target) - DAMP * l.v;
        l.a = Math.max(-MAX, Math.min(MAX, l.a + l.v));
        if (Math.abs(l.v) > 0.004 || Math.abs(l.a - l.target) > 0.02) moving = true;
        l.el.style.transform = `rotate(${l.a.toFixed(2)}deg)`;
      }
      if (moving) raf = requestAnimationFrame(step);
    };
    const wake = () => {
      if (!raf) raf = requestAnimationFrame(step);
    };

    kickRef.current = (impulse: number) => {
      const i = Math.max(-3, Math.min(3, impulse));
      leaves.forEach((l, k) => {
        l.v += i * l.w * (k % 2 === 0 ? 1 : -0.8);
      });
      wake();
    };

    let lastX = -1;
    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      const dx = lastX < 0 ? 0 : e.clientX - lastX;
      lastX = e.clientX;
      let touched = false;
      for (const l of leaves) {
        const ox = e.clientX - l.x;
        const oy = e.clientY - l.y;
        // leaves hang ~0–160px below their pivot: measure distance to that column
        const vy = oy < 0 ? -oy : oy > 160 ? oy - 160 : 0;
        const dist = Math.hypot(ox, vy * 1.4);
        const near = Math.max(0, 1 - dist / 220);
        const t = near ? -Math.sign(ox) * 9 * near * l.w : 0;
        if (t !== l.target) {
          l.target = t;
          touched = true;
        }
        if (dist < 90 && dx) {
          l.v += Math.max(-0.6, Math.min(0.6, dx * 0.02)) * l.w;
          touched = true;
        }
      }
      if (touched) wake();
    };
    const onLeave = () => {
      lastX = -1;
      for (const l of leaves) l.target = 0;
      wake();
    };

    window.addEventListener("pointermove", onMove, { passive: true });
    document.documentElement.addEventListener("pointerleave", onLeave);
    window.addEventListener("resize", measure);
    // the canopy changes place when the header condenses
    const ro = new ResizeObserver(measure);
    ro.observe(host);
    host.addEventListener("transitionend", measure);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("pointermove", onMove);
      document.documentElement.removeEventListener("pointerleave", onLeave);
      window.removeEventListener("resize", measure);
      host.removeEventListener("transitionend", measure);
      ro.disconnect();
      for (const l of leaves) l.el.style.transform = "";
      kickRef.current = () => {};
    };
  }, [root]);

  return kickRef;
}
