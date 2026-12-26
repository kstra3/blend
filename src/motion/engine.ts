/*
 * The motion layer (ported from feat/site-v3 to the live-site design). Loaded lazily after hydration by
 * useMotion, so GSAP never sits on the critical path and the prerendered page
 * is complete without it.
 *
 * GSAP core only. ScrollTrigger is replaced by a small scroll driver below
 * (cached offsets, no layout reads while scrolling) to stay inside the
 * ~40 KB gzip budget. Every setup runs inside gsap.matchMedia(): with
 * prefers-reduced-motion: reduce nothing is created and nothing is hidden.
 */
import { gsap } from "gsap";

export type Conditions = { motion: boolean; desktop: boolean; fine: boolean };
type Edge = "top" | "center" | "bottom";
/** [edge of the trigger, viewport fraction]: ["top", 1] = trigger top meets viewport bottom */
export type Range = [Edge, number];

type Scrub = {
  trigger: Element;
  tl: gsap.core.Timeline;
  start: Range;
  end: Range;
  smooth: number;
  s0: number;
  s1: number;
  target: number;
  cur: number;
};
type VelocityFn = (v: number, dt: number) => void;

const scrubs = new Set<Scrub>();
const velSubs = new Set<VelocityFn>();
let installed = false;
let vh = 0;
let y = 0;
let lastY = 0;
let velocity = 0;
let measureQueued = false;

const clamp01 = (n: number) => (n < 0 ? 0 : n > 1 ? 1 : n);
const edgeAt = (edge: Edge, h: number) => (edge === "top" ? 0 : edge === "center" ? h / 2 : h);

function targetsFromScroll() {
  for (const s of scrubs) s.target = clamp01((y - s.s0) / (s.s1 - s.s0));
}

/** Reads every trigger rect in one pass (resize, load, fonts), never during scroll. */
function measure() {
  measureQueued = false;
  vh = window.innerHeight;
  y = window.scrollY;
  const list = [...scrubs];
  const rects = list.map((s) => s.trigger.getBoundingClientRect());
  list.forEach((s, i) => {
    const r = rects[i];
    const top = r.top + y;
    s.s0 = top + edgeAt(s.start[0], r.height) - s.start[1] * vh;
    s.s1 = top + edgeAt(s.end[0], r.height) - s.end[1] * vh;
    if (s.s1 <= s.s0) s.s1 = s.s0 + 1;
  });
  targetsFromScroll();
}

function queueMeasure() {
  if (measureQueued) return;
  measureQueued = true;
  requestAnimationFrame(measure);
}

function onScroll() {
  y = window.scrollY;
  targetsFromScroll();
}

function tick(_time: number, dtMs: number) {
  const dt = Math.min(dtMs, 64) / 1000;
  // scroll velocity in px/s, lightly smoothed
  const inst = dt > 0 ? (y - lastY) / dt : 0;
  lastY = y;
  velocity += (inst - velocity) * 0.18;
  if (Math.abs(velocity) < 2) velocity = 0;
  for (const fn of velSubs) fn(velocity, dt);

  for (const s of scrubs) {
    if (s.cur === s.target) continue;
    if (s.smooth <= 0) s.cur = s.target;
    else {
      s.cur += (s.target - s.cur) * (1 - Math.exp(-dt / s.smooth));
      if (Math.abs(s.target - s.cur) < 0.0004) s.cur = s.target;
    }
    s.tl.progress(s.cur);
  }
}

function install() {
  if (installed) return;
  installed = true;
  y = lastY = window.scrollY;
  vh = window.innerHeight;
  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", queueMeasure);
  window.addEventListener("load", queueMeasure);
  document.fonts?.ready.then(queueMeasure);
  new ResizeObserver(queueMeasure).observe(document.body);
  gsap.ticker.add(tick);
}

// ---------- one shared IntersectionObserver for "play once on enter" ----------
const enterFns = new Map<Element, () => void>();
let io: IntersectionObserver | null = null;
function enterObserver() {
  io ??= new IntersectionObserver(
    (entries) => {
      for (const e of entries) {
        if (!e.isIntersecting) continue;
        const fn = enterFns.get(e.target);
        enterFns.delete(e.target);
        io!.unobserve(e.target);
        fn?.();
      }
    },
    { rootMargin: "0px 0px -12% 0px" },
  );
  return io;
}

export type MotionApi = ReturnType<typeof createApi>;

function createApi(scope: HTMLElement, ctx: gsap.Context) {
  const disposers: (() => void)[] = [];
  let safeId = 0;

  const api = {
    gsap,
    scope,
    /** Elements inside this component only (no global selectors). */
    q<T extends Element = HTMLElement>(sel: string): T[] {
      return Array.from(scope.querySelectorAll<T & Element>(sel)) as T[];
    },

    /** Wraps a callback so tweens it creates later are reverted with the component. */
    safe<A extends unknown[]>(fn: (...args: A) => void): (...args: A) => void {
      return ctx.add(`safe${++safeId}`, fn) as (...args: A) => void;
    },

    on<K extends keyof HTMLElementEventMap>(
      el: EventTarget,
      type: K,
      fn: (e: HTMLElementEventMap[K]) => void,
      opts: AddEventListenerOptions = { passive: true },
    ) {
      const safeFn = api.safe(fn) as EventListener;
      el.addEventListener(type, safeFn, opts);
      disposers.push(() => el.removeEventListener(type, safeFn, opts));
    },

    /** A timeline whose progress follows the scroll position between start and end. */
    scrub(
      trigger: Element,
      build: (tl: gsap.core.Timeline) => void,
      { start = ["top", 1] as Range, end = ["bottom", 0] as Range, smooth = 0.35 } = {},
    ) {
      const tl = gsap.timeline({ paused: true, defaults: { ease: "none" } });
      build(tl);
      const s: Scrub = { trigger, tl, start, end, smooth, s0: 0, s1: 1, target: 0, cur: -1 };
      scrubs.add(s);
      disposers.push(() => scrubs.delete(s));
      // place it right away (one rect read at setup), then keep it in sync
      measure();
      s.cur = s.target;
      tl.progress(s.cur);
      return tl;
    },

    /**
     * Plays a timeline once when `el` scrolls into view. Elements that are
     * already on screen (or above it) when the layer loads are left static, so
     * nothing visible ever blinks out and back in.
     */
    reveal(el: Element | null | undefined, build: (tl: gsap.core.Timeline) => void) {
      if (!el) return;
      const r = el.getBoundingClientRect();
      if (r.top < window.innerHeight * 0.92) return;
      const tl = gsap.timeline({ paused: true });
      build(tl);
      enterFns.set(el, () => tl.play());
      enterObserver().observe(el);
      disposers.push(() => {
        enterFns.delete(el);
        io?.unobserve(el);
      });
    },

    /** Smoothed scroll velocity (px/s) every frame. */
    velocity(fn: VelocityFn) {
      velSubs.add(fn);
      disposers.push(() => velSubs.delete(fn));
    },

    /** Runs every frame (on the shared GSAP ticker) with the frame time in seconds. */
    frame(fn: (dt: number) => void) {
      const f: VelocityFn = (_v, dt) => fn(dt);
      velSubs.add(f);
      disposers.push(() => velSubs.delete(f));
    },

    /** Runs while the element is on screen, paused otherwise. */
    visible(el: Element, fn: (on: boolean) => void) {
      const obs = new IntersectionObserver(([e]) => fn(e.isIntersecting));
      obs.observe(el);
      disposers.push(() => obs.disconnect());
    },

    /**
     * Magnetic pull toward the pointer. Uses the independent `translate`
     * property through CSS variables, so the buttons' own `transform`
     * (press scale, hover lift) keeps working.
     */
    magnetic(els: HTMLElement[], strength = 0.3, max = 9) {
      for (const el of els) {
        el.style.translate = "var(--mx, 0px) var(--my, 0px)";
        let rect: DOMRect | null = null;
        api.on(el, "pointerenter", () => {
          rect = el.getBoundingClientRect();
        });
        api.on(el, "pointermove", (e) => {
          if (!rect) return;
          const dx = gsap.utils.clamp(-max, max, (e.clientX - rect.left - rect.width / 2) * strength);
          const dy = gsap.utils.clamp(-max, max, (e.clientY - rect.top - rect.height / 2) * strength);
          gsap.to(el, { "--mx": `${dx}px`, "--my": `${dy}px`, duration: 0.4, ease: "power3.out", overwrite: "auto" });
        });
        api.on(el, "pointerleave", () => {
          rect = null;
          gsap.to(el, { "--mx": "0px", "--my": "0px", duration: 0.8, ease: "elastic.out(1, 0.45)", overwrite: "auto" });
        });
        disposers.push(() => {
          gsap.killTweensOf(el);
          el.style.removeProperty("translate");
          el.style.removeProperty("--mx");
          el.style.removeProperty("--my");
        });
      }
    },

    /** Extra teardown (inline styles set outside tweens, etc.). */
    cleanup(fn: () => void) {
      disposers.push(fn);
    },

    dispose() {
      while (disposers.length) disposers.pop()!();
    },
  };
  return api;
}

export type Setup = (api: MotionApi, c: Conditions) => void;

/** Runs a component's motion setup inside gsap.matchMedia, scoped to its root. */
export function run(scope: HTMLElement, setup: Setup) {
  const mm = gsap.matchMedia(scope);
  mm.add(
    {
      motion: "(prefers-reduced-motion: no-preference)",
      desktop: "(min-width: 992px)",
      fine: "(hover: hover) and (pointer: fine)",
    },
    (ctx) => {
      const c = ctx.conditions as Conditions;
      // reduced motion: the finished, static page. Nothing is created or hidden.
      if (!c.motion) return;
      install();
      const api = createApi(scope, ctx);
      setup(api, c);
      return () => api.dispose();
    },
  );
  return () => mm.revert();
}
