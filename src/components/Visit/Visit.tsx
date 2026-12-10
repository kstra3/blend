import { useEffect, useState } from "react";
import styles from "./Visit.module.css";
import { useInView, useOffscreen } from "../../hooks/useInView";
import { useOpenNow } from "../../hooks/useOpenNow";
import { business } from "../../data/business";
import sign600 from "../../assets/images/visit-sign-600.webp";
import sign900 from "../../assets/gallery-images/blend-front-image.webp";
import { OpenBadge } from "../ui/ui";
import { Foliage } from "../Foliage/Foliage";

const week = [
  { day: 1, label: "Δευτέρα" },
  { day: 2, label: "Τρίτη" },
  { day: 3, label: "Τετάρτη" },
  { day: 4, label: "Πέμπτη" },
  { day: 5, label: "Παρασκευή" },
  { day: 6, label: "Σάββατο" },
  { day: 0, label: "Κυριακή" },
];

const timeFor = (day: number) => (day === 0 ? "07:00 – 21:00" : "05:00 – 21:00");

function Visit() {
  const { ref, inView } = useInView<HTMLDivElement>(0.2);
  const { today } = useOpenNow();
  const { ref: sectionRef, offscreenProps } = useOffscreen<HTMLElement>();
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 50);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <section className={styles.visitSection} id="visit" ref={sectionRef} {...offscreenProps}>
      <span className={styles.wall} aria-hidden="true" />
      <div className={styles.titleWrapper}>
        <h2 className={styles.visitTitle}>VisiT Us</h2>
        <p className={styles.visitSubtitle}>[Come for the coffee. Stay for the vibe.]</p>
      </div>

      <div className={`${styles.layout} ${inView ? styles.visible : ""}`} ref={ref}>
        <div className={styles.card}>
          {/* a monstera hanging from the card corner, outside the text box */}
          <Foliage i={19} kind="monstera" size={110} rotate={-105} tone="mid" sway="med" className={styles.leaf} />
          <OpenBadge />

          <address className={styles.address}>
            <span className={styles.label}>Διεύθυνση</span>
            <a href={business.mapsUrl} target="_blank" rel="noopener" data-track="directions" data-track-loc="visit_address">
              {business.street}, {business.city} {business.postalCode}
            </a>
          </address>

          <div>
            <span className={styles.label}>Ωράριο</span>
            <ul className={styles.hours}>
              {week.map((d) => (
                <li key={d.day} className={today === d.day ? styles.today : ""}>
                  <span>
                    {d.label}
                    {today === d.day && <em> · σήμερα</em>}
                  </span>
                  <span>{timeFor(d.day)}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className={styles.cardButtons}>
            <a
              className={styles.primary}
              href={business.directionsUrl}
              target="_blank"
              rel="noopener"
              data-track="directions"
              data-track-loc="visit"
            >
              <i className="bi bi-signpost-split" aria-hidden="true" /> Οδηγίες
            </a>
            <a className={styles.ghost} href={business.phoneHref} data-track="phone" data-track-loc="visit">
              <i className="bi bi-telephone" aria-hidden="true" /> {business.phoneDisplay}
            </a>
          </div>
        </div>

        <div className={styles.media}>
          <div className={styles.mapWrapper}>
            <iframe
              src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d776.3997304167225!2d22.440614109909827!3d38.88741724794718!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x135f5bc0a1743b45%3A0x943c83b8cc8ba0a7!2sBlend%20Street%20Espresso!5e0!3m2!1sel!2sgr!4v1788493193872!5m2!1sel!2sgr"
              style={{ border: 0 }}
              allowFullScreen
              loading="lazy"
              referrerPolicy="strict-origin-when-cross-origin"
              className={styles.mapFrame}
              title="Χάρτης: Blend Street Espresso, Ταϋγέτου 6, Λαμία"
            ></iframe>
          </div>
          <figure className={`${styles.photo} photo-frame`}>
            <img
              src={sign900}
              srcSet={`${sign600} 600w, ${sign900} 900w`}
              sizes="(max-width: 767.98px) 45vw, 240px"
              width={900}
              height={1200}
              loading="lazy"
              decoding="async"
              alt="Η φωτεινή ταμπέλα του Blend πάνω από τη ριγέ τέντα, Ταϋγέτου 6"
            />
          </figure>
        </div>
      </div>

      <a
        href="#home"
        className={`${styles.scrollTop} ${scrolled ? styles.scrollTopVisible : ""}`}
        aria-label="Επιστροφή στην αρχή"
      >
        <i className="bi bi-arrow-up"></i>
      </a>
    </section>
  );
}

export default Visit;
