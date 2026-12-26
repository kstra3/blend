import styles from "./Footer.module.css";
import mascotIcon from "../../assets/logos/mascot-light.webp";
import blendLogo from "../../assets/logos/logo-light.png";

function Footer() {
  return (
    <footer className={styles.footerSection}>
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

        <div className={styles.socialLinks}>
          <a
            href="https://www.instagram.com/blend_street_espresso_/"
            target="_blank"
            rel="noopener noreferrer"
            className={styles.footerInsta}
          >
            <i className="bi bi-instagram" aria-hidden="true"></i> INSTAGRAM
          </a>
          <a
            href="https://www.tiktok.com/@blend_street_espresso_"
            target="_blank"
            rel="noopener noreferrer"
            className={styles.footerInsta}
          >
            <i className="bi bi-tiktok" aria-hidden="true"></i> TIKTOK
          </a>
          <a
            href="https://wolt.com/el/grc/lamia/restaurant/blend-street-espresso"
            target="_blank"
            rel="noopener noreferrer"
            className={styles.footerInsta}
          >
            <i className="bi bi-bag" aria-hidden="true"></i> WOLT
          </a>
        </div>
      </div>
      <div className={styles.footerDivider} />

      <div className={styles.footerBottom}>
        <p className={styles.footerBottomText}>
          © 2026 Blend Street Espresso. All rights reserved.
        </p>
        <nav aria-label="Νομικές πληροφορίες">
          <ul className={styles.legalLinks}>
            <li><a href="/privacy/">Απόρρητο</a></li>
            <li><a href="/cookies/">Cookies</a></li>
            <li><a href="/terms/">Όροι χρήσης</a></li>
          </ul>
        </nav>
        <p className={styles.footerBottomText}>
          By{" "}
          <a
            href="https://avrionlabs.gr"
            target="_blank"
            rel="noopener noreferrer"
            className={styles.footerCredit}
          >
            avrionlabs.gr
          </a>
        </p>
      </div>
    </footer>
  );
}

export default Footer;
