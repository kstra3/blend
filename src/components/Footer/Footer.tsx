import styles from "./Footer.module.css";
import mascotIcon from "../../assets/logos/mascot-light.webp";
import blendLogo from "../../assets/logos/logo-light.png";
import { business } from "../../data/business";
import { Foliage, PothosStrand } from "../Foliage/Foliage";
import { useOffscreen } from "../../hooks/useInView";

function Footer() {
  const { ref, offscreenProps } = useOffscreen<HTMLElement>();

  return (
    <footer className={styles.footerSection} ref={ref} {...offscreenProps}>
      {/* footerShelf: the lit shelf with trailing pothos, and a monstera at the corner */}
      <span className={`led-shelf ${styles.shelf}`} aria-hidden="true" />
      <PothosStrand i={20} length={180} leaves={5} dark tone="mid" className={`${styles.strand} ${styles.strand1}`} />
      <PothosStrand i={21} length={240} leaves={6} dark tone="front" className={`${styles.strand} ${styles.strand2}`} />
      <Foliage i={22} kind="monstera" size={200} rotate={200} dark tone="mid" parallax="mid" className={styles.monstera} />
      <div className={styles.footerWrapper}>
        <div className={styles.logoWrapper}>
          <img
            src={blendLogo}
            alt="Blend Street Espresso"
            className={styles.blendLogo}
            loading="lazy"
            width={886}
            height={305}
          />
        </div>

        <div className={styles.footerTextWrapper}>
          <img
            src={mascotIcon}
            alt=""
            aria-hidden="true"
            className={styles.mascotIcon}
            loading="lazy"
            width={290}
            height={352}
          />
        </div>

        <nav className={styles.footerLinks} aria-label="Social και παραγγελίες">
          <a href={business.instagram} target="_blank" rel="noopener noreferrer" data-track="instagram" data-track-loc="footer">
            <i className="bi bi-instagram" aria-hidden="true"></i> Instagram
          </a>
          <a href={business.tiktok} target="_blank" rel="noopener noreferrer" data-track="tiktok" data-track-loc="footer">
            <i className="bi bi-tiktok" aria-hidden="true"></i> TikTok
          </a>
          <a href={business.woltUrl} target="_blank" rel="noopener" data-track="wolt" data-track-loc="footer">
            <i className="bi bi-bicycle" aria-hidden="true"></i> Wolt
          </a>
        </nav>
      </div>
      <div className={styles.footerDivider} />

      <div className={styles.footerBottom}>
        <p className={styles.footerBottomText}>
          © 2026 Blend Street Espresso. All rights reserved.
        </p>
        <p className={styles.footerBottomText}>
          Made by{" "}
          <a
            href="https://mlydesign.gr"
            target="_blank"
            rel="noopener noreferrer"
            className={styles.footerCredit}
          >
            mlydesign.gr
          </a>
        </p>
      </div>
    </footer>
  );
}

export default Footer;
