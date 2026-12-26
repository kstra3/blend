import { useEffect, useState } from "react";
import styles from "./Visit.module.css";
import { useInView } from "../../hooks/useInView";
import { business } from "../../data/business";

function Visit() {
  const { ref, inView } = useInView<HTMLDivElement>(0.25);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 50);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <section className={styles.visitSection} id="visit">
      <div className={styles.titleWrapper}>
        <h2 className={styles.visitTitle}>VisiT Us</h2>
        <p className={styles.visitSubtitle}>
          [Come for the coffee.
          <br /> Stay for the vibe.]
        </p>
      </div>
      <div className={styles.visitWrapper} ref={ref}>
        <div className={`${styles.mapWrapper} ${inView ? styles.visible : ""}`}>
          <iframe
            src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d776.3997304167225!2d22.440614109909827!3d38.88741724794718!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x135f5bc0a1743b45%3A0x943c83b8cc8ba0a7!2sBlend%20Street%20Espresso!5e0!3m2!1sen!2sgr!4v1788493193872!5m2!1sen!2sgr"
            style={{ border: 0 }}
            allowFullScreen
            loading="lazy"
            referrerPolicy="strict-origin-when-cross-origin"
            className={styles.mapFrame}
            title="Χάρτης: Blend Street Espresso, Ταϋγέτου 6, Λαμία"
          ></iframe>
        </div>
      </div>

      <address className={styles.visitFooter}>
        <a className={styles.footerItem} href={business.mapsUrl} target="_blank" rel="noopener">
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
        </div>

        <a className={styles.footerItem} href={business.phoneHref}>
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
