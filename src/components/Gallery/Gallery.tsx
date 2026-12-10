import { useEffect, useRef, useState } from "react";
import styles from "./Gallery.module.css";
import coffeeIcon from "../../assets/icons/coffee-icon.webp";
import cupIcon from "../../assets/icons/koupa-icon.webp";
import Reveal from "../Reveal/Reveal";
import { useInView, useOffscreen } from "../../hooks/useInView";
import { Clump, Foliage } from "../Foliage/Foliage";

import benchLed from "../../assets/images/bench-led-900.webp";
import coffeemaking1 from "../../assets/gallery-images/blend-coffeemaking-image-01.webp";
import table from "../../assets/gallery-images/blend-table-image.webp";
import cupsClose from "../../assets/gallery-images/blend-cups-image-01.webp";
import takeawaySign from "../../assets/gallery-images/blend-takeaway-sign.webp";
import coffeemaking3 from "../../assets/gallery-images/blend-coffeemaking-image-03.webp";
import couch2 from "../../assets/gallery-images/blend-couch-image-02.webp";
import terraceLong from "../../assets/gallery-images/blend-terrace-long.webp";
import chairs from "../../assets/gallery-images/blend-chair-image-01.webp";

// 9 photos = 3 pages of 3. Only real shop photos without faces, prices or
// Christmas decorations (studio/DESIGN.md §5.1).
const images = [
  { src: benchLed, alt: "Ο φωτισμένος ραβδωτός τοίχος και ο πράσινος καναπές μέσα στο Blend" },
  { src: coffeemaking1, alt: "Espresso τρέχει από τη μηχανή στο Blend" },
  { src: table, alt: "Καφές Blend στο κίτρινο τραπέζι" },
  { src: cupsClose, alt: "Ποτήρια Blend μπροστά στον φωτισμένο ραβδωτό τοίχο" },
  { src: takeawaySign, alt: "Η πινακίδα Take away · ολιγόλεπτη στάση έξω από το Blend" },
  { src: coffeemaking3, alt: "Freddo σερβίρεται σε ποτήρια Blend" },
  { src: couch2, alt: "Ο πράσινος καναπές κάτω από το φως LED στο Blend" },
  { src: terraceLong, alt: "Πράσινες καρέκλες και θερμάστρες στη σκεπαστή βεράντα του Blend" },
  { src: chairs, alt: "Καφές Blend σε πράσινη καρέκλα στη βεράντα" },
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

function GalleryCarousel() {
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
    if (locked.current) return;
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
  };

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
          width={425}
          height={485}
          alt=""
          aria-hidden="true"
          loading="lazy"
          className={`${styles.icon} ${styles.coffeeIcon} ${iconsInView ? styles.iconVisible : ""} ${iconsSwapped ? styles.swapped : ""}`}
        />
        <img
          src={cupIcon}
          width={591}
          height={478}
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
                  <span key={img.src} className={`${styles.frame} photo-frame`}>
                    <img
                      src={img.src}
                      alt={img.alt}
                      className={styles.galleryImage}
                      width={900}
                      height={1200}
                      loading="lazy"
                      decoding="async"
                    />
                  </span>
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
            onClick={() => setLightboxIndex(i)}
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

function Gallery() {
  const { ref, offscreenProps } = useOffscreen<HTMLElement>();

  return (
    <section
      className={styles.gallerySection}
      aria-label="Φωτογραφίες από το Blend"
      ref={ref}
      {...offscreenProps}
    >
      {/* edgeLeft: a kentia clump and a monstera at the outer edge */}
      <Clump className={styles.edgeLeft}>
        <Foliage i={6} kind="kentia" size={230} rotate={38} tone="back" sway="slow" />
        <Foliage i={7} kind="kentia" size={200} rotate={62} tone="mid" sway="slow" parallax="mid" />
      </Clump>
      <Foliage i={8} kind="monstera" size={180} rotate={-150} tone="mid" sway="med" className={styles.edgeMonstera} />
      <Reveal direction="up" threshold={0.3}>
        <GalleryCarousel />
      </Reveal>
      <MobileGalleryGrid />
    </section>
  );
}

export default Gallery;
