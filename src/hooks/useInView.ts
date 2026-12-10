import { useEffect, useRef, useState } from "react";

export function useInView<T extends HTMLElement>(threshold = 0.25) {
  const ref = useRef<T>(null);
  const [inView, setInView] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setInView(true);
          observer.unobserve(el);
        }
      },
      { threshold },
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [threshold]);

  return { ref, inView };
}

/**
 * True while the element is out of view. Starts false (so the prerendered HTML
 * and the first client render match, and nothing is paused before JS runs).
 * Used to pause the ambient plant sway in sections that are off screen.
 */
export function useOffscreen<T extends HTMLElement>(threshold = 0.05) {
  const ref = useRef<T>(null);
  const [offscreen, setOffscreen] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => setOffscreen(!entry.isIntersecting),
      { threshold },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [threshold]);

  return { ref, offscreenProps: { "data-offscreen": offscreen ? "" : undefined } };
}
