import { useRef } from "react";
import blendLogo from "../../assets/logos/logo-dark.png";
import blendLogoMobile from "../../assets/logos/logo-mobile.png";
import styles from "./Navbar.module.css";
import { business } from "../../data/business";

function Navbar() {
  const togglerRef = useRef<HTMLButtonElement>(null);

  const closeMenu = () => {
    const btn = togglerRef.current;
    if (btn && btn.getAttribute("aria-expanded") === "true") {
      btn.click();
    }
  };

  return (
    <nav className={`navbar navbar-expand-lg ${styles.navbar}`}>
      <div className={styles.navContainer}>
        <div className={styles.brandGroup}>
          {" "}
          <a href="#home" className={styles.brandLink}>
            <picture>
              <source media="(max-width: 767.98px)" srcSet={blendLogoMobile} />
              <img
                src={blendLogo}
                alt="Blend - Street Espresso"
                className={styles.logo}
                width={1085}
                height={331}
              />
            </picture>
          </a>
        </div>

        <div className={styles.actions}>
          <button
            ref={togglerRef}
            className={`navbar-toggler ${styles.toggler}`}
            type="button"
            data-bs-toggle="collapse"
            data-bs-target="#navMenu"
            aria-controls="navMenu"
            aria-expanded="false"
            aria-label="Μενού πλοήγησης"
          >
            <span className={styles.bar}></span>
            <span className={styles.bar}></span>
            <span className={styles.bar}></span>
          </button>

          <div
            className={`collapse navbar-collapse ${styles.mobileMenu}`}
            id="navMenu"
          >
            <ul className={`navbar-nav ${styles.navList} ${styles.mobileMenuInner}`}>
              <li className="nav-item">
                <a
                  className={`nav-link ${styles.navLink}`}
                  href="#about"
                  onClick={closeMenu}
                >
                  Our Story
                </a>
              </li>
              <li className="nav-item">
                <a
                  className={`nav-link ${styles.navLink}`}
                  href="#menu"
                  onClick={closeMenu}
                >
                  Our Menu
                </a>
              </li>
              <li className="nav-item">
                <a
                  className={`nav-link ${styles.navLink}`}
                  href="#visit"
                  onClick={closeMenu}
                >
                  Visit Us
                </a>
              </li>
              <li className="nav-item">
                <a
                  className={`nav-link ${styles.navCta}`}
                  href={business.woltUrl}
                  target="_blank"
                  rel="noopener"
                  data-track="wolt"
                  data-track-loc="nav"
                  onClick={closeMenu}
                >
                  <i className="bi bi-bicycle" aria-hidden="true" /> Delivery
                </a>
              </li>
            </ul>
          </div>
        </div>
      </div>
    </nav>
  );
}

export default Navbar;
