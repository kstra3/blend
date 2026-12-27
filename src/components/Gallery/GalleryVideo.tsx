import { useEffect, useRef } from "react";

/*
 * Short muted loops cut from the shop's own footage. They never autoplay from
 * markup: a shared IntersectionObserver plays a clip only while it is on screen
 * (and the tab is visible), pauses it as soon as it leaves, and never plays
 * anything under prefers-reduced-motion (the poster stays). On phones only the
 * most visible clip plays, so at most one video decodes at a time.
 */

type Entry = { el: HTMLVideoElement; ratio: number; priority: boolean };

const PLAY_RATIO = 0.35;
const MOBILE_QUERY = "(max-width: 767.98px)";
const entries = new Map<HTMLVideoElement, Entry>();
let observer: IntersectionObserver | null = null;
let listening = false;

function update() {
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const mobile = window.matchMedia(MOBILE_QUERY).matches;
  const visible = document.hidden ? [] : [...entries.values()].filter((e) => e.ratio >= PLAY_RATIO);

  let allowed: Entry[] = [];
  if (!reduced) {
    if (mobile) {
      const priority = visible.filter((e) => e.priority);
      const pool = priority.length ? priority : visible;
      const best = pool.reduce<Entry | null>((a, b) => (a && a.ratio >= b.ratio ? a : b), null);
      allowed = best ? [best] : [];
    } else {
      allowed = visible;
    }
  }

  entries.forEach((e) => {
    if (allowed.includes(e)) {
      if (e.el.paused) {
        e.el.muted = true;
        e.el.play().catch(() => {});
      }
    } else if (!e.el.paused) {
      e.el.pause();
    }
  });
}

function getObserver() {
  if (!observer) {
    observer = new IntersectionObserver(
      (list) => {
        list.forEach((io) => {
          const e = entries.get(io.target as HTMLVideoElement);
          if (e) e.ratio = io.isIntersecting ? io.intersectionRatio : 0;
        });
        update();
      },
      { threshold: [0, 0.2, PLAY_RATIO, 0.5, 0.75, 1] },
    );
  }
  if (!listening) {
    listening = true;
    document.addEventListener("visibilitychange", update);
    window.matchMedia(MOBILE_QUERY).addEventListener("change", update);
    window.matchMedia("(prefers-reduced-motion: reduce)").addEventListener("change", update);
  }
  return observer;
}

type Props = {
  src: string;
  srcSm: string;
  poster: string;
  className?: string;
  /** the lightbox copy wins over grid tiles behind it on phones */
  priority?: boolean;
};

function GalleryVideo({ src, srcSm, poster, className, priority = false }: Props) {
  const ref = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    el.muted = true;
    el.defaultMuted = true;
    const io = getObserver();
    entries.set(el, { el, ratio: 0, priority });
    io.observe(el);
    return () => {
      io.unobserve(el);
      entries.delete(el);
      el.pause();
      update();
    };
  }, [priority]);

  return (
    <video
      ref={ref}
      className={className}
      poster={poster}
      muted
      loop
      playsInline
      preload="none"
      disablePictureInPicture
      aria-hidden="true"
      tabIndex={-1}
      width={600}
      height={840}
    >
      <source src={srcSm} type="video/mp4" media={MOBILE_QUERY} />
      <source src={src} type="video/mp4" />
    </video>
  );
}

export default GalleryVideo;
