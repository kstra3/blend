import { useEffect, useRef, useState, type RefObject } from "react";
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
import couch1 from "../../assets/gallery-images/blend-couch-image-01.webp";
import couch2 from "../../assets/gallery-images/blend-couch-image-02.webp";
import cupsClose from "../../assets/gallery-images/blend-cups-image-01.webp";
import front from "../../assets/gallery-images/blend-front-image.webp";
import table from "../../assets/gallery-images/blend-table-image.webp";
import seating from "../../assets/gallery-images/magazi-mesa.webp";
import counter from "../../assets/gallery-images/pagkoi.webp";
import cups from "../../assets/gallery-images/potiria.webp";

const images = [
  { src: seating, alt: "Το εσωτερικό του Blend Street Espresso στη Λαμία με τραπέζια" },
  { src: cups, alt: "Ποτήρια καφέ Blend με το λογότυπο" },
  { src: counter, alt: "Ο πάγκος του Blend όπου ετοιμάζεται ο καφές" },
  { src: chairs, alt: "Καρέκλες στον χώρο του Blend" },
  { src: coffeemaking1, alt: "Barista ετοιμάζει espresso στο Blend" },
  { src: coffeemaking2, alt: "Παρασκευή καφέ στη μηχανή espresso του Blend" },
  { src: coffeemaking3, alt: "Σερβίρισμα καφέ στο Blend Street Espresso" },
  { src: couch1, alt: "Καναπές για καθιστικό στο Blend" },
  { src: couch2, alt: "Γωνιά με καναπέ και φυτά στο Blend" },
  { src: cupsClose, alt: "Κοντινό σε ποτήρια καφέ Blend" },
  { src: front, alt: "Η πρόσοψη του Blend Street Espresso στην Ταϋγέτου 6, Λαμία" },
  { src: table, alt: "Τραπέζι με καφέ στο Blend" },
];

const PAGE_SIZE = 3;
const PAGE_COUNT = images.length / PAGE_SIZE;

function getPage(page: number) {
  const p = ((page % PAGE_COUNT) + PAGE_COUNT) % PAGE_COUNT;
  return images.slice(p * PAGE_SIZE, p * PAGE_SIZE + PAGE_SIZE);
}

type Phase = "idle" | "next" | "prev";
const TRACK_POSITION: Record<Phase, number> = { prev: 0, idle: 1, next: 2 };
const TRANSITION_MS = 600;

/** Lets the motion layer page the carousel; returns false while a slide is running. */
type CarouselControl = { step: (direction: "next" | "prev") => boolean };

function GalleryCarousel({ controlRef }: { controlRef?: RefObject<CarouselControl | null> }) {
  const [page, setPage] = useState(0);
  const [phase, setPhase] = useState<Phase>("idle");
  const [noTransition, setNoTransition] = useState(false);
  const [iconsSwapped, setIconsSwapped] = useState(false);
  const advanceTimeout = useRef<number | null>(null);
  const locked = useRef(false);

  useEffect(() => {
    return () => {
      if (advanceTimeout.current !== null) {
        window.clearTimeout(advanceTimeout.current);
      }
    };
  }, []);

  const pages = [getPage(page - 1), getPage(page), getPage(page + 1)];
  const offsetPercent = TRACK_POSITION[phase] * (100 / 3);

  const advance = (direction: "next" | "prev") => {
    if (locked.current) return false;
    locked.current = true;
    setPhase(direction);
    setIconsSwapped((s) => !s);

    advanceTimeout.current = window.setTimeout(() => {
      setPage((p) =>
        direction === "next" ? (p + 1) % PAGE_COUNT : (p - 1 + PAGE_COUNT) % PAGE_COUNT,
      );
      setNoTransition(true);
      setPhase("idle");

      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          setNoTransition(false);
          locked.current = false;
        });
      });
    }, TRANSITION_MS);
    return true;
  };

  useEffect(() => {
    if (!controlRef) return;
    controlRef.current = { step: advance };
    return () => {
      controlRef.current = null;
    };
  });

  const goNext = () => advance("next");
  const goPrev = () => advance("prev");

  const { ref: iconRef, inView: iconsInView } =
    useInView<HTMLImageElement>(0.3);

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
          <div
            className={`${styles.track} ${noTransition ? styles.noTransition : ""}`}
            style={{ transform: `translateX(-${offsetPercent}%)` }}
          >
            {pages.map((group, i) => (
              <div className={styles.pageSlide} key={i}>
                {group.map((img) => (
                  <img
                    key={img.src}
                    src={img.src}
                    alt={img.alt}
                    className={styles.galleryImage}
                    width={900}
                    height={1200}
                    loading="lazy"
                    decoding="async"
                  />
                ))}
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className={styles.carouselControls}>
        <button
          type="button"
          className={styles.carouselButton}
          onClick={goPrev}
          aria-label="Προηγούμενες φωτογραφίες"
        >
          <i className="bi bi-arrow-left"></i>
        </button>
        <button
          type="button"
          className={styles.carouselButton}
          onClick={goNext}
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
        {images.map((img, i) => (
          <button
            key={img.src}
            type="button"
            className={`${styles.mobileGridItem} ${
              (i + 1) % 3 === 0 ? styles.mobileGridItemWide : styles.mobileGridItemNarrow
            }`}
            onClick={(e) => {
              openerRef.current = e.currentTarget;
              setLightboxIndex(i);
            }}
          >
            <img src={img.src} alt={img.alt} width={900} height={1200} loading="lazy" decoding="async" />
          </button>
        ))}
      </div>

      {lightboxIndex !== null && (
        <div
          className={styles.lightbox}
          onClick={() => setLightboxIndex(null)}
          role="dialog"
          aria-modal="true"
          aria-label={images[lightboxIndex].alt}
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
          <img
            src={images[lightboxIndex].src}
            alt={images[lightboxIndex].alt}
            className={styles.lightboxImage}
            onClick={(e) => e.stopPropagation()}
          />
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

      if (c.fine) magnetic(q(`.${styles.carouselButton}`), 0.4, 10);
    }

    // phones: tiles rise in as they enter, photos settle inside them
    q<HTMLElement>(`.${styles.mobileGridItem}`).forEach((tile, i) => {
      const img = tile.querySelector("img");
      reveal(tile, (tl) =>
        tl
          .from(tile, { y: 40, opacity: 0, duration: 0.8, ease: "expo.out", delay: (i % 2) * 0.08, clearProps: "transform,opacity" })
          .from(img, { scale: 1.25, duration: 1.2, ease: "expo.out", clearProps: "transform" }, "<"),
      );
    });
  });

  return (
    <section className={styles.gallerySection} aria-label="Φωτογραφίες από το Blend" ref={ref}>
      <Reveal direction="up" threshold={0.12}>
        <GalleryCarousel controlRef={control} />
      </Reveal>
      <MobileGalleryGrid />
    </section>
  );
}

export default Gallery;
