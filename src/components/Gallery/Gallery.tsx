import { useEffect, useRef, useState, type CSSProperties, type RefObject } from "react";
import styles from "./Gallery.module.css";
import coffeeIcon from "../../assets/icons/coffee-icon.webp";
import cupIcon from "../../assets/icons/koupa-icon.webp";
import Reveal from "../Reveal/Reveal";
import { useInView } from "../../hooks/useInView";
import { useMotion } from "../../motion/useMotion";

import chairs from "../../assets/gallery-images/blend-chair-image-01.webp";
import coffeemaking1 from "../../assets/gallery-images/blend-coffeemaking-image-01.webp";
import coffeemaking2 from "../../assets/gallery-images/blend-coffeemaking-image-02.webp";
import coffeemaking3 from "../../assets/gallery-images/blend-coffeemaking-image-03.webp";
import couch2 from "../../assets/gallery-images/blend-couch-image-02.webp";
import front from "../../assets/gallery-images/blend-front-image.webp";
import table from "../../assets/gallery-images/blend-table-image.webp";
import seating from "../../assets/gallery-images/magazi-mesa.webp";
import cups from "../../assets/gallery-images/potiria.webp";

import GalleryVideo from "./GalleryVideo";
import vTamp from "../../assets/gallery/gallery-tamp.mp4";
import vTampSm from "../../assets/gallery/gallery-tamp-sm.mp4";
import vTampPoster from "../../assets/gallery/gallery-tamp-poster.webp";
import vWindow from "../../assets/gallery/gallery-window.mp4";
import vWindowSm from "../../assets/gallery/gallery-window-sm.mp4";
import vWindowPoster from "../../assets/gallery/gallery-window-poster.webp";
import vCounter from "../../assets/gallery/gallery-counter.mp4";
import vCounterSm from "../../assets/gallery/gallery-counter-sm.mp4";
import vCounterPoster from "../../assets/gallery/gallery-counter-poster.webp";
import vChair from "../../assets/gallery/gallery-chair.mp4";
import vChairSm from "../../assets/gallery/gallery-chair-sm.mp4";
import vChairPoster from "../../assets/gallery/gallery-chair-poster.webp";

type GalleryItem =
  | { kind: "img"; src: string; alt: string }
  | { kind: "video"; src: string; srcSm: string; poster: string; label: string };

const photo = (src: string, alt: string): GalleryItem => ({ kind: "img", src, alt });

const P_SEATING = photo(seating, "Το εσωτερικό του Blend Street Espresso στη Λαμία με τραπέζια");
const P_CUPS = photo(cups, "Ποτήρια καφέ Blend με το λογότυπο");
const P_CHAIRS = photo(chairs, "Καρέκλες στον χώρο του Blend");
const P_MAKING1 = photo(coffeemaking1, "Barista ετοιμάζει espresso στο Blend");
const P_MAKING2 = photo(coffeemaking2, "Παρασκευή καφέ στη μηχανή espresso του Blend");
const P_MAKING3 = photo(coffeemaking3, "Σερβίρισμα καφέ στο Blend Street Espresso");
const P_COUCH = photo(couch2, "Γωνιά με καναπέ στο Blend");
const P_FRONT = photo(front, "Η πρόσοψη του Blend Street Espresso στην Ταϋγέτου 6, Λαμία");
const P_TABLE = photo(table, "Τραπέζι με καφέ στο Blend");

const V_TAMP: GalleryItem = {
  kind: "video",
  src: vTamp,
  srcSm: vTampSm,
  poster: vTampPoster,
  label: "Βίντεο: ο barista πατάει τον καφέ στο φίλτρο της μηχανής espresso",
};
const V_WINDOW: GalleryItem = {
  kind: "video",
  src: vWindow,
  srcSm: vWindowSm,
  poster: vWindowPoster,
  label: "Βίντεο: η πράσινη τέντα και τα δέντρα από τα τζάμια του Blend",
};
const V_COUNTER: GalleryItem = {
  kind: "video",
  src: vCounter,
  srcSm: vCounterSm,
  poster: vCounterPoster,
  label: "Βίντεο: από τη βεράντα στον πάγκο με τους μύλους καφέ",
};
const V_CHAIR: GalleryItem = {
  kind: "video",
  src: vChair,
  srcSm: vChairSm,
  poster: vChairPoster,
  label: "Βίντεο: κοντινό σε πράσινο σκαμπό του Blend",
};

/** Desktop: four pages of three, one moving clip on every page, never in the same slot twice in a row. */
const PAGES: GalleryItem[][] = [
  [P_SEATING, V_TAMP, P_CUPS],
  [P_MAKING1, P_MAKING2, V_WINDOW],
  [V_COUNTER, P_MAKING3, P_COUCH],
  [P_FRONT, V_CHAIR, P_TABLE],
];
const PAGE_COUNT = PAGES.length;

/** Phones: every photo and clip; clips sit in the narrow portrait tiles (every third tile is wide). */
const GRID_ITEMS: GalleryItem[] = [
  P_SEATING, V_TAMP, P_FRONT,
  P_CUPS, V_WINDOW, P_MAKING2,
  P_MAKING1, P_CHAIRS, P_TABLE,
  V_COUNTER, P_MAKING3, P_COUCH,
  V_CHAIR,
];

const itemLabel = (item: GalleryItem) => (item.kind === "img" ? item.alt : item.label);

function GalleryMedia({ item, className, eager = false }: { item: GalleryItem; className?: string; eager?: boolean }) {
  if (item.kind === "video") {
    return <GalleryVideo src={item.src} srcSm={item.srcSm} poster={item.poster} className={className} />;
  }
  return (
    <img
      src={item.src}
      alt={item.alt}
      className={className}
      width={900}
      height={1200}
      loading={eager ? "eager" : "lazy"}
      decoding="async"
      draggable={false}
    />
  );
}

type Direction = "next" | "prev";
const SLOTS = 3;
const STAGGER_MS = 110;
const REVEAL_MS = 1000;
// last slot starts after two staggers, then the wipe runs its course
const TRANSITION_MS = REVEAL_MS + STAGGER_MS * (SLOTS - 1) + 40;

/** Lets the motion layer page the carousel; returns false while a transition is running. */
type CarouselControl = { step: (direction: Direction) => boolean };

type CarouselState = { page: number; prev: number | null; dir: Direction; seq: number };

function GalleryCarousel({ controlRef }: { controlRef?: RefObject<CarouselControl | null> }) {
  const [state, setState] = useState<CarouselState>({ page: 0, prev: null, dir: "next", seq: 0 });
  const [iconsSwapped, setIconsSwapped] = useState(false);
  const doneTimeout = useRef<number | null>(null);
  const locked = useRef(false);

  useEffect(() => {
    return () => {
      if (doneTimeout.current !== null) window.clearTimeout(doneTimeout.current);
    };
  }, []);

  const advance = (direction: Direction) => {
    if (locked.current) return false;
    locked.current = true;
    setState((s) => ({
      page: direction === "next" ? (s.page + 1) % PAGE_COUNT : (s.page - 1 + PAGE_COUNT) % PAGE_COUNT,
      prev: s.page,
      dir: direction,
      seq: s.seq + 1,
    }));
    setIconsSwapped((v) => !v);

    // reduced motion has no animation to wait for
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    doneTimeout.current = window.setTimeout(
      () => {
        // drop the outgoing layer (and stop any clip still running in it)
        setState((s) => ({ ...s, prev: null }));
        locked.current = false;
      },
      reduced ? 60 : TRANSITION_MS,
    );
    return true;
  };

  useEffect(() => {
    if (!controlRef) return;
    controlRef.current = { step: advance };
    return () => {
      controlRef.current = null;
    };
  });

  const { ref: iconRef, inView: iconsInView } = useInView<HTMLImageElement>(0.3);

  const { page, prev, dir, seq } = state;
  const current = PAGES[page];
  const outgoing = prev !== null ? PAGES[prev] : null;
  const dirClass = dir === "next" ? styles.dirNext : styles.dirPrev;

  return (
    <div className={styles.carouselWrapper}>
      <div className={styles.carousel}>
        <img
          ref={iconRef}
          src={coffeeIcon}
          alt=""
          aria-hidden="true"
          loading="lazy"
          className={`${styles.icon} ${styles.coffeeIcon} ${iconsInView ? styles.iconVisible : ""} ${iconsSwapped ? styles.swapped : ""}`}
        />
        <img
          src={cupIcon}
          alt=""
          aria-hidden="true"
          loading="lazy"
          className={`${styles.icon} ${styles.cupIcon} ${iconsInView ? styles.iconVisible : ""} ${iconsSwapped ? styles.swapped : ""}`}
        />
        <div className={styles.carouselViewport}>
          {current.map((item, slot) => {
            // the wipe sweeps in the travel direction: right to left going forward
            const order = dir === "next" ? SLOTS - 1 - slot : slot;
            const delay = { "--d": `${order * STAGGER_MS}ms` } as CSSProperties;
            const leaving = outgoing?.[slot];
            return (
              <div className={styles.slot} key={slot}>
                {leaving && (
                  <div
                    key={`out-${seq}`}
                    className={`${styles.layer} ${styles.leaving} ${dirClass}`}
                    style={delay}
                    aria-hidden="true"
                  >
                    <div className={styles.mediaFrame}>
                      <GalleryMedia item={leaving} className={styles.media} eager />
                    </div>
                  </div>
                )}
                <div
                  key={`in-${seq}`}
                  className={`${styles.layer} ${seq > 0 ? styles.entering : ""} ${dirClass}`}
                  style={delay}
                  {...(item.kind === "video" ? { role: "img", "aria-label": item.label } : {})}
                >
                  <div className={styles.mediaFrame}>
                    <GalleryMedia item={item} className={styles.media} eager={seq > 0} />
                  </div>
                </div>
              </div>
            );
          })}
        </div>
        <span className={styles.pageCount} aria-hidden="true">
          <span>{String(page + 1).padStart(2, "0")}</span> / {String(PAGE_COUNT).padStart(2, "0")}
        </span>
      </div>

      <div className={styles.carouselControls}>
        <button
          type="button"
          className={styles.carouselButton}
          onClick={() => advance("prev")}
          aria-label="Προηγούμενες φωτογραφίες"
        >
          <i className="bi bi-arrow-left"></i>
        </button>
        <button
          type="button"
          className={styles.carouselButton}
          onClick={() => advance("next")}
          aria-label="Επόμενες φωτογραφίες"
        >
          <i className="bi bi-arrow-right"></i>
        </button>
      </div>
    </div>
  );
}

function MobileGalleryGrid() {
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const openerRef = useRef<HTMLElement | null>(null);
  const isOpen = lightboxIndex !== null;

  useEffect(() => {
    if (!isOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setLightboxIndex(null);
    };
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prevOverflow;
      openerRef.current?.focus();
    };
  }, [isOpen]);

  return (
    <>
      <div className={styles.mobileGrid}>
        {GRID_ITEMS.map((item, i) => {
          const last = i === GRID_ITEMS.length - 1;
          const wide = (i + 1) % 3 === 0 || (last && i % 3 === 0);
          return (
            <button
              key={item.src}
              type="button"
              className={`${styles.mobileGridItem} ${wide ? styles.mobileGridItemWide : styles.mobileGridItemNarrow}`}
              aria-label={item.kind === "video" ? item.label : undefined}
              onClick={(e) => {
                openerRef.current = e.currentTarget;
                setLightboxIndex(i);
              }}
            >
              <GalleryMedia item={item} />
            </button>
          );
        })}
      </div>

      {lightboxIndex !== null && (
        <div
          className={styles.lightbox}
          onClick={() => setLightboxIndex(null)}
          role="dialog"
          aria-modal="true"
          aria-label={itemLabel(GRID_ITEMS[lightboxIndex])}
        >
          <button
            ref={closeRef}
            type="button"
            className={styles.lightboxClose}
            onClick={() => setLightboxIndex(null)}
            aria-label="Κλείσιμο"
          >
            <i className="bi bi-x-lg"></i>
          </button>
          <div className={styles.lightboxMedia} onClick={(e) => e.stopPropagation()}>
            {(() => {
              const item = GRID_ITEMS[lightboxIndex];
              return item.kind === "video" ? (
                <GalleryVideo
                  src={item.src}
                  srcSm={item.src}
                  poster={item.poster}
                  className={styles.lightboxImage}
                  priority
                />
              ) : (
                <img src={item.src} alt={item.alt} className={styles.lightboxImage} />
              );
            })()}
          </div>
        </div>
      )}
    </>
  );
}

// How many pages the scroll turns while the gallery crosses the screen.
const SCROLL_STEPS = PAGE_COUNT - 1;

function Gallery() {
  const ref = useRef<HTMLElement>(null);
  const control = useRef<CarouselControl | null>(null);

  useMotion(ref, ({ q, scope, scrub, reveal, visible, frame, magnetic }, c) => {
    const wrap = q(`.${styles.carouselWrapper}`)[0];
    if (wrap && getComputedStyle(wrap).display !== "none") {
      // Scroll turns the pages: the section's pass through the viewport is cut
      // into SCROLL_STEPS bands, and crossing a band slides one page (forward
      // going down, back going up). The arrows keep working; scroll steps are
      // relative, so they simply continue from wherever the visitor left it.
      const state = { p: 0 };
      scrub(scope, (tl) => tl.to(state, { p: 1, duration: 1 }), {
        start: ["top", 0.75],
        end: ["bottom", 0.25],
        smooth: 0,
      });
      const band = () => Math.min(SCROLL_STEPS, Math.floor(state.p * SCROLL_STEPS + 0.0001));
      let applied = band();
      let onScreen = false;
      visible(scope, (on) => (onScreen = on));
      frame(() => {
        if (!onScreen) return;
        const target = band();
        if (target === applied) return;
        const dir = target > applied ? "next" : "prev";
        if (control.current?.step(dir)) applied += dir === "next" ? 1 : -1;
      });

      // the photos drift a touch against the scroll inside the viewport
      const viewport = q(`.${styles.carouselViewport}`)[0];
      if (viewport) scrub(scope, (tl) => tl.fromTo(viewport, { y: 24 }, { y: -24 }), { smooth: 0.3 });

      // depth: the middle tile travels a little faster than its neighbours, and
      // inside every tile the picture slides against its frame (a CSS variable,
      // so it survives the layers being swapped on each page turn)
      q<HTMLElement>(`.${styles.slot}`).forEach((slot, i) => {
        const lift = i === 1 ? 22 : 0;
        scrub(
          scope,
          (tl) =>
            tl.fromTo(
              slot,
              { y: lift, "--py": "-5%" },
              { y: -lift, "--py": "5%", ease: "none" },
            ),
          { smooth: 0.4 },
        );
      });

      if (c.fine) magnetic(q(`.${styles.carouselButton}`), 0.4, 10);
    }

    // phones: tiles rise in as they enter, photos settle inside them
    q<HTMLElement>(`.${styles.mobileGridItem}`).forEach((tile, i) => {
      const img = tile.querySelector("img, video");
      reveal(tile, (tl) =>
        tl
          .from(tile, { y: 40, opacity: 0, duration: 0.8, ease: "expo.out", delay: (i % 2) * 0.08, clearProps: "transform,opacity" })
          .from(img, { scale: 1.25, duration: 1.2, ease: "expo.out", clearProps: "transform" }, "<"),
      );
    });
  });

  return (
    <section className={styles.gallerySection} aria-label="Φωτογραφίες και βίντεο από το Blend" ref={ref}>
      <Reveal direction="up" threshold={0.12}>
        <GalleryCarousel controlRef={control} />
      </Reveal>
      <MobileGalleryGrid />
    </section>
  );
}

export default Gallery;
