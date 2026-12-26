import { useEffect, useState } from "react";
import { business } from "../../data/business";
import styles from "./ActionBar.module.css";

/**
 * Phones only (CSS hides it from 768px up). Slides in once the hero has
 * scrolled away and steps aside while the footer is on screen.
 */
function ActionBar() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const hero = document.getElementById("home");
    const footer = document.querySelector("footer");
    if (!hero || !footer || !("IntersectionObserver" in window)) return;

    let pastHero = false;
    let footerOn = false;
    const sync = () => setVisible(pastHero && !footerOn);

    const heroIo = new IntersectionObserver(([e]) => {
      pastHero = !e.isIntersecting && e.boundingClientRect.top < 0;
      sync();
    });
    const footerIo = new IntersectionObserver(([e]) => {
      footerOn = e.isIntersecting;
      sync();
    });
    heroIo.observe(hero);
    footerIo.observe(footer);
    return () => {
      heroIo.disconnect();
      footerIo.disconnect();
    };
  }, []);

  return (
    <nav className={`${styles.bar} ${visible ? styles.visible : ""}`} aria-label="Γρήγορες ενέργειες" aria-hidden={!visible} inert={!visible}>
      <a className={`${styles.item} ${styles.primary}`} href={business.mapsUrl} target="_blank" rel="noopener" data-track="directions" data-track-loc="bar">
        <i className="bi bi-sign-turn-right" aria-hidden="true"></i>
        <span>Οδηγίες</span>
      </a>
      <a className={styles.item} href="#menu" data-track="menu" data-track-loc="bar">
        <i className="bi bi-cup-hot" aria-hidden="true"></i>
        <span>Μενού</span>
      </a>
      <a
        className={styles.item}
        href={business.wolt}
        target="_blank"
        rel="noopener noreferrer"
        data-track="wolt"
        data-track-loc="bar"
        aria-label="Wolt delivery (ανοίγει σε νέα καρτέλα)"
      >
        <i className="bi bi-bicycle" aria-hidden="true"></i>
        <span>Wolt</span>
      </a>
    </nav>
  );
}

export default ActionBar;
