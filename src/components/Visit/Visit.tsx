import { useEffect, useRef, useState } from "react";
import styles from "./Visit.module.css";
import { useInView } from "../../hooks/useInView";
import { business } from "../../data/business";
import { useMotion } from "../../motion/useMotion";
import { Letters } from "../../motion/Split";
import MapArt from "./MapArt";
import OpenBadge from "../OpenBadge/OpenBadge";
import VisitMedia from "./VisitMedia";

const MAP_EMBED =
  "https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d776.3997304167225!2d22.440614109909827!3d38.88741724794718!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x135f5bc0a1743b45%3A0x943c83b8cc8ba0a7!2sBlend%20Street%20Espresso!5e0!3m2!1sen!2sgr!4v1788493193872!5m2!1sen!2sgr";

function Visit() {
  const { ref, inView } = useInView<HTMLDivElement>(0.25);
  const [scrolled, setScrolled] = useState(false);
  // the Google map loads only after the visitor asks for it
  const [showMap, setShowMap] = useState(false);
  const [mapReady, setMapReady] = useState(false);
  const frameRef = useRef<HTMLIFrameElement>(null);
  const sectionRef = useRef<HTMLElement>(null);

  useMotion(sectionRef, ({ q, reveal, magnetic }, c) => {
    const title = q(`.${styles.visitTitle}`)[0];
    reveal(title, (tl) =>
      tl
        .from(title.querySelectorAll(".split-c"), { yPercent: 115, rotate: 8, duration: 1, ease: "expo.out", stagger: 0.045, clearProps: "transform" })
        .from(q(`.${styles.visitSubtitle}`), { y: 14, opacity: 0, duration: 0.7, ease: "expo.out", clearProps: "transform,opacity" }, 0.3),
    );

    // address, hours and phone tick in one after another: the icon pops,
    // then its lines follow
    const details = q(`.${styles.visitFooter}`)[0];
    const items = q(`.${styles.footerItem}`);
    reveal(details, (tl) => {
      items.forEach((item, i) => {
        const icon = item.querySelector(`.${styles.footerIcon}`);
        // direct children only: the badge slot moves as one line, not span by span
        const lines = item.querySelectorAll(":scope > span, :scope > div");
        const at = i * 0.16;
        if (icon) tl.from(icon, { scale: 0, rotate: -30, duration: 0.7, ease: "back.out(2.6)", clearProps: "transform" }, at);
        tl.from(lines, { y: 14, opacity: 0, duration: 0.6, ease: "expo.out", stagger: 0.06, clearProps: "transform,opacity" }, at + 0.12);
      });
    });

    if (c.fine) magnetic(q(`.${styles.scrollTop}`), 0.35, 8);
  });

  // the button disappears once pressed, so hand focus to the map it loaded
  useEffect(() => {
    if (showMap) frameRef.current?.focus();
  }, [showMap]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 50);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <section className={styles.visitSection} id="visit" ref={sectionRef}>
      <div className={styles.titleWrapper}>
        <h2 className={styles.visitTitle} aria-label="Visit Us" lang="en">
          <Letters text="VisiT Us" />
        </h2>
        <p className={styles.visitSubtitle}>
          [Come for the coffee.
          <br /> Stay for the vibe.]
        </p>
      </div>
      <div className={styles.visitWrapper} ref={ref}>
        <div className={`${styles.mapWrapper} ${inView ? styles.visible : ""}`}>
          <div className={styles.mapStage}>
            {/* the drawn map stays until Google's map has loaded, with a small loader on top */}
            {!mapReady && <MapArt className={styles.mapArt} pinClass={styles.pin} ringClass={styles.pinRing} />}
            {showMap && (
              <iframe
                ref={frameRef}
                src={MAP_EMBED}
                style={{ border: 0 }}
                allowFullScreen
                referrerPolicy="strict-origin-when-cross-origin"
                className={`${styles.mapFrame} ${mapReady ? styles.mapFrameReady : ""}`}
                title="Χάρτης: Blend Street Espresso, Ταϋγέτου 6, Λαμία"
                onLoad={() => setMapReady(true)}
              ></iframe>
            )}
            {showMap && !mapReady && (
              <p className={styles.mapLoading} role="status">
                <span className={styles.mapSpinner} aria-hidden="true"></span>
                Φορτώνει ο χάρτης…
              </p>
            )}
          </div>
          <div className={styles.mapBar}>
            <p className={styles.mapAddress}>
              <strong>{business.street}</strong>, {business.city} {business.postalCode}
            </p>
            <div className={styles.mapActions}>
              {!showMap && (
                <button
                  type="button"
                  className={styles.mapShow}
                  onClick={() => setShowMap(true)}
                >
                  <i className="bi bi-map" aria-hidden="true"></i>
                  Δες τον χάρτη
                </button>
              )}
              <a
                className={styles.mapGo}
                href={business.mapsUrl}
                target="_blank"
                rel="noopener"
                data-track="directions"
                data-track-loc="visit"
              >
                <i className="bi bi-sign-turn-right" aria-hidden="true"></i>
                Οδηγίες
              </a>
            </div>
          </div>
        </div>
        <VisitMedia />
      </div>

      <address className={styles.visitFooter}>
        <a className={styles.footerItem} href={business.mapsUrl}
          target="_blank"
          rel="noopener"
          data-track="directions"
          data-track-loc="visit"
        >
          <i className={`bi bi-geo-alt ${styles.footerIcon}`} aria-hidden="true"></i>
          <span>
            {business.street}, {business.city} {business.postalCode}
          </span>
        </a>

        <div className={styles.footerItem}>
          <i className={`bi bi-clock ${styles.footerIcon}`} aria-hidden="true"></i>
          {business.hours.map((h) => (
            <span key={h.label}>
              {h.label} {h.time}
            </span>
          ))}
          <div className={styles.openBadge}>
            <OpenBadge />
          </div>
        </div>

        <a className={styles.footerItem} href={business.phoneHref} data-track="phone" data-track-loc="visit">
          <i className={`bi bi-telephone ${styles.footerIcon}`} aria-hidden="true"></i>
          <span>{business.phoneDisplay}</span>
        </a>
      </address>

      <a
        href="#home"
        className={`${styles.scrollTop} ${scrolled ? styles.scrollTopVisible : ""}`}
        aria-label="Επιστροφή στην κορυφή"
      >
        <i className="bi bi-arrow-up"></i>
      </a>
    </section>
  );
}

export default Visit;
